
-- =========================================
-- SMART ACCESS CONTROL SYSTEM
-- Database Setup
-- =========================================

CREATE DATABASE IF NOT EXISTS smart_access_control;

USE smart_access_control;

-- =========================================
-- RFID CARDS TABLE
-- =========================================

CREATE TABLE IF NOT EXISTS rfid_cards (
    id INT AUTO_INCREMENT PRIMARY KEY,
    card_uid VARCHAR(50) NOT NULL UNIQUE,
    owner_name VARCHAR(100) NOT NULL,
    is_authorized BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- ACCESS LOGS TABLE
-- =========================================

CREATE TABLE IF NOT EXISTS access_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    card_uid VARCHAR(50) NOT NULL,
    access_status ENUM('GRANTED', 'DENIED') NOT NULL,
    access_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- SAMPLE RFID CARDS
-- =========================================

INSERT IGNORE INTO rfid_cards
(card_uid, owner_name, is_authorized)
VALUES
('RFID_001', 'User 1', TRUE),
('RFID_002', 'User 2', TRUE),
('RFID_003', 'User 3', TRUE),
('RFID_004', 'User 4', FALSE);

-- =========================================
-- END OF DATABASE SETUP
-- =========================================
