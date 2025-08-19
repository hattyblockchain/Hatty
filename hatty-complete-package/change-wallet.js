const fs = require('fs');
const path = require('path');
const readline = require('readline');

class WalletChanger {
    constructor() {
        this.walletFile = 'wallet.json';
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
    }

    async question(prompt) {
        return new Promise((resolve) => {
            this.rl.question(prompt, resolve);
        });
    }

    validateWalletAddress(address) {
        // Basic Ethereum-style address validation
        const ethAddressRegex = /^0x[a-fA-F0-9]{40}$/;
        return ethAddressRegex.test(address);
    }

    generateWalletAddress() {
        const chars = '0123456789abcdef';
        let address = '0x';
        for (let i = 0; i < 40; i++) {
            address += chars[Math.floor(Math.random() * chars.length)];
        }
        return address;
    }

    async loadCurrentWallet() {
        try {
            if (fs.existsSync(this.walletFile)) {
                const data = fs.readFileSync(this.walletFile, 'utf8');
                return JSON.parse(data);
            }
        } catch (error) {
            console.log('⚠️  Could not load current wallet file');
        }
        return null;
    }

    async saveWallet(walletData) {
        try {
            fs.writeFileSync(this.walletFile, JSON.stringify(walletData, null, 2));
            return true;
        } catch (error) {
            console.error('❌ Error saving wallet:', error.message);
            return false;
        }
    }

    async showCurrentWallet() {
        const currentWallet = await this.loadCurrentWallet();
        if (currentWallet) {
            console.log('\n💰 CURRENT WALLET:');
            console.log('─────────────────');
            console.log(`📍 Address: ${currentWallet.address}`);
            console.log(`📅 Created: ${currentWallet.created || 'Unknown'}`);
            console.log(`🏷️  Type: ${currentWallet.isTemporary ? 'Temporary' : 'Permanent'}`);
            console.log(`⛏️  Mining: ${currentWallet.miningActive ? 'Active' : 'Inactive'}`);
        } else {
            console.log('\n❌ No wallet found in system');
        }
        return currentWallet;
    }

    async changeWallet() {
        console.log('🔄 HATTY WALLET CHANGER');
        console.log('========================\n');

        // Show current wallet
        const currentWallet = await this.showCurrentWallet();

        console.log('\n📝 WALLET CHANGE OPTIONS:');
        console.log('─────────────────────────');
        console.log('1. Enter a custom wallet address');
        console.log('2. Generate a new random wallet');
        console.log('3. Cancel (keep current wallet)');

        const choice = await this.question('\nSelect option (1-3): ');

        let newAddress = null;

        switch (choice.trim()) {
            case '1':
                newAddress = await this.getCustomWallet();
                break;
            case '2':
                newAddress = this.generateWalletAddress();
                console.log(`\n🎲 Generated new wallet: ${newAddress}`);
                break;
            case '3':
                console.log('\n❌ Wallet change cancelled');
                this.rl.close();
                return;
            default:
                console.log('\n❌ Invalid option');
                this.rl.close();
                return;
        }

        if (!newAddress) {
            console.log('\n❌ No valid address provided');
            this.rl.close();
            return;
        }

        // Confirm the change
        console.log(`\n⚠️  CONFIRMATION REQUIRED:`);
        console.log(`Current: ${currentWallet ? currentWallet.address : 'None'}`);
        console.log(`New:     ${newAddress}`);
        
        const confirm = await this.question('\nAre you sure you want to change your wallet? (yes/no): ');
        
        if (confirm.toLowerCase() !== 'yes') {
            console.log('\n❌ Wallet change cancelled');
            this.rl.close();
            return;
        }

        // Create new wallet data
        const newWalletData = {
            address: newAddress,
            created: new Date().toISOString(),
            isTemporary: false,
            miningActive: false,
            balance: 0,
            totalEarned: 0,
            blocksMined: 0
        };

        // Save the new wallet
        const saved = await this.saveWallet(newWalletData);
        
        if (saved) {
            console.log('\n✅ WALLET CHANGED SUCCESSFULLY!');
            console.log('──────────────────────────────');
            console.log(`📍 New Address: ${newAddress}`);
            console.log(`📅 Created: ${newWalletData.created}`);
            console.log(`🏷️  Type: Permanent`);
            console.log(`💰 Balance: 0 VYRON (fresh start)`);
            
            console.log('\n💡 NEXT STEPS:');
            console.log('──────────────');
            console.log('• Start mining with new wallet: node vyron-mining-script.js');
            console.log('• Or start background mining: node vyron-background-miner.js');
            console.log('• Check status: node check-mining-status.js');
        } else {
            console.log('\n❌ Failed to save new wallet');
        }

        this.rl.close();
    }

    async getCustomWallet() {
        while (true) {
            const address = await this.question('\nEnter your wallet address (0x...): ');
            const trimmedAddress = address.trim();
            
            if (trimmedAddress.toLowerCase() === 'cancel') {
                return null;
            }

            if (this.validateWalletAddress(trimmedAddress)) {
                return trimmedAddress;
            } else {
                console.log('❌ Invalid wallet address format. Must be 0x followed by 40 hex characters.');
                console.log('   Example: 0x1234567890abcdef1234567890abcdef12345678');
                console.log('   Type "cancel" to go back');
            }
        }
    }
}

// Run the wallet changer
async function main() {
    const changer = new WalletChanger();
    await changer.changeWallet();
}

if (require.main === module) {
    main().catch(console.error);
}

module.exports = WalletChanger;


