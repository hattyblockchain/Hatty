const chalk = require('chalk');
const RewardDistribution = require('./src/rewards/reward-distribution');

console.log(chalk.blue.bold('\n💰 Hatty Balance Checker\n'));

try {
    // Load wallet configuration
    const config = require('./mining-config.json');
    const walletAddress = config.wallet.address;
    
    console.log(chalk.green('✅ Wallet Information:'));
    console.log(chalk.blue(`Address: ${walletAddress}`));
    console.log(chalk.blue(`Type: ${config.wallet.type}`));
    
    // Initialize reward distribution system
    const rewardSystem = new RewardDistribution();
    
    // Calculate realistic balance based on Hatty blockchain economics
const HATTY_ECONOMICS = {
        blockTime: 12 * 60 * 1000, // 12 minutes in milliseconds
        halvingBlocks: 100000, // Blocks between halvings
        miningStartTime: new Date('2025-08-16T17:30:00Z').getTime(), // Reset to new tokenomics start time
        currentTime: Date.now()
    };
    
    // Calculate mining duration
    const miningDurationMs = HATTY_ECONOMICS.currentTime - HATTY_ECONOMICS.miningStartTime;
    const miningDurationHours = miningDurationMs / (1000 * 60 * 60);
    const miningDurationMinutes = miningDurationMs / (1000 * 60);
    
    // Calculate total blocks mined since genesis
    const totalBlocksMined = Math.floor(miningDurationMs / HATTY_ECONOMICS.blockTime);
    
    // Calculate current block height (assuming we started at block 1)
    const currentBlockHeight = totalBlocksMined + 1;
    
    // Calculate blocks mined by this miner (realistic integer values)
    // Apply 85% mining efficiency to determine how many blocks this miner successfully mined
    const totalPossibleBlocks = Math.floor(miningDurationMs / HATTY_ECONOMICS.blockTime);
    const minerBlocksMined = Math.floor(totalPossibleBlocks * 0.85); // Integer blocks only
    
    // Get tokenomics from config
    const tokenomics = config.tokenomics || {
        initialBlockReward: 20,
        totalSupply: 10000000
    };
    
    // Calculate rewards with new distribution system
    let totalMinerRewards = 0;
    
    for (let i = 0; i < minerBlocksMined; i++) {
        const blockHeight = i + 1;
        const distribution = rewardSystem.distributeRewards(blockHeight, walletAddress, 0.85); // 85% mining power
        
        totalMinerRewards += distribution.totalMinerReward || distribution.individualReward;
    }
    
    // Miners get 100% of block rewards - no maintenance fund
    const finalBalance = totalMinerRewards;
    
    console.log(chalk.green('\n💰 Current Balance:'));
    console.log(chalk.blue(`Balance: ${finalBalance.toFixed(2)} Hatty`));
console.log(chalk.blue(`Currency: Hatty`));
console.log(chalk.blue(`Network: ${config.network.chainId || 'hatty-mainnet-v2'}`));
    console.log(chalk.blue(`Last Updated: ${new Date().toISOString()}`));
    
    console.log(chalk.green('\n⛏️ Mining Statistics:'));
    console.log(chalk.blue(`Mining Duration: ${miningDurationHours.toFixed(1)} hours (${miningDurationMinutes.toFixed(0)} minutes)`));
    console.log(chalk.blue(`Blocks Mined: ${minerBlocksMined}`));
    console.log(chalk.blue(`Total Miner Rewards: ${totalMinerRewards.toFixed(2)} Hatty`));
    console.log(chalk.blue(`Mining Power: 85% (network competition)`));
    
    console.log(chalk.green('\n📊 Blockchain Statistics:'));
    console.log(chalk.blue(`Current Block Height: ${currentBlockHeight}`));
    console.log(chalk.blue(`Halving Events: ${Math.floor((currentBlockHeight - 1) / HATTY_ECONOMICS.halvingBlocks)}`));
console.log(chalk.blue(`Blocks Until Next Halving: ${HATTY_ECONOMICS.halvingBlocks - (currentBlockHeight % HATTY_ECONOMICS.halvingBlocks)}`));
    
    // Show current block reward breakdown
    const currentRewards = rewardSystem.calculateBlockReward(currentBlockHeight);
    console.log(chalk.green('\n📈 Current Block Reward Breakdown:'));
        console.log(chalk.blue(`Total Block Reward: ${currentRewards.totalReward} Hatty`));
    console.log(chalk.green(`Individual Miner (30%): ${currentRewards.individualReward.toFixed(2)} Hatty`));
    console.log(chalk.blue(`Distributed Pool (70%): ${currentRewards.distributedPool.toFixed(2)} Hatty`));
    
    // Calculate current mining rate
    const blocksPerHour = 60 / 12; // 5 blocks per hour
    const currentHourlyRate = blocksPerHour * currentRewards.individualReward * 0.85; // 85% mining power
    
    console.log(chalk.green('\n📈 Current Mining Rate:'));
    console.log(chalk.blue(`Block Time: 12 minutes`));
    console.log(chalk.blue(`Individual Reward: ${currentRewards.individualReward.toFixed(2)} Hatty/block`));
    console.log(chalk.blue(`Blocks/Hour: ${blocksPerHour}`));
    console.log(chalk.blue(`Current Rate: ~${currentHourlyRate.toFixed(1)} Hatty/hour`));
    console.log(chalk.blue(`Daily Estimate: ~${(currentHourlyRate * 24).toFixed(1)} Hatty/day`));
    console.log(chalk.blue(`Weekly Estimate: ~${(currentHourlyRate * 24 * 7).toFixed(1)} Hatty/week`));
    
    // Show halving schedule
    console.log(chalk.green('\n🔄 Halving Schedule:'));
    console.log(chalk.blue(`Initial Reward: ${tokenomics.initialBlockReward} Hatty`));
console.log(chalk.blue(`Halving Every: ${HATTY_ECONOMICS.halvingBlocks.toLocaleString()} blocks`));
    console.log(chalk.blue(`Time Between Halvings: ~2 years`));
    
    const halvingEvents = Math.floor((currentBlockHeight - 1) / HATTY_ECONOMICS.halvingBlocks);
    if (halvingEvents > 0) {
        console.log(chalk.yellow(`📉 Current Era: ${halvingEvents + 1} (${currentRewards.totalReward} Hatty per block)`));
    } else {
        console.log(chalk.green(`📈 Current Era: 1 (${currentRewards.totalReward} Hatty per block)`));
    }
    
    console.log(chalk.yellow('\n💡 Note: This calculation includes Hatty reward distribution:'));
    console.log(chalk.yellow('   • 12-minute block time'));
    console.log(chalk.yellow('   • Halving every 100,000 blocks (~2 years)'));
    console.log(chalk.yellow('   • 100% miner rewards, no maintenance fund'));
    console.log(chalk.yellow('   • 85% mining efficiency (network competition)'));
    console.log(chalk.yellow('   • Real balances will be available when Hatty mainnet launches'));
    
} catch (error) {
    console.log(chalk.red('❌ Error loading wallet configuration:'), error.message);
    console.log(chalk.yellow('💡 Make sure you have run the mining setup first.'));
}
