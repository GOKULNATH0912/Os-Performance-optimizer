CREATE DATABASE IF NOT EXISTS os_monitor;

USE os_monitor;

CREATE TABLE IF NOT EXISTS system_metrics (
id INT AUTO_INCREMENT PRIMARY KEY,
device_id VARCHAR(50),
cpu_usage FLOAT,
memory_usage FLOAT,
process_count INT,
timestamp DATETIME
);