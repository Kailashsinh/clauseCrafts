-- Add product type and category support to domains
ALTER TABLE domains
ADD COLUMN IF NOT EXISTS product_type TEXT,
ADD COLUMN IF NOT EXISTS category TEXT,
ADD COLUMN IF NOT EXISTS compliance_score INTEGER,
ADD COLUMN IF NOT EXISTS risk_level TEXT,
ADD COLUMN IF NOT EXISTS last_scan_date TIMESTAMP WITH TIME ZONE;

-- Add project_name for display (URL or App Name)
ALTER TABLE domains
ADD COLUMN IF NOT EXISTS project_name TEXT;

-- policies table already has answers_json

-- Add compliance/reporting to scans
ALTER TABLE scans
ADD COLUMN IF NOT EXISTS compliance_score INTEGER,
ADD COLUMN IF NOT EXISTS risk_level TEXT;
