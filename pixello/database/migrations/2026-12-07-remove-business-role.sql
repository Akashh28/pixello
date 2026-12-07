-- Apply once to an existing Pixello database before deploying the three-role version.
-- Legacy business accounts are deactivated rather than deleted so historical records remain intact.
UPDATE users SET is_active = 0 WHERE role = 'business';

ALTER TABLE users
  MODIFY COLUMN role ENUM('customer', 'professional', 'admin') NOT NULL;

DROP TABLE IF EXISTS business_profiles;
