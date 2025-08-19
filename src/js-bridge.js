//! JavaScript bridge for VYRON blockchain
//! This module provides a high-level JavaScript interface to the Rust core

// Try to load the real WASM module, fallback to mock
let vyronCore;
try {
    vyronCore = require('../pkg/vyron_core');
} catch (error) {
    console.log('⚠️  Using mock VYRON core (WASM not available)');
    vyronCore = require('../pkg/vyron_core.js');
}

const { init_vyron_core, get_version, get_features } = vyronCore;

class VyronBridge {
    constructor() {
        this.isInitialized = false;
        this.core = null;
    }

    /**
     * Initialize the VYRON core system
     */
    async initialize() {
        try {
            console.log('🚀 Initializing VYRON Core...');
            
            // Initialize the Rust core
            await init_vyron_core();
            
            // Get version and features
            const version = get_version();
            const features = get_features();
            
            console.log(`✅ VYRON Core v${version} initialized`);
            console.log(`🔧 Features: ${Array.isArray(features) ? features.join(', ') : features}`);
            
            this.isInitialized = true;
            this.core = {
                version,
                features
            };
            
            return true;
        } catch (error) {
            console.error('❌ Failed to initialize VYRON Core:', error);
            throw error;
        }
    }

    /**
     * Get core version
     */
    getVersion() {
        if (!this.isInitialized) {
            throw new Error('VYRON Core not initialized');
        }
        return this.core.version;
    }

    /**
     * Get core features
     */
    getFeatures() {
        if (!this.isInitialized) {
            throw new Error('VYRON Core not initialized');
        }
        return this.core.features;
    }

    /**
     * Check if core is initialized
     */
    isReady() {
        return this.isInitialized;
    }
}

// Export the bridge
module.exports = VyronBridge;
