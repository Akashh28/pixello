-- Apply once to an existing Pixello database before deploying the three-role version.
-- Legacy Business accounts are deactivated and relabelled as inactive Customer records
-- so the users table can safely move to the supported role enum. Their old profile
-- rows are retained for archival purposes; they are no longer used by the application.
UPDATE users
SET is_active = 0, role = 'customer'
WHERE role = 'business';

ALTER TABLE users
  MODIFY COLUMN role ENUM('customer', 'professional', 'admin') NOT NULL;

-- business_profiles is intentionally retained in existing databases as archived data.
-- Fresh databases created from the updated schema will not create this table.
