-- Apply once to an existing Pixello database.
USE pixello;

CREATE TABLE IF NOT EXISTS business_projects (
  id                  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  business_profile_id INT UNSIGNED NOT NULL,
  title               VARCHAR(150) NOT NULL,
  description         TEXT,
  budget              DECIMAL(10,2),
  status              ENUM('planning','active','completed','cancelled') NOT NULL DEFAULT 'planning',
  start_date          DATE,
  due_date            DATE,
  created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_business_projects_owner_created (business_profile_id, created_at),
  CONSTRAINT fk_business_projects_profile
    FOREIGN KEY (business_profile_id) REFERENCES business_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB;
