-- Vin Clearance Pricing Data SQL Script
-- This script inserts the actual pricing plan data from the pricing page
-- into the report_types table

USE vin_clearance_db;

-- Clean up legacy report types that are not from the pricing page
DELETE FROM report_types
WHERE code NOT IN ('basic_us', 'premium_us', 'basic_ca', 'premium_ca');

-- Insert pricing plans based on actual pricing page data
INSERT INTO report_types (
    name,
    code,
    description,
    price,
    currency,
    country,
    features,
    isActive,
    createdAt,
    updatedAt
) VALUES
-- US Basic Plan
(
    'Basic',
    'basic_us',
    'Essential vehicle history information',
    39.80,
    'USD',
    'US',
    JSON_ARRAY(
        'Title Information',
        'Accident History',
        'Odometer Readings',
        'Previous Owners',
        'Service Records'
    ),
    1,
    NOW(),
    NOW()
),

-- US Premium Plan (Most Popular)
(
    'Premium',
    'premium_us',
    'Complete vehicle history with additional insights',
    49.30,
    'USD',
    'US',
    JSON_ARRAY(
        'Title Information',
        'Accident History',
        'Odometer Readings',
        'Previous Owners',
        'Service Records',
        'Auction Photos',
        'Market Value Analysis',
        'Vehicle Specifications',
        '24/7 Customer Support'
    ),
    1,
    NOW(),
    NOW()
),

-- Canada Basic Plan
(
    'Basic',
    'basic_ca',
    'Essential vehicle history information',
    39.80,
    'CAD',
    'CA',
    JSON_ARRAY(
        'Title Information',
        'Accident History',
        'Odometer Readings',
        'Previous Owners',
        'Service Records'
    ),
    1,
    NOW(),
    NOW()
),

-- Canada Premium Plan (Most Popular)
(
    'Premium',
    'premium_ca',
    'Complete vehicle history with additional insights',
    49.30,
    'CAD',
    'CA',
    JSON_ARRAY(
        'Title Information',
        'Accident History',
        'Odometer Readings',
        'Previous Owners',
        'Service Records',
        'Auction Photos',
        'Market Value Analysis',
        'Vehicle Specifications',
        '24/7 Customer Support'
    ),
    1,
    NOW(),
    NOW()
)

-- Handle duplicate key conflicts (update if exists)
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    description = VALUES(description),
    price = VALUES(price),
    currency = VALUES(currency),
    country = VALUES(country),
    features = VALUES(features),
    isActive = VALUES(isActive),
    updatedAt = NOW();

-- Verify the data was inserted correctly
SELECT
    id,
    name,
    code,
    description,
    price,
    currency,
    country,
    JSON_LENGTH(features) as feature_count,
    isActive,
    createdAt
FROM report_types
ORDER BY country, price;

-- Show the features for each plan
SELECT
    name,
    code,
    country,
    price,
    currency,
    JSON_PRETTY(features) as features_formatted
FROM report_types
ORDER BY country, price;

-- Summary statistics
SELECT
    country,
    COUNT(*) as plan_count,
    MIN(price) as min_price,
    MAX(price) as max_price,
    AVG(price) as avg_price
FROM report_types
GROUP BY country
ORDER BY country;
