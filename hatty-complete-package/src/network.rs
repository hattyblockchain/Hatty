//! P2P networking for VYRON blockchain

use crate::blockchain::{Block, Transaction};
use crate::types::{Address, BlockHash, VyronResult, VyronError};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::net::SocketAddr;
use std::sync::{Arc, Mutex};
use tokio::net::{TcpListener, TcpStream};
use tokio::sync::mpsc;
use tokio_tungstenite::{accept_async, WebSocketStream};
use futures::{SinkExt, StreamExt};
use tokio_tungstenite::tungstenite::Message;
use uuid::Uuid;

/// Network message types
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum NetworkMessage {
    /// New block discovered
    NewBlock(Block),
    /// New transaction
    NewTransaction(Transaction),
    /// Request for blocks
    GetBlocks(u64, u64), // from_height, to_height
    /// Response with blocks
    Blocks(Vec<Block>),
    /// Request for transactions
    GetTransactions(Vec<BlockHash>),
    /// Response with transactions
    Transactions(Vec<Transaction>),
    /// Ping message
    Ping,
    /// Pong response
    Pong,
    /// Peer discovery
    PeerDiscovery(Vec<SocketAddr>),
}

/// Peer information
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Peer {
    pub id: String,
    pub address: SocketAddr,
    pub last_seen: u64,
    pub is_active: bool,
    pub version: String,
    pub capabilities: Vec<String>,
}

/// Network statistics
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NetworkStats {
    pub active_peers: usize,
    pub total_peers: usize,
    pub messages_sent: u64,
    pub messages_received: u64,
    pub bytes_sent: u64,
    pub bytes_received: u64,
    pub uptime: u64,
}

/// P2P Network implementation
pub struct Network {
    node_id: String,
    address: SocketAddr,
    peers: Arc<Mutex<HashMap<String, Peer>>>,
    blockchain: Arc<Mutex<crate::blockchain::Blockchain>>,
    is_running: Arc<Mutex<bool>>,
    stats: Arc<Mutex<NetworkStats>>,
    message_tx: mpsc::Sender<NetworkMessage>,
    message_rx: mpsc::Receiver<NetworkMessage>,
}

impl Network {
    /// Create a new P2P network
    pub fn new(
        address: SocketAddr,
        blockchain: Arc<Mutex<crate::blockchain::Blockchain>>,
    ) -> VyronResult<Self> {
        let node_id = Uuid::new_v4().to_string();
        let (message_tx, message_rx) = mpsc::channel(1000);

        Ok(Self {
            node_id,
            address,
            peers: Arc::new(Mutex::new(HashMap::new())),
            blockchain,
            is_running: Arc::new(Mutex::new(false)),
            stats: Arc::new(Mutex::new(NetworkStats {
                active_peers: 0,
                total_peers: 0,
                messages_sent: 0,
                messages_received: 0,
                bytes_sent: 0,
                bytes_received: 0,
                uptime: 0,
            })),
            message_tx,
            message_rx,
        })
    }

    /// Start the P2P network
    pub async fn start(&self) -> VyronResult<()> {
        let mut is_running = self.is_running.lock().unwrap();
        *is_running = true;
        drop(is_running);

        log::info!("Starting P2P network on {}", self.address);

        // Start listening for incoming connections
        let listener = TcpListener::bind(self.address).await
            .map_err(|e| VyronError::Network(format!("Failed to bind to address: {}", e)))?;

        // Start message processing loop
        let message_rx = self.message_rx.clone();
        tokio::spawn(async move {
            Self::process_messages(message_rx).await;
        });

        // Accept incoming connections
        while {
            let is_running = self.is_running.lock().unwrap();
            *is_running
        } {
            match listener.accept().await {
                Ok((stream, addr)) => {
                    log::info!("New connection from {}", addr);
                    
                    let peer_id = Uuid::new_v4().to_string();
                    let peer = Peer {
                        id: peer_id.clone(),
                        address: addr,
                        last_seen: std::time::SystemTime::now()
                            .duration_since(std::time::UNIX_EPOCH)
                            .unwrap()
                            .as_secs(),
                        is_active: true,
                        version: "1.0.0".to_string(),
                        capabilities: vec!["blocks".to_string(), "transactions".to_string()],
                    };

                    // Add peer to list
                    {
                        let mut peers = self.peers.lock().unwrap();
                        peers.insert(peer_id.clone(), peer);
                    }

                    // Handle connection
                    let peer_id_clone = peer_id.clone();
                    let peers_clone = self.peers.clone();
                    let message_tx_clone = self.message_tx.clone();
                    
                    tokio::spawn(async move {
                        Self::handle_connection(stream, peer_id_clone, peers_clone, message_tx_clone).await;
                    });
                }
                Err(e) => {
                    log::error!("Failed to accept connection: {}", e);
                }
            }
        }

        Ok(())
    }

    /// Stop the P2P network
    pub fn stop(&self) -> VyronResult<()> {
        let mut is_running = self.is_running.lock().unwrap();
        *is_running = false;
        drop(is_running);

        log::info!("Stopping P2P network");
        Ok(())
    }

    /// Connect to a peer
    pub async fn connect_to_peer(&self, address: SocketAddr) -> VyronResult<()> {
        log::info!("Connecting to peer at {}", address);

        match TcpStream::connect(address).await {
            Ok(stream) => {
                let peer_id = Uuid::new_v4().to_string();
                let peer = Peer {
                    id: peer_id.clone(),
                    address,
                    last_seen: std::time::SystemTime::now()
                        .duration_since(std::time::UNIX_EPOCH)
                        .unwrap()
                        .as_secs(),
                    is_active: true,
                    version: "1.0.0".to_string(),
                    capabilities: vec!["blocks".to_string(), "transactions".to_string()],
                };

                // Add peer to list
                {
                    let mut peers = self.peers.lock().unwrap();
                    peers.insert(peer_id.clone(), peer);
                }

                // Handle connection
                let peer_id_clone = peer_id.clone();
                let peers_clone = self.peers.clone();
                let message_tx_clone = self.message_tx.clone();
                
                tokio::spawn(async move {
                    Self::handle_connection(stream, peer_id_clone, peers_clone, message_tx_clone).await;
                });

                Ok(())
            }
            Err(e) => {
                Err(VyronError::Network(format!("Failed to connect to peer: {}", e)))
            }
        }
    }

    /// Broadcast a message to all peers
    pub async fn broadcast(&self, message: NetworkMessage) -> VyronResult<()> {
        let peers = self.peers.lock().unwrap();
        let active_peers: Vec<_> = peers.values()
            .filter(|peer| peer.is_active)
            .collect();

        log::info!("Broadcasting message to {} peers", active_peers.len());

        for peer in active_peers {
            if let Err(e) = self.send_message_to_peer(peer, &message).await {
                log::error!("Failed to send message to peer {}: {}", peer.id, e);
            }
        }

        // Update stats
        {
            let mut stats = self.stats.lock().unwrap();
            stats.messages_sent += active_peers.len() as u64;
        }

        Ok(())
    }

    /// Send a message to a specific peer
    async fn send_message_to_peer(&self, peer: &Peer, message: &NetworkMessage) -> VyronResult<()> {
        // In a real implementation, this would send the message over WebSocket
        // For now, we'll just log it
        log::debug!("Sending message to peer {}: {:?}", peer.id, message);
        Ok(())
    }

    /// Handle incoming connection
    async fn handle_connection(
        stream: TcpStream,
        peer_id: String,
        peers: Arc<Mutex<HashMap<String, Peer>>>,
        message_tx: mpsc::Sender<NetworkMessage>,
    ) {
        let ws_stream = match accept_async(stream).await {
            Ok(ws) => ws,
            Err(e) => {
                log::error!("Failed to accept WebSocket connection: {}", e);
                return;
            }
        };

        log::info!("WebSocket connection established with peer {}", peer_id);

        let (mut write, mut read) = ws_stream.split();

        // Handle incoming messages
        while let Some(msg) = read.next().await {
            match msg {
                Ok(Message::Text(text)) => {
                    match serde_json::from_str::<NetworkMessage>(&text) {
                        Ok(message) => {
                            log::debug!("Received message from peer {}: {:?}", peer_id, message);
                            
                            // Process message
                            if let Err(e) = Self::process_message(&message, &peers, &message_tx).await {
                                log::error!("Failed to process message: {}", e);
                            }

                            // Update peer last seen
                            if let Some(peer) = peers.lock().unwrap().get_mut(&peer_id) {
                                peer.last_seen = std::time::SystemTime::now()
                                    .duration_since(std::time::UNIX_EPOCH)
                                    .unwrap()
                                    .as_secs();
                            }
                        }
                        Err(e) => {
                            log::error!("Failed to deserialize message: {}", e);
                        }
                    }
                }
                Ok(Message::Close(_)) => {
                    log::info!("Peer {} disconnected", peer_id);
                    break;
                }
                Err(e) => {
                    log::error!("WebSocket error: {}", e);
                    break;
                }
                _ => {}
            }
        }

        // Mark peer as inactive
        if let Some(peer) = peers.lock().unwrap().get_mut(&peer_id) {
            peer.is_active = false;
        }

        log::info!("Connection with peer {} closed", peer_id);
    }

    /// Process incoming message
    async fn process_message(
        message: &NetworkMessage,
        peers: &Arc<Mutex<HashMap<String, Peer>>>,
        message_tx: &mpsc::Sender<NetworkMessage>,
    ) -> VyronResult<()> {
        match message {
            NetworkMessage::NewBlock(block) => {
                log::info!("Received new block #{}", block.index);
                // In a real implementation, this would validate and add the block
            }
            NetworkMessage::NewTransaction(transaction) => {
                log::info!("Received new transaction");
                // In a real implementation, this would validate and add the transaction
            }
            NetworkMessage::GetBlocks(from_height, to_height) => {
                log::info!("Peer requested blocks from {} to {}", from_height, to_height);
                // In a real implementation, this would send the requested blocks
            }
            NetworkMessage::Ping => {
                log::debug!("Received ping, sending pong");
                if let Err(e) = message_tx.send(NetworkMessage::Pong).await {
                    log::error!("Failed to send pong: {}", e);
                }
            }
            NetworkMessage::Pong => {
                log::debug!("Received pong");
            }
            NetworkMessage::PeerDiscovery(addresses) => {
                log::info!("Received peer discovery with {} addresses", addresses.len());
                // In a real implementation, this would connect to new peers
            }
            _ => {
                log::debug!("Received message: {:?}", message);
            }
        }

        Ok(())
    }

    /// Process messages in the message queue
    async fn process_messages(mut message_rx: mpsc::Receiver<NetworkMessage>) {
        while let Some(message) = message_rx.recv().await {
            log::debug!("Processing message: {:?}", message);
            // In a real implementation, this would handle internal messages
        }
    }

    /// Get network statistics
    pub fn get_stats(&self) -> NetworkStats {
        self.stats.lock().unwrap().clone()
    }

    /// Get active peers
    pub fn get_active_peers(&self) -> Vec<Peer> {
        self.peers.lock().unwrap()
            .values()
            .filter(|peer| peer.is_active)
            .cloned()
            .collect()
    }

    /// Get node ID
    pub fn get_node_id(&self) -> &str {
        &self.node_id
    }

    /// Get node address
    pub fn get_address(&self) -> SocketAddr {
        self.address
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::net::SocketAddr;
    use std::str::FromStr;

    #[tokio::test]
    async fn test_network_creation() {
        let address = SocketAddr::from_str("127.0.0.1:8080").unwrap();
        let blockchain = Arc::new(Mutex::new(crate::blockchain::Blockchain::new().unwrap()));
        
        let network = Network::new(address, blockchain).unwrap();
        assert_eq!(network.get_address(), address);
    }

    #[tokio::test]
    async fn test_peer_management() {
        let address = SocketAddr::from_str("127.0.0.1:8081").unwrap();
        let blockchain = Arc::new(Mutex::new(crate::blockchain::Blockchain::new().unwrap()));
        
        let network = Network::new(address, blockchain).unwrap();
        
        let peers = network.get_active_peers();
        assert_eq!(peers.len(), 0);
    }
}
