//! VYRON Core - High-performance blockchain and AI platform
//! 
//! This crate provides the core blockchain functionality, cryptography,
//! and mining engine for the VYRON AI-powered decentralized network.

pub mod blockchain;
pub mod crypto;
pub mod mining;
pub mod network;
pub mod storage;
pub mod types;
pub mod utils;

// Re-export main types for easy access
pub use blockchain::{Block, Transaction, Blockchain};
pub use crypto::{KeyPair, Address, Signature};
pub use mining::{MiningEngine, POUWProof};
pub use network::{Network, Peer};
pub use types::{BlockHash, TxHash, Difficulty, Reward};

use wasm_bindgen::prelude::*;

/// Initialize the VYRON core system
#[wasm_bindgen]
pub fn init_vyron_core() -> Result<(), JsValue> {
    // Set up logging for WASM
    #[cfg(target_arch = "wasm32")]
    {
        console_error_panic_hook::set_once();
        web_sys::console::log_1(&"VYRON Core initialized".into());
    }
    
    // Set up logging for native
    #[cfg(not(target_arch = "wasm32"))]
    {
        env_logger::init();
        log::info!("VYRON Core initialized");
    }
    
    Ok(())
}

/// Get VYRON core version
#[wasm_bindgen]
pub fn get_version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}

/// Get VYRON core features
#[wasm_bindgen]
pub fn get_features() -> JsValue {
    let features = vec![
        "quantum-resistant-crypto",
        "proof-of-useful-work",
        "ai-task-mining",
        "p2p-networking",
        "wasm-support"
    ];
    
    serde_wasm_bindgen::to_value(&features).unwrap()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_version() {
        assert!(!get_version().is_empty());
    }

    #[test]
    fn test_init() {
        assert!(init_vyron_core().is_ok());
    }
}
