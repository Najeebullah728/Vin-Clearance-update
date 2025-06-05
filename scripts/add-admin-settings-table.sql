-- Add admin_settings table for storing admin configuration
-- This script creates the admin_settings table and inserts default values

USE u444697572_vin_clearance;

-- Create admin_settings table
CREATE TABLE IF NOT EXISTS admin_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    `key` VARCHAR(191) NOT NULL UNIQUE,
    `value` TEXT NOT NULL,
    description TEXT NULL,
    category VARCHAR(191) NOT NULL DEFAULT 'general',
    createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    
    INDEX idx_key (`key`),
    INDEX idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default payment gateway settings
INSERT INTO admin_settings (`key`, `value`, description, category) VALUES
('payment.authorizenet.enabled', 'true', 'Enable or disable Authorize.Net payment gateway', 'payment'),
('payment.stripe.enabled', 'true', 'Enable or disable Stripe payment gateway', 'payment')
ON DUPLICATE KEY UPDATE 
    description = VALUES(description),
    category = VALUES(category),
    updatedAt = CURRENT_TIMESTAMP(3);

-- Verify the table was created and data inserted
SELECT * FROM admin_settings WHERE category = 'payment';
