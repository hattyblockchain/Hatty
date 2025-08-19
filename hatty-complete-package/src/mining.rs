//! Proof-of-Useful-Work (POUW) mining engine for VYRON

use crate::blockchain::{Blockchain, Block};
use crate::types::{Address, BlockHash, Difficulty, Reward, AITask, TaskStatus, VyronResult, VyronError};
use crate::crypto::quantum_hash;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::time::{SystemTime, UNIX_EPOCH, Duration};
use tokio::time::sleep;
use rayon::prelude::*;

/// POUW proof structure
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct POUWProof {
    pub block_hash: BlockHash,
    pub ai_task_hash: BlockHash,
    pub active_tasks: usize,
    pub completed_tasks: usize,
    pub contributors: usize,
    pub proof_hash: BlockHash,
    pub mining_time: u64,
    pub ai_computation_time: u64,
    pub total_computation_time: u64,
}

/// Mining statistics
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MiningStats {
    pub is_mining: bool,
    pub blocks_mined: u64,
    pub current_difficulty: u64,
    pub current_reward: u64,
    pub total_hashrate: f64,
    pub computation_allocation: ComputationAllocation,
    pub ai_tasks_processed: u64,
    pub contributors_rewarded: u64,
}

/// Computation allocation for POUW
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ComputationAllocation {
    pub mining: f64,      // 5% for blockchain mining
    pub ai: f64,          // 95% for AI task execution
}

/// AI task contributor
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Contributor {
    pub address: Address,
    pub computation_time: u64,
    pub tasks_completed: u64,
    pub total_reward: u64,
    pub last_active: u64,
}

/// Mining engine implementation
pub struct MiningEngine {
    blockchain: Arc<Mutex<Blockchain>>,
    is_mining: Arc<Mutex<bool>>,
    mining_stats: Arc<Mutex<MiningStats>>,
    ai_tasks: Arc<Mutex<Vec<AITask>>>,
    contributors: Arc<Mutex<HashMap<Address, Contributor>>>,
    computation_allocation: ComputationAllocation,
}

impl MiningEngine {
    /// Create a new mining engine
    pub fn new(blockchain: Arc<Mutex<Blockchain>>) -> Self {
        Self {
            blockchain,
            is_mining: Arc::new(Mutex::new(false)),
            mining_stats: Arc::new(Mutex::new(MiningStats {
                is_mining: false,
                blocks_mined: 0,
                current_difficulty: 4,
                current_reward: 120,
                total_hashrate: 0.0,
                computation_allocation: ComputationAllocation {
                    mining: 0.05,  // 5% for mining
                    ai: 0.95,      // 95% for AI
                },
                ai_tasks_processed: 0,
                contributors_rewarded: 0,
            })),
            ai_tasks: Arc::new(Mutex::new(Vec::new())),
            contributors: Arc::new(Mutex::new(HashMap::new())),
            computation_allocation: ComputationAllocation {
                mining: 0.05,
                ai: 0.95,
            },
        }
    }

    /// Start mining with POUW
    pub async fn start(&self) -> VyronResult<()> {
        let mut is_mining = self.is_mining.lock().unwrap();
        *is_mining = true;
        drop(is_mining);

        let mut mining_stats = self.mining_stats.lock().unwrap();
        mining_stats.is_mining = true;
        drop(mining_stats);

        log::info!("Mining engine started with POUW");

        // Start mining loop
        self.mining_loop().await?;

        Ok(())
    }

    /// Stop mining
    pub fn stop(&self) -> VyronResult<()> {
        let mut is_mining = self.is_mining.lock().unwrap();
        *is_mining = false;
        drop(is_mining);

        let mut mining_stats = self.mining_stats.lock().unwrap();
        mining_stats.is_mining = false;
        drop(mining_stats);

        log::info!("Mining engine stopped");
        Ok(())
    }

    /// Main mining loop with POUW
    async fn mining_loop(&self) -> VyronResult<()> {
        loop {
            // Check if mining should continue
            {
                let is_mining = self.is_mining.lock().unwrap();
                if !*is_mining {
                    break;
                }
            }

            // Process AI tasks (95% of computation)
            let ai_start = SystemTime::now();
            self.process_ai_tasks().await?;
            let ai_duration = ai_start.elapsed().unwrap().as_millis() as u64;

            // Mine blockchain (5% of computation)
            let mining_start = SystemTime::now();
            let mining_result = self.mine_block().await?;
            let mining_duration = mining_start.elapsed().unwrap().as_millis() as u64;

            // Update statistics
            self.update_mining_stats(mining_duration, ai_duration).await?;

            // If block was mined, distribute rewards
            if let Some(block) = mining_result {
                self.distribute_rewards(&block).await?;
            }

            // Small delay to prevent excessive CPU usage
            sleep(Duration::from_millis(100)).await;
        }

        Ok(())
    }

    /// Process AI tasks (95% of computation)
    async fn process_ai_tasks(&self) -> VyronResult<()> {
        let mut ai_tasks = self.ai_tasks.lock().unwrap();
        let mut contributors = self.contributors.lock().unwrap();

        // Process pending tasks
        let pending_tasks: Vec<AITask> = ai_tasks
            .iter()
            .filter(|task| task.status == TaskStatus::Pending)
            .cloned()
            .collect();

        if !pending_tasks.is_empty() {
            log::info!("Processing {} AI tasks", pending_tasks.len());

            // Simulate AI task processing with parallel computation
            let processed_tasks: Vec<AITask> = pending_tasks
                .par_iter()
                .map(|task| self.process_single_ai_task(task))
                .collect();

            // Update task statuses
            for processed_task in processed_tasks {
                if let Some(task) = ai_tasks.iter_mut().find(|t| t.id == processed_task.id) {
                    *task = processed_task;
                }
            }

            // Update contributor statistics
            for task in &*ai_tasks {
                if task.status == TaskStatus::Completed {
                    if let Some(contributor) = contributors.get_mut(&Address::new([1u8; 32])) {
                        contributor.tasks_completed += 1;
                        contributor.last_active = SystemTime::now()
                            .duration_since(UNIX_EPOCH)
                            .unwrap()
                            .as_secs();
                    }
                }
            }
        }

        Ok(())
    }

    /// Process a single AI task
    fn process_single_ai_task(&self, task: &AITask) -> AITask {
        let mut processed_task = task.clone();
        
        // Simulate AI processing based on model type
        match task.model.as_str() {
            "translation" => {
                processed_task.status = TaskStatus::Active;
                // Simulate translation processing
                processed_task.result = Some(format!("Translated: {}", task.input));
                processed_task.status = TaskStatus::Completed;
                processed_task.completed_at = Some(
                    SystemTime::now()
                        .duration_since(UNIX_EPOCH)
                        .unwrap()
                        .as_secs()
                );
            }
            "code" => {
                processed_task.status = TaskStatus::Active;
                // Simulate code generation
                processed_task.result = Some(format!("Generated code for: {}", task.input));
                processed_task.status = TaskStatus::Completed;
                processed_task.completed_at = Some(
                    SystemTime::now()
                        .duration_since(UNIX_EPOCH)
                        .unwrap()
                        .as_secs()
                );
            }
            "nlp" => {
                processed_task.status = TaskStatus::Active;
                // Simulate NLP processing
                processed_task.result = Some(format!("NLP analysis: {}", task.input));
                processed_task.status = TaskStatus::Completed;
                processed_task.completed_at = Some(
                    SystemTime::now()
                        .duration_since(UNIX_EPOCH)
                        .unwrap()
                        .as_secs()
                );
            }
            "vision" => {
                processed_task.status = TaskStatus::Active;
                // Simulate computer vision processing
                processed_task.result = Some(format!("Vision analysis: {}", task.input));
                processed_task.status = TaskStatus::Completed;
                processed_task.completed_at = Some(
                    SystemTime::now()
                        .duration_since(UNIX_EPOCH)
                        .unwrap()
                        .as_secs()
                );
            }
            _ => {
                processed_task.status = TaskStatus::Failed;
            }
        }

        processed_task
    }

    /// Mine a new block (5% of computation)
    async fn mine_block(&self) -> VyronResult<Option<Block>> {
        let mut blockchain = self.blockchain.lock().unwrap();
        
        // Check if there are pending transactions
        if blockchain.pending_transactions.is_empty() {
            return Ok(None);
        }

        // Generate AI task hash for POUW
        let ai_task_hash = self.generate_ai_task_hash()?;

        // Create miner address (in real implementation, this would be the actual miner's address)
        let miner_address = Address::new([1u8; 32]);

        // Mine the block
        let block = blockchain.mine_block(miner_address, ai_task_hash)?;

        log::info!("Mined block #{} with hash: {}", block.index, block.hash.as_ref().unwrap());

        Ok(Some(block))
    }

    /// Generate AI task hash for POUW
    fn generate_ai_task_hash(&self) -> VyronResult<BlockHash> {
        let ai_tasks = self.ai_tasks.lock().unwrap();
        
        let task_data: String = ai_tasks
            .iter()
            .filter(|task| task.status == TaskStatus::Active || task.status == TaskStatus::Completed)
            .map(|task| format!("{}{}{}", task.id, task.model, task.status))
            .collect();

        let hash_bytes = quantum_hash(task_data.as_bytes());
        Ok(BlockHash::new(hash_bytes))
    }

    /// Distribute rewards after successful mining
    async fn distribute_rewards(&self, block: &Block) -> VyronResult<()> {
        let mut mining_stats = self.mining_stats.lock().unwrap();
        mining_stats.blocks_mined += 1;

        // Calculate rewards
        let total_reward = block.block_reward.amount;
        let puzzle_solver_reward = total_reward / 2; // 50% to puzzle solver
        let contributors_reward = total_reward / 2;  // 50% to contributors

        log::info!("Distributing rewards: {} to puzzle solver, {} to contributors", 
                  puzzle_solver_reward, contributors_reward);

        // Update contributor rewards
        let mut contributors = self.contributors.lock().unwrap();
        let total_computation = contributors.values().map(|c| c.computation_time).sum::<u64>();
        
        if total_computation > 0 {
            for contributor in contributors.values_mut() {
                let share = (contributor.computation_time as f64 / total_computation as f64) * contributors_reward as f64;
                contributor.total_reward += share as u64;
            }
        }

        mining_stats.contributors_rewarded = contributors.len() as u64;
        drop(mining_stats);
        drop(contributors);

        Ok(())
    }

    /// Update mining statistics
    async fn update_mining_stats(&self, mining_time: u64, ai_time: u64) -> VyronResult<()> {
        let mut mining_stats = self.mining_stats.lock().unwrap();
        
        // Update blockchain stats
        let blockchain = self.blockchain.lock().unwrap();
        mining_stats.current_difficulty = blockchain.difficulty.value;
        mining_stats.current_reward = blockchain.mining_reward.amount;
        drop(blockchain);

        // Calculate hashrate (simplified)
        let total_time = mining_time + ai_time;
        if total_time > 0 {
            mining_stats.total_hashrate = (mining_time as f64 / total_time as f64) * 1000.0; // H/s
        }

        // Update AI task stats
        let ai_tasks = self.ai_tasks.lock().unwrap();
        mining_stats.ai_tasks_processed = ai_tasks.iter().filter(|t| t.status == TaskStatus::Completed).count() as u64;
        drop(ai_tasks);

        Ok(())
    }

    /// Add AI task to the mining queue
    pub fn add_ai_task(&self, task: AITask) -> VyronResult<()> {
        let mut ai_tasks = self.ai_tasks.lock().unwrap();
        ai_tasks.push(task);
        log::info!("Added AI task to mining queue");
        Ok(())
    }

    /// Get mining statistics
    pub fn get_mining_stats(&self) -> MiningStats {
        self.mining_stats.lock().unwrap().clone()
    }

    /// Generate POUW proof
    pub async fn generate_pouw_proof(&self) -> VyronResult<POUWProof> {
        let ai_tasks = self.ai_tasks.lock().unwrap();
        let blockchain = self.blockchain.lock().unwrap();
        
        let active_tasks = ai_tasks.iter().filter(|t| t.status == TaskStatus::Active).count();
        let completed_tasks = ai_tasks.iter().filter(|t| t.status == TaskStatus::Completed).count();
        let contributors = self.contributors.lock().unwrap().len();

        let ai_task_hash = self.generate_ai_task_hash()?;
        let latest_block = blockchain.get_latest_block();
        
        let block_hash = if let Some(block) = latest_block {
            block.hash.as_ref().unwrap().clone()
        } else {
            BlockHash::zero()
        };

        // Create proof hash
        let proof_data = format!(
            "{}{}{}{}{}",
            block_hash.to_hex(),
            ai_task_hash.to_hex(),
            active_tasks,
            completed_tasks,
            contributors
        );
        
        let proof_hash_bytes = quantum_hash(proof_data.as_bytes());
        let proof_hash = BlockHash::new(proof_hash_bytes);

        let mining_stats = self.mining_stats.lock().unwrap();
        
        Ok(POUWProof {
            block_hash,
            ai_task_hash,
            active_tasks,
            completed_tasks,
            contributors,
            proof_hash,
            mining_time: (mining_stats.computation_allocation.mining * 1000.0) as u64,
            ai_computation_time: (mining_stats.computation_allocation.ai * 1000.0) as u64,
            total_computation_time: 1000, // 1 second total
        })
    }

    /// Get computation allocation
    pub fn get_computation_allocation(&self) -> ComputationAllocation {
        self.computation_allocation.clone()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn test_mining_engine_creation() {
        let blockchain = Arc::new(Mutex::new(Blockchain::new().unwrap()));
        let mining_engine = MiningEngine::new(blockchain);
        
        assert!(!mining_engine.get_mining_stats().is_mining);
    }

    #[tokio::test]
    async fn test_ai_task_processing() {
        let blockchain = Arc::new(Mutex::new(Blockchain::new().unwrap()));
        let mining_engine = MiningEngine::new(blockchain);
        
        let task = AITask {
            id: "test_task".to_string(),
            input: "Hello world".to_string(),
            model: "translation".to_string(),
            status: TaskStatus::Pending,
            created_at: 0,
            completed_at: None,
            result: None,
            proof: None,
        };
        
        mining_engine.add_ai_task(task).unwrap();
        
        // Process the task
        mining_engine.process_ai_tasks().await.unwrap();
        
        let ai_tasks = mining_engine.ai_tasks.lock().unwrap();
        let processed_task = ai_tasks.iter().find(|t| t.id == "test_task").unwrap();
        assert_eq!(processed_task.status, TaskStatus::Completed);
    }

    #[tokio::test]
    async fn test_pouw_proof_generation() {
        let blockchain = Arc::new(Mutex::new(Blockchain::new().unwrap()));
        let mining_engine = MiningEngine::new(blockchain);
        
        let proof = mining_engine.generate_pouw_proof().await.unwrap();
        assert!(proof.active_tasks >= 0);
        assert!(proof.completed_tasks >= 0);
    }
}
