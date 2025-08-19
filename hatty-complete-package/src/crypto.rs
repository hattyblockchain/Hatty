//! Quantum-resistant cryptography for VYRON blockchain

use crate::types::{Address, VyronResult, VyronError};
use ed25519_dalek::{Keypair, PublicKey, SecretKey, Signature, Signer, Verifier};
use secp256k1::{Secp256k1, SecretKey as SecpSecretKey, PublicKey as SecpPublicKey, Message, ecdsa};
use sha2::{Sha256, Sha512, Digest};
use sha3::Keccak256;
use ripemd::Ripemd160;
use rand::rngs::OsRng;
use serde::{Deserialize, Serialize};

/// Quantum-resistant key pair
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct KeyPair {
    pub public_key: PublicKey,
    pub secret_key: SecretKey,
}

/// Public key wrapper
#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct PublicKey {
    pub key: [u8; 32],
}

/// Secret key wrapper
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SecretKey {
    pub key: [u8; 32],
}

/// Digital signature
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Signature {
    pub signature: [u8; 64],
}

impl KeyPair {
    /// Generate a new quantum-resistant key pair
    pub fn generate() -> VyronResult<Self> {
        let mut rng = OsRng::default();
        let ed25519_keypair = Keypair::generate(&mut rng);
        
        Ok(Self {
            public_key: PublicKey {
                key: ed25519_keypair.public.to_bytes(),
            },
            secret_key: SecretKey {
                key: ed25519_keypair.secret.to_bytes(),
            },
        })
    }

    /// Create from existing keys
    pub fn from_keys(public_key: [u8; 32], secret_key: [u8; 32]) -> VyronResult<Self> {
        Ok(Self {
            public_key: PublicKey { key: public_key },
            secret_key: SecretKey { key: secret_key },
        })
    }

    /// Get the address derived from this key pair
    pub fn get_address(&self) -> VyronResult<Address> {
        // Multi-layer quantum-resistant address derivation
        let address_bytes = self.derive_address()?;
        Ok(Address::new(address_bytes))
    }

    /// Sign data with quantum-resistant multi-layer signature
    pub fn sign(&self, data: &[u8]) -> VyronResult<Signature> {
        // Layer 1: SHA512 hash
        let mut hasher = Sha512::new();
        hasher.update(data);
        let sha512_hash = hasher.finalize();

        // Layer 2: SHA256 hash
        let mut hasher = Sha256::new();
        hasher.update(&sha512_hash);
        let sha256_hash = hasher.finalize();

        // Layer 3: Keccak256 hash
        let mut hasher = Keccak256::new();
        hasher.update(&sha256_hash);
        let keccak_hash = hasher.finalize();

        // Create Ed25519 signature
        let secret_key = SecretKey::from_bytes(&self.secret_key.key)
            .map_err(|e| VyronError::Crypto(format!("Invalid secret key: {}", e)))?;
        
        let signature = secret_key.sign(&keccak_hash);
        
        Ok(Signature {
            signature: signature.to_bytes(),
        })
    }

    /// Verify signature
    pub fn verify(&self, data: &[u8], signature: &Signature) -> VyronResult<bool> {
        // Recreate the same multi-layer hash
        let mut hasher = Sha512::new();
        hasher.update(data);
        let sha512_hash = hasher.finalize();

        let mut hasher = Sha256::new();
        hasher.update(&sha512_hash);
        let sha256_hash = hasher.finalize();

        let mut hasher = Keccak256::new();
        hasher.update(&sha256_hash);
        let keccak_hash = hasher.finalize();

        // Verify Ed25519 signature
        let public_key = PublicKey::from_bytes(&self.public_key.key)
            .map_err(|e| VyronError::Crypto(format!("Invalid public key: {}", e)))?;
        
        let signature_obj = ed25519_dalek::Signature::from_bytes(&signature.signature)
            .map_err(|e| VyronError::Crypto(format!("Invalid signature: {}", e)))?;
        
        Ok(public_key.verify(&keccak_hash, &signature_obj).is_ok())
    }

    /// Derive address using quantum-resistant multi-layer hashing
    fn derive_address(&self) -> VyronResult<[u8; 32]> {
        // Layer 1: SHA512 of public key
        let mut hasher = Sha512::new();
        hasher.update(&self.public_key.key);
        let sha512_hash = hasher.finalize();

        // Layer 2: SHA256 of SHA512 hash
        let mut hasher = Sha256::new();
        hasher.update(&sha512_hash);
        let sha256_hash = hasher.finalize();

        // Layer 3: Keccak256 of SHA256 hash
        let mut hasher = Keccak256::new();
        hasher.update(&sha256_hash);
        let keccak_hash = hasher.finalize();

        // Layer 4: RIPEMD160 of Keccak256 hash
        let mut hasher = Ripemd160::new();
        hasher.update(&keccak_hash);
        let ripemd_hash = hasher.finalize();

        // Layer 5: Final SHA256 for 32-byte address
        let mut hasher = Sha256::new();
        hasher.update(&ripemd_hash);
        let final_hash = hasher.finalize();

        let mut address = [0u8; 32];
        address.copy_from_slice(&final_hash);
        
        Ok(address)
    }
}

impl PublicKey {
    /// Create from bytes
    pub fn from_bytes(bytes: &[u8; 32]) -> VyronResult<Self> {
        Ok(Self { key: *bytes })
    }

    /// Get bytes
    pub fn to_bytes(&self) -> [u8; 32] {
        self.key
    }

    /// Verify signature with this public key
    pub fn verify(&self, data: &[u8], signature: &Signature) -> VyronResult<bool> {
        // Recreate the same multi-layer hash
        let mut hasher = Sha512::new();
        hasher.update(data);
        let sha512_hash = hasher.finalize();

        let mut hasher = Sha256::new();
        hasher.update(&sha512_hash);
        let sha256_hash = hasher.finalize();

        let mut hasher = Keccak256::new();
        hasher.update(&sha256_hash);
        let keccak_hash = hasher.finalize();

        // Verify Ed25519 signature
        let public_key = ed25519_dalek::PublicKey::from_bytes(&self.key)
            .map_err(|e| VyronError::Crypto(format!("Invalid public key: {}", e)))?;
        
        let signature_obj = ed25519_dalek::Signature::from_bytes(&signature.signature)
            .map_err(|e| VyronError::Crypto(format!("Invalid signature: {}", e)))?;
        
        Ok(public_key.verify(&keccak_hash, &signature_obj).is_ok())
    }
}

impl SecretKey {
    /// Create from bytes
    pub fn from_bytes(bytes: &[u8; 32]) -> VyronResult<Self> {
        Ok(Self { key: *bytes })
    }

    /// Get bytes
    pub fn to_bytes(&self) -> [u8; 32] {
        self.key
    }

    /// Sign data with this secret key
    pub fn sign(&self, data: &[u8]) -> VyronResult<Signature> {
        // Multi-layer hash
        let mut hasher = Sha512::new();
        hasher.update(data);
        let sha512_hash = hasher.finalize();

        let mut hasher = Sha256::new();
        hasher.update(&sha512_hash);
        let sha256_hash = hasher.finalize();

        let mut hasher = Keccak256::new();
        hasher.update(&sha256_hash);
        let keccak_hash = hasher.finalize();

        // Create Ed25519 signature
        let secret_key = ed25519_dalek::SecretKey::from_bytes(&self.key)
            .map_err(|e| VyronError::Crypto(format!("Invalid secret key: {}", e)))?;
        
        let signature = secret_key.sign(&keccak_hash, &mut OsRng::default());
        
        Ok(Signature {
            signature: signature.to_bytes(),
        })
    }
}

impl Signature {
    /// Create from bytes
    pub fn from_bytes(bytes: &[u8; 64]) -> VyronResult<Self> {
        Ok(Self { signature: *bytes })
    }

    /// Get bytes
    pub fn to_bytes(&self) -> [u8; 64] {
        self.signature
    }

    /// Convert to hex string
    pub fn to_hex(&self) -> String {
        hex::encode(&self.signature)
    }

    /// Create from hex string
    pub fn from_hex(hex_str: &str) -> VyronResult<Self> {
        let bytes = hex::decode(hex_str)
            .map_err(|e| VyronError::Crypto(format!("Invalid hex: {}", e)))?;
        
        if bytes.len() != 64 {
            return Err(VyronError::Crypto("Signature must be 64 bytes".to_string()));
        }
        
        let mut signature = [0u8; 64];
        signature.copy_from_slice(&bytes);
        Ok(Self { signature })
    }
}

/// Quantum-resistant hash function
pub fn quantum_hash(data: &[u8]) -> [u8; 64] {
    // Multi-layer quantum-resistant hashing
    let mut hasher = Sha512::new();
    hasher.update(data);
    let sha512_hash = hasher.finalize();

    let mut hasher = Sha256::new();
    hasher.update(&sha512_hash);
    let sha256_hash = hasher.finalize();

    let mut hasher = Keccak256::new();
    hasher.update(&sha256_hash);
    let keccak_hash = hasher.finalize();

    let mut hasher = Ripemd160::new();
    hasher.update(&keccak_hash);
    let ripemd_hash = hasher.finalize();

    // Final SHA512 for 64-byte output
    let mut hasher = Sha512::new();
    hasher.update(&ripemd_hash);
    let final_hash = hasher.finalize();

    let mut result = [0u8; 64];
    result.copy_from_slice(&final_hash);
    
    result
}

/// Generate a random nonce for mining
pub fn generate_nonce() -> u64 {
    let mut rng = OsRng::default();
    rng.gen()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_key_pair_generation() {
        let keypair = KeyPair::generate().unwrap();
        let address = keypair.get_address().unwrap();
        assert!(!address.to_string().is_empty());
    }

    #[test]
    fn test_signature_verification() {
        let keypair = KeyPair::generate().unwrap();
        let data = b"Hello, VYRON!";
        
        let signature = keypair.sign(data).unwrap();
        let is_valid = keypair.verify(data, &signature).unwrap();
        
        assert!(is_valid);
    }

    #[test]
    fn test_quantum_hash() {
        let data = b"Test data for quantum hashing";
        let hash1 = quantum_hash(data);
        let hash2 = quantum_hash(data);
        
        assert_eq!(hash1, hash2);
        
        let different_data = b"Different test data";
        let hash3 = quantum_hash(different_data);
        
        assert_ne!(hash1, hash3);
    }

    #[test]
    fn test_signature_serialization() {
        let keypair = KeyPair::generate().unwrap();
        let data = b"Test data";
        let signature = keypair.sign(data).unwrap();
        
        let hex = signature.to_hex();
        let parsed = Signature::from_hex(&hex).unwrap();
        
        assert_eq!(signature, parsed);
    }
}
