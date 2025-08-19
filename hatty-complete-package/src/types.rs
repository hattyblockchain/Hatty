//! Core type definitions for VYRON blockchain

use serde::{Deserialize, Serialize};
use std::fmt;
use std::str::FromStr;
use thiserror::Error;

/// Error type for VYRON operations
#[derive(Error, Debug)]
pub enum VyronError {
    #[error("Invalid hash format: {0}")]
    InvalidHash(String),
    #[error("Invalid address format: {0}")]
    InvalidAddress(String),
    #[error("Invalid difficulty: {0}")]
    InvalidDifficulty(String),
    #[error("Blockchain error: {0}")]
    Blockchain(String),
    #[error("Mining error: {0}")]
    Mining(String),
    #[error("Network error: {0}")]
    Network(String),
    #[error("Crypto error: {0}")]
    Crypto(String),
}

/// Result type for VYRON operations
pub type VyronResult<T> = Result<T, VyronError>;

/// Block hash type (quantum-resistant multi-layer hash)
#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct BlockHash {
    pub hash: [u8; 64], // SHA512 hash
}

impl BlockHash {
    /// Create a new block hash from bytes
    pub fn new(hash: [u8; 64]) -> Self {
        Self { hash }
    }

    /// Create a zero hash (for genesis block)
    pub fn zero() -> Self {
        Self { hash: [0u8; 64] }
    }

    /// Convert to hex string
    pub fn to_hex(&self) -> String {
        hex::encode(&self.hash)
    }

    /// Create from hex string
    pub fn from_hex(hex_str: &str) -> VyronResult<Self> {
        let bytes = hex::decode(hex_str)
            .map_err(|e| VyronError::InvalidHash(e.to_string()))?;
        
        if bytes.len() != 64 {
            return Err(VyronError::InvalidHash("Hash must be 64 bytes".to_string()));
        }
        
        let mut hash = [0u8; 64];
        hash.copy_from_slice(&bytes);
        Ok(Self { hash })
    }
}

impl fmt::Display for BlockHash {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.to_hex())
    }
}

impl FromStr for BlockHash {
    type Err = VyronError;

    fn from_str(s: &str) -> Result<Self, Self::Err> {
        Self::from_hex(s)
    }
}

/// Transaction hash type
#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct TxHash {
    pub hash: [u8; 32], // SHA256 hash
}

impl TxHash {
    /// Create a new transaction hash from bytes
    pub fn new(hash: [u8; 32]) -> Self {
        Self { hash }
    }

    /// Convert to hex string
    pub fn to_hex(&self) -> String {
        hex::encode(&self.hash)
    }

    /// Create from hex string
    pub fn from_hex(hex_str: &str) -> VyronResult<Self> {
        let bytes = hex::decode(hex_str)
            .map_err(|e| VyronError::InvalidHash(e.to_string()))?;
        
        if bytes.len() != 32 {
            return Err(VyronError::InvalidHash("Hash must be 32 bytes".to_string()));
        }
        
        let mut hash = [0u8; 32];
        hash.copy_from_slice(&bytes);
        Ok(Self { hash })
    }
}

impl fmt::Display for TxHash {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.to_hex())
    }
}

impl FromStr for TxHash {
    type Err = VyronError;

    fn from_str(s: &str) -> Result<Self, Self::Err> {
        Self::from_hex(s)
    }
}

/// VYRON address type
#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct Address {
    pub bytes: [u8; 32],
}

impl Address {
    /// Create a new address from bytes
    pub fn new(bytes: [u8; 32]) -> Self {
        Self { bytes }
    }

    /// Convert to base58 string (VYRON format)
    pub fn to_string(&self) -> String {
        // Simple base58 encoding for VYRON addresses
        let mut result = String::new();
        let base58_chars = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
        
        let mut num = 0u128;
        for &byte in &self.bytes {
            num = (num << 8) | byte as u128;
        }
        
        while num > 0 {
            let remainder = (num % 58) as usize;
            result.insert(0, base58_chars.chars().nth(remainder).unwrap());
            num /= 58;
        }
        
        // Add leading zeros
        for &byte in &self.bytes {
            if byte == 0 {
                result.insert(0, '1');
            } else {
                break;
            }
        }
        
        format!("VYRON{}", result)
    }

    /// Create from string
    pub fn from_string(addr_str: &str) -> VyronResult<Self> {
        if !addr_str.starts_with("VYRON") {
            return Err(VyronError::InvalidAddress("Address must start with VYRON".to_string()));
        }
        
        let base58_part = &addr_str[5..];
        let base58_chars = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
        
        let mut num = 0u128;
        for ch in base58_part.chars() {
            let digit = base58_chars.find(ch)
                .ok_or_else(|| VyronError::InvalidAddress("Invalid base58 character".to_string()))?;
            num = num * 58 + digit as u128;
        }
        
        let mut bytes = [0u8; 32];
        for i in (0..32).rev() {
            bytes[i] = (num & 0xFF) as u8;
            num >>= 8;
        }
        
        Ok(Self { bytes })
    }
}

impl fmt::Display for Address {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.to_string())
    }
}

impl FromStr for Address {
    type Err = VyronError;

    fn from_str(s: &str) -> Result<Self, Self::Err> {
        Self::from_string(s)
    }
}

/// Mining difficulty type
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub struct Difficulty {
    pub value: u64,
}

impl Difficulty {
    /// Create a new difficulty
    pub fn new(value: u64) -> Self {
        Self { value }
    }

    /// Get target hash (for mining)
    pub fn target(&self) -> [u8; 64] {
        let mut target = [0xFFu8; 64];
        let leading_zeros = (64 * 8 - self.value) / 8;
        let remaining_bits = (64 * 8 - self.value) % 8;
        
        for i in 0..leading_zeros {
            target[i] = 0;
        }
        
        if remaining_bits > 0 {
            target[leading_zeros] = 0xFF >> remaining_bits;
        }
        
        target
    }

    /// Check if hash meets difficulty
    pub fn check_hash(&self, hash: &[u8; 64]) -> bool {
        let target = self.target();
        for (i, &byte) in hash.iter().enumerate() {
            if byte < target[i] {
                return true;
            } else if byte > target[i] {
                return false;
            }
        }
        true
    }

    /// Adjust difficulty based on block time
    pub fn adjust(&self, target_time: u64, actual_time: u64) -> Self {
        let ratio = actual_time as f64 / target_time as f64;
        let new_value = (self.value as f64 * ratio) as u64;
        Self::new(new_value.max(1))
    }
}

impl fmt::Display for Difficulty {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.value)
    }
}

/// Block reward type
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub struct Reward {
    pub amount: u64,
}

impl Reward {
    /// Create a new reward
    pub fn new(amount: u64) -> Self {
        Self { amount }
    }

    /// Get initial block reward
    pub fn initial() -> Self {
        Self::new(120)
    }

    /// Get minimum block reward
    pub fn minimum() -> Self {
        Self::new(5)
    }

    /// Halve the reward
    pub fn halve(&self) -> Self {
        Self::new((self.amount / 2).max(5))
    }

    /// Convert to coins (1 coin = 100000000 satoshis)
    pub fn to_coins(&self) -> f64 {
        self.amount as f64 / 100_000_000.0
    }
}

impl fmt::Display for Reward {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{} coins", self.to_coins())
    }
}

/// AI task type for POUW
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AITask {
    pub id: String,
    pub input: String,
    pub model: String,
    pub status: TaskStatus,
    pub created_at: u64,
    pub completed_at: Option<u64>,
    pub result: Option<String>,
    pub proof: Option<String>,
}

/// AI task status
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum TaskStatus {
    Pending,
    Active,
    Completed,
    Failed,
}

impl fmt::Display for TaskStatus {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            TaskStatus::Pending => write!(f, "Pending"),
            TaskStatus::Active => write!(f, "Active"),
            TaskStatus::Completed => write!(f, "Completed"),
            TaskStatus::Failed => write!(f, "Failed"),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_block_hash() {
        let hash = BlockHash::new([1u8; 64]);
        let hex = hash.to_hex();
        let parsed = BlockHash::from_hex(&hex).unwrap();
        assert_eq!(hash, parsed);
    }

    #[test]
    fn test_address() {
        let addr = Address::new([1u8; 32]);
        let addr_str = addr.to_string();
        let parsed = Address::from_string(&addr_str).unwrap();
        assert_eq!(addr, parsed);
    }

    #[test]
    fn test_difficulty() {
        let diff = Difficulty::new(256);
        let target = diff.target();
        assert_eq!(target[0], 0);
        assert_eq!(target[1], 0);
    }

    #[test]
    fn test_reward() {
        let reward = Reward::initial();
        assert_eq!(reward.amount, 120);
        assert_eq!(reward.to_coins(), 0.0000012);
    }
}
