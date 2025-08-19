//! Utility functions for VYRON blockchain

use crate::types::{VyronResult, VyronError};
use std::time::{SystemTime, UNIX_EPOCH};
use std::collections::HashMap;
use serde::{Deserialize, Serialize};

/// Get current timestamp in seconds
pub fn get_current_timestamp() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs()
}

/// Get current timestamp in milliseconds
pub fn get_current_timestamp_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_millis() as u64
}

/// Calculate time difference in seconds
pub fn time_diff_seconds(timestamp1: u64, timestamp2: u64) -> u64 {
    if timestamp1 > timestamp2 {
        timestamp1 - timestamp2
    } else {
        timestamp2 - timestamp1
    }
}

/// Format bytes to human readable format
pub fn format_bytes(bytes: u64) -> String {
    const UNITS: [&str; 4] = ["B", "KB", "MB", "GB"];
    let mut size = bytes as f64;
    let mut unit_index = 0;

    while size >= 1024.0 && unit_index < UNITS.len() - 1 {
        size /= 1024.0;
        unit_index += 1;
    }

    format!("{:.2} {}", size, UNITS[unit_index])
}

/// Format hash rate to human readable format
pub fn format_hashrate(hashrate: f64) -> String {
    const UNITS: [&str; 4] = ["H/s", "KH/s", "MH/s", "GH/s"];
    let mut rate = hashrate;
    let mut unit_index = 0;

    while rate >= 1000.0 && unit_index < UNITS.len() - 1 {
        rate /= 1000.0;
        unit_index += 1;
    }

    format!("{:.2} {}", rate, UNITS[unit_index])
}

/// Format duration to human readable format
pub fn format_duration(seconds: u64) -> String {
    if seconds < 60 {
        format!("{}s", seconds)
    } else if seconds < 3600 {
        let minutes = seconds / 60;
        let remaining_seconds = seconds % 60;
        format!("{}m {}s", minutes, remaining_seconds)
    } else {
        let hours = seconds / 3600;
        let remaining_minutes = (seconds % 3600) / 60;
        format!("{}h {}m", hours, remaining_minutes)
    }
}

/// Generate a random string
pub fn generate_random_string(length: usize) -> String {
    use rand::Rng;
    const CHARSET: &[u8] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let mut rng = rand::thread_rng();
    
    (0..length)
        .map(|_| {
            let idx = rng.gen_range(0..CHARSET.len());
            CHARSET[idx] as char
        })
        .collect()
}

/// Validate VYRON address format
pub fn validate_address(address: &str) -> VyronResult<bool> {
    if !address.starts_with("VYRON") {
        return Ok(false);
    }
    
    if address.len() < 10 || address.len() > 50 {
        return Ok(false);
    }
    
    // Check for valid base58 characters
    let base58_chars = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
    let address_part = &address[5..];
    
    for ch in address_part.chars() {
        if !base58_chars.contains(ch) {
            return Ok(false);
        }
    }
    
    Ok(true)
}

/// Parse configuration from environment variables
pub fn parse_env_config() -> HashMap<String, String> {
    std::env::vars()
        .filter(|(key, _)| key.starts_with("VYRON_"))
        .collect()
}

/// Load configuration from file
pub fn load_config_file<P: AsRef<std::path::Path>>(path: P) -> VyronResult<HashMap<String, serde_json::Value>> {
    let content = std::fs::read_to_string(path)
        .map_err(|e| VyronError::Blockchain(format!("Failed to read config file: {}", e)))?;
    
    let config: HashMap<String, serde_json::Value> = serde_json::from_str(&content)
        .map_err(|e| VyronError::Blockchain(format!("Failed to parse config file: {}", e)))?;
    
    Ok(config)
}

/// Save configuration to file
pub fn save_config_file<P: AsRef<std::path::Path>>(
    path: P,
    config: &HashMap<String, serde_json::Value>
) -> VyronResult<()> {
    let content = serde_json::to_string_pretty(config)
        .map_err(|e| VyronError::Blockchain(format!("Failed to serialize config: {}", e)))?;
    
    std::fs::write(path, content)
        .map_err(|e| VyronError::Blockchain(format!("Failed to write config file: {}", e)))?;
    
    Ok(())
}

/// Create directory if it doesn't exist
pub fn ensure_directory<P: AsRef<std::path::Path>>(path: P) -> VyronResult<()> {
    if !path.as_ref().exists() {
        std::fs::create_dir_all(path.as_ref())
            .map_err(|e| VyronError::Blockchain(format!("Failed to create directory: {}", e)))?;
    }
    Ok(())
}

/// Get system information
pub fn get_system_info() -> SystemInfo {
    SystemInfo {
        os: std::env::consts::OS.to_string(),
        arch: std::env::consts::ARCH.to_string(),
        cpu_count: num_cpus::get(),
        memory_total: get_total_memory(),
        uptime: get_system_uptime(),
    }
}

/// Get total system memory in bytes
fn get_total_memory() -> u64 {
    #[cfg(target_os = "linux")]
    {
        if let Ok(content) = std::fs::read_to_string("/proc/meminfo") {
            for line in content.lines() {
                if line.starts_with("MemTotal:") {
                    if let Some(kb_str) = line.split_whitespace().nth(1) {
                        if let Ok(kb) = kb_str.parse::<u64>() {
                            return kb * 1024;
                        }
                    }
                }
            }
        }
    }
    
    #[cfg(target_os = "windows")]
    {
        // Windows implementation would go here
        // For now, return a default value
        8 * 1024 * 1024 * 1024 // 8GB
    }
    
    #[cfg(target_os = "macos")]
    {
        // macOS implementation would go here
        // For now, return a default value
        8 * 1024 * 1024 * 1024 // 8GB
    }
    
    // Default fallback
    8 * 1024 * 1024 * 1024 // 8GB
}

/// Get system uptime in seconds
fn get_system_uptime() -> u64 {
    #[cfg(target_os = "linux")]
    {
        if let Ok(content) = std::fs::read_to_string("/proc/uptime") {
            if let Some(uptime_str) = content.split_whitespace().next() {
                if let Ok(uptime) = uptime_str.parse::<f64>() {
                    return uptime as u64;
                }
            }
        }
    }
    
    // Default fallback
    0
}

/// System information
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SystemInfo {
    pub os: String,
    pub arch: String,
    pub cpu_count: usize,
    pub memory_total: u64,
    pub uptime: u64,
}

/// Performance metrics
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PerformanceMetrics {
    pub cpu_usage: f64,
    pub memory_usage: f64,
    pub disk_usage: f64,
    pub network_io: NetworkIO,
    pub timestamp: u64,
}

/// Network I/O statistics
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NetworkIO {
    pub bytes_sent: u64,
    pub bytes_received: u64,
    pub packets_sent: u64,
    pub packets_received: u64,
}

/// Get current performance metrics
pub fn get_performance_metrics() -> PerformanceMetrics {
    // This is a simplified implementation
    // In a real application, you would use system-specific APIs
    PerformanceMetrics {
        cpu_usage: 0.0, // Would be calculated from system stats
        memory_usage: 0.0, // Would be calculated from system stats
        disk_usage: 0.0, // Would be calculated from system stats
        network_io: NetworkIO {
            bytes_sent: 0,
            bytes_received: 0,
            packets_sent: 0,
            packets_received: 0,
        },
        timestamp: get_current_timestamp(),
    }
}

/// Retry function with exponential backoff
pub async fn retry_with_backoff<F, Fut, T, E>(
    mut f: F,
    max_retries: usize,
    initial_delay: std::time::Duration,
) -> Result<T, E>
where
    F: FnMut() -> Fut,
    Fut: std::future::Future<Output = Result<T, E>>,
    E: std::fmt::Debug,
{
    let mut delay = initial_delay;
    
    for attempt in 0..=max_retries {
        match f().await {
            Ok(result) => return Ok(result),
            Err(e) => {
                if attempt == max_retries {
                    return Err(e);
                }
                
                log::warn!("Attempt {} failed: {:?}, retrying in {:?}", attempt + 1, e, delay);
                tokio::time::sleep(delay).await;
                delay *= 2;
            }
        }
    }
    
    unreachable!()
}

/// Rate limiter
pub struct RateLimiter {
    max_requests: u32,
    window_duration: std::time::Duration,
    requests: std::collections::VecDeque<std::time::Instant>,
}

impl RateLimiter {
    /// Create a new rate limiter
    pub fn new(max_requests: u32, window_duration: std::time::Duration) -> Self {
        Self {
            max_requests,
            window_duration,
            requests: std::collections::VecDeque::new(),
        }
    }

    /// Check if request is allowed
    pub fn is_allowed(&mut self) -> bool {
        let now = std::time::Instant::now();
        
        // Remove expired requests
        while let Some(request_time) = self.requests.front() {
            if now.duration_since(*request_time) > self.window_duration {
                self.requests.pop_front();
            } else {
                break;
            }
        }
        
        // Check if we can add a new request
        if self.requests.len() < self.max_requests as usize {
            self.requests.push_back(now);
            true
        } else {
            false
        }
    }

    /// Get current request count
    pub fn current_count(&self) -> usize {
        self.requests.len()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_timestamp_functions() {
        let timestamp1 = get_current_timestamp();
        let timestamp2 = get_current_timestamp();
        assert!(timestamp2 >= timestamp1);
        
        let timestamp_ms = get_current_timestamp_ms();
        assert!(timestamp_ms > 0);
    }

    #[test]
    fn test_formatting_functions() {
        assert_eq!(format_bytes(1024), "1.00 KB");
        assert_eq!(format_hashrate(1000.0), "1.00 KH/s");
        assert_eq!(format_duration(65), "1m 5s");
    }

    #[test]
    fn test_address_validation() {
        assert!(validate_address("VYRON123456789").unwrap());
        assert!(!validate_address("INVALID").unwrap());
        assert!(!validate_address("VYRON").unwrap());
    }

    #[test]
    fn test_random_string() {
        let random = generate_random_string(10);
        assert_eq!(random.len(), 10);
        
        let random2 = generate_random_string(10);
        assert_ne!(random, random2);
    }

    #[test]
    fn test_rate_limiter() {
        let mut limiter = RateLimiter::new(2, std::time::Duration::from_secs(1));
        
        assert!(limiter.is_allowed());
        assert!(limiter.is_allowed());
        assert!(!limiter.is_allowed());
        
        assert_eq!(limiter.current_count(), 2);
    }
}
