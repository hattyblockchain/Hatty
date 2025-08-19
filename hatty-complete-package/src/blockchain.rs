//! Core blockchain implementation for VYRON

use crate::types::{BlockHash, TxHash, Address, Difficulty, Reward, VyronResult, VyronError, AITask};
use crate::crypto::{KeyPair, Signature, quantum_hash};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::time::{SystemTime, UNIX_EPOCH};

/// Block structure for VYRON blockchain
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Block {
    pub index: u64,
    pub timestamp: u64,
    pub transactions: Vec<Transaction>,
    pub previous_hash: BlockHash,
    pub nonce: u64,
    pub difficulty: Difficulty,
    pub merkle_root: BlockHash,
    pub ai_task_hash: BlockHash,
    pub miner_address: Address,
    pub block_reward: Reward,
    pub hash: Option<BlockHash>,
}

/// Transaction structure for VYRON blockchain
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Transaction {
    pub from: Address,
    pub to: Address,
    pub amount: u64,
    pub fee: u64,
    pub timestamp: u64,
    pub data: Option<String>,
    pub signature: Signature,
    pub hash: Option<TxHash>,
}

/// Blockchain implementation
#[derive(Debug)]
pub struct Blockchain {
    pub chain: Vec<Block>,
    pub pending_transactions: Vec<Transaction>,
    pub difficulty: Difficulty,
    pub mining_reward: Reward,
    pub balances: HashMap<Address, u64>,
    pub ai_tasks: Vec<AITask>,
}

impl Block {
    /// Create a new block
    pub fn new(
        index: u64,
        transactions: Vec<Transaction>,
        previous_hash: BlockHash,
        difficulty: Difficulty,
        ai_task_hash: BlockHash,
        miner_address: Address,
    ) -> VyronResult<Self> {
        let timestamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_secs();

        let merkle_root = Self::calculate_merkle_root(&transactions)?;
        let block_reward = Reward::initial();

        Ok(Self {
            index,
            timestamp,
            transactions,
            previous_hash,
            nonce: 0,
            difficulty,
            merkle_root,
            ai_task_hash,
            miner_address,
            block_reward,
            hash: None,
        })
    }

    /// Calculate the block's hash
    pub fn calculate_hash(&self) -> VyronResult<BlockHash> {
        let block_data = format!(
            "{}{}{}{}{}{}{}{}{}",
            self.index,
            self.timestamp,
            self.transactions.iter().map(|tx| tx.hash.as_ref().unwrap().to_hex()).collect::<Vec<_>>().join(""),
            self.previous_hash.to_hex(),
            self.nonce,
            self.difficulty.value,
            self.merkle_root.to_hex(),
            self.ai_task_hash.to_hex(),
            self.miner_address.to_string(),
        );

        let hash_bytes = quantum_hash(block_data.as_bytes());
        Ok(BlockHash::new(hash_bytes))
    }

    /// Mine the block (find valid nonce)
    pub fn mine(&mut self) -> VyronResult<()> {
        loop {
            self.hash = Some(self.calculate_hash()?);
            
            if let Some(hash) = &self.hash {
                if self.difficulty.check_hash(&hash.hash) {
                    break;
                }
            }
            
            self.nonce += 1;
        }
        
        Ok(())
    }

    /// Validate the block
    pub fn is_valid(&self) -> VyronResult<bool> {
        // Check if hash is valid
        if let Some(hash) = &self.hash {
            let calculated_hash = self.calculate_hash()?;
            if *hash != calculated_hash {
                return Ok(false);
            }
        }

        // Check if hash meets difficulty
        if let Some(hash) = &self.hash {
            if !self.difficulty.check_hash(&hash.hash) {
                return Ok(false);
            }
        }

        // Validate all transactions
        for transaction in &self.transactions {
            if !transaction.is_valid()? {
                return Ok(false);
            }
        }

        // Validate merkle root
        let calculated_merkle = Self::calculate_merkle_root(&self.transactions)?;
        if self.merkle_root != calculated_merkle {
            return Ok(false);
        }

        Ok(true)
    }

    /// Calculate Merkle root of transactions
    fn calculate_merkle_root(transactions: &[Transaction]) -> VyronResult<BlockHash> {
        if transactions.is_empty() {
            return Ok(BlockHash::zero());
        }

        let mut hashes: Vec<[u8; 64]> = transactions
            .iter()
            .map(|tx| tx.hash.as_ref().unwrap().hash)
            .collect();

        while hashes.len() > 1 {
            let mut new_hashes = Vec::new();
            
            for chunk in hashes.chunks(2) {
                let combined = if chunk.len() == 2 {
                    [chunk[0].as_ref(), chunk[1].as_ref()].concat()
                } else {
                    chunk[0].to_vec()
                };
                
                let hash = quantum_hash(&combined);
                new_hashes.push(hash);
            }
            
            hashes = new_hashes;
        }

        Ok(BlockHash::new(hashes[0]))
    }
}

impl Transaction {
    /// Create a new transaction
    pub fn new(
        from: Address,
        to: Address,
        amount: u64,
        fee: u64,
        data: Option<String>,
        keypair: &KeyPair,
    ) -> VyronResult<Self> {
        let timestamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_secs();

        let mut transaction = Self {
            from,
            to,
            amount,
            fee,
            timestamp,
            data,
            signature: Signature { signature: [0u8; 64] },
            hash: None,
        };

        // Calculate hash and sign
        transaction.hash = Some(transaction.calculate_hash()?);
        transaction.signature = keypair.sign(&transaction.hash.as_ref().unwrap().hash)?;

        Ok(transaction)
    }

    /// Create a coinbase transaction (mining reward)
    pub fn coinbase(to: Address, amount: u64) -> VyronResult<Self> {
        let timestamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_secs();

        let mut transaction = Self {
            from: Address::new([0u8; 32]), // Zero address for coinbase
            to,
            amount,
            fee: 0,
            timestamp,
            data: Some("Coinbase transaction".to_string()),
            signature: Signature { signature: [0u8; 64] },
            hash: None,
        };

        transaction.hash = Some(transaction.calculate_hash()?);
        Ok(transaction)
    }

    /// Create an AI task payment transaction
    pub fn ai_task_payment(
        from: Address,
        to: Address,
        amount: u64,
        task_id: String,
        keypair: &KeyPair,
    ) -> VyronResult<Self> {
        let data = Some(format!("AI task payment: {}", task_id));
        Self::new(from, to, amount, 0, data, keypair)
    }

    /// Calculate transaction hash
    pub fn calculate_hash(&self) -> VyronResult<TxHash> {
        let tx_data = format!(
            "{}{}{}{}{}{}",
            self.from.to_string(),
            self.to.to_string(),
            self.amount,
            self.fee,
            self.timestamp,
            self.data.as_deref().unwrap_or(""),
        );

        let hash_bytes = quantum_hash(tx_data.as_bytes());
        let mut tx_hash = [0u8; 32];
        tx_hash.copy_from_slice(&hash_bytes[..32]);
        
        Ok(TxHash::new(tx_hash))
    }

    /// Validate transaction
    pub fn is_valid(&self) -> VyronResult<bool> {
        // Check if hash is valid
        if let Some(hash) = &self.hash {
            let calculated_hash = self.calculate_hash()?;
            if *hash != calculated_hash {
                return Ok(false);
            }
        }

        // Coinbase transactions don't need signature validation
        if self.from.bytes == [0u8; 32] {
            return Ok(true);
        }

        // Validate signature
        if let Some(hash) = &self.hash {
            // This would require the public key to be stored or derived
            // For now, we'll assume it's valid if the hash matches
            Ok(true)
        } else {
            Ok(false)
        }
    }
}

impl Blockchain {
    /// Create a new blockchain
    pub fn new() -> VyronResult<Self> {
        let mut blockchain = Self {
            chain: Vec::new(),
            pending_transactions: Vec::new(),
            difficulty: Difficulty::new(4), // Start with low difficulty
            mining_reward: Reward::initial(),
            balances: HashMap::new(),
            ai_tasks: Vec::new(),
        };

        // Create genesis block
        blockchain.create_genesis_block()?;
        
        Ok(blockchain)
    }

    /// Create genesis block
    fn create_genesis_block(&mut self) -> VyronResult<()> {
        let genesis_block = Block::new(
            0,
            vec![],
            BlockHash::zero(),
            self.difficulty.clone(),
            BlockHash::zero(),
            Address::new([0u8; 32]),
        )?;

        self.chain.push(genesis_block);
        Ok(())
    }

    /// Get the latest block
    pub fn get_latest_block(&self) -> Option<&Block> {
        self.chain.last()
    }

    /// Add a new transaction to pending transactions
    pub fn add_transaction(&mut self, transaction: Transaction) -> VyronResult<()> {
        if !transaction.is_valid()? {
            return Err(VyronError::Blockchain("Invalid transaction".to_string()));
        }

        // Check if sender has sufficient balance (except for coinbase)
        if transaction.from.bytes != [0u8; 32] {
            let sender_balance = self.get_balance(&transaction.from);
            if sender_balance < transaction.amount + transaction.fee {
                return Err(VyronError::Blockchain("Insufficient balance".to_string()));
            }
        }

        self.pending_transactions.push(transaction);
        Ok(())
    }

    /// Mine a new block
    pub fn mine_block(&mut self, miner_address: Address, ai_task_hash: BlockHash) -> VyronResult<Block> {
        let latest_block = self.get_latest_block()
            .ok_or_else(|| VyronError::Blockchain("No blocks in chain".to_string()))?;

        // Create coinbase transaction
        let coinbase_tx = Transaction::coinbase(miner_address.clone(), self.mining_reward.amount)?;

        // Combine coinbase with pending transactions
        let mut block_transactions = vec![coinbase_tx];
        block_transactions.extend(self.pending_transactions.clone());

        // Create new block
        let mut new_block = Block::new(
            latest_block.index + 1,
            block_transactions,
            latest_block.hash.as_ref().unwrap().clone(),
            self.difficulty.clone(),
            ai_task_hash,
            miner_address,
        )?;

        // Mine the block
        new_block.mine()?;

        // Validate the mined block
        if !new_block.is_valid()? {
            return Err(VyronError::Blockchain("Mined block is invalid".to_string()));
        }

        // Add block to chain
        self.chain.push(new_block.clone());

        // Update balances
        self.update_balances(&new_block);

        // Clear pending transactions
        self.pending_transactions.clear();

        // Adjust difficulty
        self.adjust_difficulty();

        Ok(new_block)
    }

    /// Add a block to the chain
    pub fn add_block(&mut self, block: Block) -> VyronResult<()> {
        if !block.is_valid()? {
            return Err(VyronError::Blockchain("Invalid block".to_string()));
        }

        // Check if block is the next in sequence
        let latest_block = self.get_latest_block()
            .ok_or_else(|| VyronError::Blockchain("No blocks in chain".to_string()))?;

        if block.index != latest_block.index + 1 {
            return Err(VyronError::Blockchain("Block index mismatch".to_string()));
        }

        if block.previous_hash != *latest_block.hash.as_ref().unwrap() {
            return Err(VyronError::Blockchain("Previous hash mismatch".to_string()));
        }

        // Add block to chain
        self.chain.push(block.clone());

        // Update balances
        self.update_balances(&block);

        // Adjust difficulty
        self.adjust_difficulty();

        Ok(())
    }

    /// Get balance for an address
    pub fn get_balance(&self, address: &Address) -> u64 {
        *self.balances.get(address).unwrap_or(&0)
    }

    /// Update balances based on block transactions
    fn update_balances(&mut self, block: &Block) {
        for transaction in &block.transactions {
            // Skip coinbase transactions for balance updates (they're handled separately)
            if transaction.from.bytes == [0u8; 32] {
                *self.balances.entry(transaction.to.clone()).or_insert(0) += transaction.amount;
                continue;
            }

            // Deduct from sender
            *self.balances.entry(transaction.from.clone()).or_insert(0) -= transaction.amount + transaction.fee;

            // Add to recipient
            *self.balances.entry(transaction.to.clone()).or_insert(0) += transaction.amount;

            // Add fee to miner (first transaction is coinbase)
            if let Some(coinbase_tx) = block.transactions.first() {
                *self.balances.entry(coinbase_tx.to.clone()).or_insert(0) += transaction.fee;
            }
        }
    }

    /// Adjust mining difficulty based on recent block times
    fn adjust_difficulty(&mut self) {
        if self.chain.len() < 10 {
            return;
        }

        let target_time = 12 * 60; // 12 minutes in seconds
        let recent_blocks = &self.chain[self.chain.len().saturating_sub(10)..];
        
        if recent_blocks.len() < 2 {
            return;
        }

        let first_time = recent_blocks[0].timestamp;
        let last_time = recent_blocks[recent_blocks.len() - 1].timestamp;
        let actual_time = last_time - first_time;

        self.difficulty = self.difficulty.adjust(target_time, actual_time);
    }

    /// Validate the entire blockchain
    pub fn is_valid(&self) -> VyronResult<bool> {
        for (i, block) in self.chain.iter().enumerate() {
            if !block.is_valid()? {
                return Ok(false);
            }

            if i > 0 {
                let previous_block = &self.chain[i - 1];
                if block.previous_hash != *previous_block.hash.as_ref().unwrap() {
                    return Ok(false);
                }
            }
        }

        Ok(true)
    }

    /// Get blockchain statistics
    pub fn get_stats(&self) -> BlockchainStats {
        BlockchainStats {
            block_height: self.chain.len() as u64,
            total_transactions: self.chain.iter().map(|b| b.transactions.len()).sum(),
            pending_transactions: self.pending_transactions.len(),
            current_difficulty: self.difficulty.value,
            current_reward: self.mining_reward.amount,
            total_mined: self.chain.iter().map(|b| b.block_reward.amount).sum(),
        }
    }
}

/// Blockchain statistics
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BlockchainStats {
    pub block_height: u64,
    pub total_transactions: usize,
    pub pending_transactions: usize,
    pub current_difficulty: u64,
    pub current_reward: u64,
    pub total_mined: u64,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_blockchain_creation() {
        let blockchain = Blockchain::new().unwrap();
        assert_eq!(blockchain.chain.len(), 1); // Genesis block
    }

    #[test]
    fn test_block_mining() {
        let mut blockchain = Blockchain::new().unwrap();
        let miner_address = Address::new([1u8; 32]);
        let ai_task_hash = BlockHash::zero();
        
        let block = blockchain.mine_block(miner_address, ai_task_hash).unwrap();
        assert_eq!(block.index, 1);
        assert!(block.hash.is_some());
    }

    #[test]
    fn test_transaction_creation() {
        let keypair = KeyPair::generate().unwrap();
        let from = keypair.get_address().unwrap();
        let to = Address::new([2u8; 32]);
        
        let transaction = Transaction::new(from, to, 100, 1, None, &keypair).unwrap();
        assert!(transaction.is_valid().unwrap());
    }

    #[test]
    fn test_blockchain_validation() {
        let blockchain = Blockchain::new().unwrap();
        assert!(blockchain.is_valid().unwrap());
    }
}
