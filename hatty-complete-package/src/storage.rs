//! Storage layer for VYRON blockchain

use crate::types::{BlockHash, TxHash, Address, VyronResult, VyronError};
use crate::blockchain::{Block, Transaction};
use serde::{Deserialize, Serialize};
use sled::{Db, Tree};
use std::path::Path;

/// Storage manager for VYRON blockchain
pub struct Storage {
    db: Db,
    blocks: Tree,
    transactions: Tree,
    balances: Tree,
    ai_tasks: Tree,
    peers: Tree,
}

impl Storage {
    /// Create a new storage instance
    pub fn new<P: AsRef<Path>>(path: P) -> VyronResult<Self> {
        let db = sled::open(path)
            .map_err(|e| VyronError::Blockchain(format!("Failed to open database: {}", e)))?;

        let blocks = db.open_tree("blocks")
            .map_err(|e| VyronError::Blockchain(format!("Failed to open blocks tree: {}", e)))?;
        
        let transactions = db.open_tree("transactions")
            .map_err(|e| VyronError::Blockchain(format!("Failed to open transactions tree: {}", e)))?;
        
        let balances = db.open_tree("balances")
            .map_err(|e| VyronError::Blockchain(format!("Failed to open balances tree: {}", e)))?;
        
        let ai_tasks = db.open_tree("ai_tasks")
            .map_err(|e| VyronError::Blockchain(format!("Failed to open ai_tasks tree: {}", e)))?;
        
        let peers = db.open_tree("peers")
            .map_err(|e| VyronError::Blockchain(format!("Failed to open peers tree: {}", e)))?;

        Ok(Self {
            db,
            blocks,
            transactions,
            balances,
            ai_tasks,
            peers,
        })
    }

    /// Store a block
    pub fn store_block(&self, block: &Block) -> VyronResult<()> {
        let key = block.index.to_string();
        let value = bincode::serialize(block)
            .map_err(|e| VyronError::Blockchain(format!("Failed to serialize block: {}", e)))?;
        
        self.blocks.insert(key.as_bytes(), value)
            .map_err(|e| VyronError::Blockchain(format!("Failed to store block: {}", e)))?;
        
        Ok(())
    }

    /// Retrieve a block by index
    pub fn get_block(&self, index: u64) -> VyronResult<Option<Block>> {
        let key = index.to_string();
        let value = self.blocks.get(key.as_bytes())
            .map_err(|e| VyronError::Blockchain(format!("Failed to retrieve block: {}", e)))?;
        
        match value {
            Some(bytes) => {
                let block = bincode::deserialize(&bytes)
                    .map_err(|e| VyronError::Blockchain(format!("Failed to deserialize block: {}", e)))?;
                Ok(Some(block))
            }
            None => Ok(None),
        }
    }

    /// Store a transaction
    pub fn store_transaction(&self, transaction: &Transaction) -> VyronResult<()> {
        let key = transaction.hash.as_ref().unwrap().to_hex();
        let value = bincode::serialize(transaction)
            .map_err(|e| VyronError::Blockchain(format!("Failed to serialize transaction: {}", e)))?;
        
        self.transactions.insert(key.as_bytes(), value)
            .map_err(|e| VyronError::Blockchain(format!("Failed to store transaction: {}", e)))?;
        
        Ok(())
    }

    /// Retrieve a transaction by hash
    pub fn get_transaction(&self, hash: &TxHash) -> VyronResult<Option<Transaction>> {
        let key = hash.to_hex();
        let value = self.transactions.get(key.as_bytes())
            .map_err(|e| VyronError::Blockchain(format!("Failed to retrieve transaction: {}", e)))?;
        
        match value {
            Some(bytes) => {
                let transaction = bincode::deserialize(&bytes)
                    .map_err(|e| VyronError::Blockchain(format!("Failed to deserialize transaction: {}", e)))?;
                Ok(Some(transaction))
            }
            None => Ok(None),
        }
    }

    /// Store balance for an address
    pub fn store_balance(&self, address: &Address, balance: u64) -> VyronResult<()> {
        let key = address.to_string();
        let value = balance.to_string();
        
        self.balances.insert(key.as_bytes(), value.as_bytes())
            .map_err(|e| VyronError::Blockchain(format!("Failed to store balance: {}", e)))?;
        
        Ok(())
    }

    /// Retrieve balance for an address
    pub fn get_balance(&self, address: &Address) -> VyronResult<u64> {
        let key = address.to_string();
        let value = self.balances.get(key.as_bytes())
            .map_err(|e| VyronError::Blockchain(format!("Failed to retrieve balance: {}", e)))?;
        
        match value {
            Some(bytes) => {
                let balance_str = String::from_utf8(bytes.to_vec())
                    .map_err(|e| VyronError::Blockchain(format!("Failed to parse balance: {}", e)))?;
                let balance = balance_str.parse::<u64>()
                    .map_err(|e| VyronError::Blockchain(format!("Failed to parse balance number: {}", e)))?;
                Ok(balance)
            }
            None => Ok(0),
        }
    }

    /// Store AI task
    pub fn store_ai_task(&self, task_id: &str, task_data: &[u8]) -> VyronResult<()> {
        self.ai_tasks.insert(task_id.as_bytes(), task_data)
            .map_err(|e| VyronError::Blockchain(format!("Failed to store AI task: {}", e)))?;
        
        Ok(())
    }

    /// Retrieve AI task
    pub fn get_ai_task(&self, task_id: &str) -> VyronResult<Option<Vec<u8>>> {
        let value = self.ai_tasks.get(task_id.as_bytes())
            .map_err(|e| VyronError::Blockchain(format!("Failed to retrieve AI task: {}", e)))?;
        
        Ok(value.map(|bytes| bytes.to_vec()))
    }

    /// Store peer information
    pub fn store_peer(&self, peer_id: &str, peer_data: &[u8]) -> VyronResult<()> {
        self.peers.insert(peer_id.as_bytes(), peer_data)
            .map_err(|e| VyronError::Blockchain(format!("Failed to store peer: {}", e)))?;
        
        Ok(())
    }

    /// Retrieve peer information
    pub fn get_peer(&self, peer_id: &str) -> VyronResult<Option<Vec<u8>>> {
        let value = self.peers.get(peer_id.as_bytes())
            .map_err(|e| VyronError::Blockchain(format!("Failed to retrieve peer: {}", e)))?;
        
        Ok(value.map(|bytes| bytes.to_vec()))
    }

    /// Get all blocks
    pub fn get_all_blocks(&self) -> VyronResult<Vec<Block>> {
        let mut blocks = Vec::new();
        
        for result in self.blocks.iter() {
            let (_, value) = result
                .map_err(|e| VyronError::Blockchain(format!("Failed to iterate blocks: {}", e)))?;
            
            let block = bincode::deserialize(&value)
                .map_err(|e| VyronError::Blockchain(format!("Failed to deserialize block: {}", e)))?;
            
            blocks.push(block);
        }
        
        Ok(blocks)
    }

    /// Get all transactions
    pub fn get_all_transactions(&self) -> VyronResult<Vec<Transaction>> {
        let mut transactions = Vec::new();
        
        for result in self.transactions.iter() {
            let (_, value) = result
                .map_err(|e| VyronError::Blockchain(format!("Failed to iterate transactions: {}", e)))?;
            
            let transaction = bincode::deserialize(&value)
                .map_err(|e| VyronError::Blockchain(format!("Failed to deserialize transaction: {}", e)))?;
            
            transactions.push(transaction);
        }
        
        Ok(transactions)
    }

    /// Get all balances
    pub fn get_all_balances(&self) -> VyronResult<Vec<(Address, u64)>> {
        let mut balances = Vec::new();
        
        for result in self.balances.iter() {
            let (key, value) = result
                .map_err(|e| VyronError::Blockchain(format!("Failed to iterate balances: {}", e)))?;
            
            let address_str = String::from_utf8(key.to_vec())
                .map_err(|e| VyronError::Blockchain(format!("Failed to parse address: {}", e)))?;
            
            let address = Address::from_string(&address_str)?;
            let balance_str = String::from_utf8(value.to_vec())
                .map_err(|e| VyronError::Blockchain(format!("Failed to parse balance: {}", e)))?;
            
            let balance = balance_str.parse::<u64>()
                .map_err(|e| VyronError::Blockchain(format!("Failed to parse balance number: {}", e)))?;
            
            balances.push((address, balance));
        }
        
        Ok(balances)
    }

    /// Flush data to disk
    pub fn flush(&self) -> VyronResult<()> {
        self.db.flush()
            .map_err(|e| VyronError::Blockchain(format!("Failed to flush database: {}", e)))?;
        
        Ok(())
    }

    /// Get database statistics
    pub fn get_stats(&self) -> VyronResult<StorageStats> {
        let block_count = self.blocks.len();
        let transaction_count = self.transactions.len();
        let balance_count = self.balances.len();
        let ai_task_count = self.ai_tasks.len();
        let peer_count = self.peers.len();

        Ok(StorageStats {
            block_count,
            transaction_count,
            balance_count,
            ai_task_count,
            peer_count,
            total_size: self.db.size_on_disk(),
        })
    }
}

/// Storage statistics
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StorageStats {
    pub block_count: usize,
    pub transaction_count: usize,
    pub balance_count: usize,
    pub ai_task_count: usize,
    pub peer_count: usize,
    pub total_size: u64,
}

impl Drop for Storage {
    fn drop(&mut self) {
        if let Err(e) = self.flush() {
            log::error!("Failed to flush storage on drop: {}", e);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::tempdir;

    #[test]
    fn test_storage_creation() {
        let temp_dir = tempdir().unwrap();
        let storage = Storage::new(temp_dir.path()).unwrap();
        
        let stats = storage.get_stats().unwrap();
        assert_eq!(stats.block_count, 0);
        assert_eq!(stats.transaction_count, 0);
    }

    #[test]
    fn test_block_storage() {
        let temp_dir = tempdir().unwrap();
        let storage = Storage::new(temp_dir.path()).unwrap();
        
        // Create a test block
        let block = crate::blockchain::Block::new(
            1,
            vec![],
            crate::types::BlockHash::zero(),
            crate::types::Difficulty::new(4),
            crate::types::BlockHash::zero(),
            crate::types::Address::new([1u8; 32]),
        ).unwrap();
        
        storage.store_block(&block).unwrap();
        
        let retrieved_block = storage.get_block(1).unwrap().unwrap();
        assert_eq!(retrieved_block.index, block.index);
    }

    #[test]
    fn test_balance_storage() {
        let temp_dir = tempdir().unwrap();
        let storage = Storage::new(temp_dir.path()).unwrap();
        
        let address = crate::types::Address::new([1u8; 32]);
        let balance = 1000u64;
        
        storage.store_balance(&address, balance).unwrap();
        
        let retrieved_balance = storage.get_balance(&address).unwrap();
        assert_eq!(retrieved_balance, balance);
    }
}
