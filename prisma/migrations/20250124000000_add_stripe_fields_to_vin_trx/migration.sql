-- Add Stripe integration fields to vin_trx table
ALTER TABLE `vin_trx` ADD COLUMN `session_id` VARCHAR(255) NULL;
ALTER TABLE `vin_trx` ADD COLUMN `payment_intent_id` VARCHAR(255) NULL;
ALTER TABLE `vin_trx` ADD COLUMN `currency` VARCHAR(10) NULL;
ALTER TABLE `vin_trx` ADD COLUMN `payment_status` VARCHAR(50) NULL;
ALTER TABLE `vin_trx` ADD COLUMN `payment_verified` BOOLEAN NULL DEFAULT false;

-- Add created_at and updated_at with default values for existing rows
ALTER TABLE `vin_trx` ADD COLUMN `created_at` DATETIME(3) NULL;
ALTER TABLE `vin_trx` ADD COLUMN `updated_at` DATETIME(3) NULL;

-- Update existing rows to have timestamps based on their date field or current time
UPDATE `vin_trx` SET `created_at` = COALESCE(`date`, CURRENT_TIMESTAMP(3)) WHERE `created_at` IS NULL;
UPDATE `vin_trx` SET `updated_at` = COALESCE(`date`, CURRENT_TIMESTAMP(3)) WHERE `updated_at` IS NULL;

-- Now make the columns NOT NULL with defaults
ALTER TABLE `vin_trx` MODIFY COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);
ALTER TABLE `vin_trx` MODIFY COLUMN `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3);

-- Add unique constraint on session_id
ALTER TABLE `vin_trx` ADD UNIQUE INDEX `vin_trx_session_id_key`(`session_id`);

-- Add indexes for new fields
CREATE INDEX `vin_trx_payment_status_idx` ON `vin_trx`(`payment_status`);
CREATE INDEX `vin_trx_session_id_idx` ON `vin_trx`(`session_id`);
CREATE INDEX `vin_trx_payment_intent_id_idx` ON `vin_trx`(`payment_intent_id`);
CREATE INDEX `vin_trx_created_at_idx` ON `vin_trx`(`created_at`);
CREATE INDEX `vin_trx_session_id_payment_status_idx` ON `vin_trx`(`session_id`, `payment_status`);
