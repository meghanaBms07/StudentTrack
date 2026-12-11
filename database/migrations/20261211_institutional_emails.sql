USE studenttrack_db;

-- Back up the database before applying. This updates email values only; profile,
-- academic, password, primary-key, and foreign-key data are retained.
-- users.email is already UNIQUE in database/schema.sql.
START TRANSACTION;

CREATE TEMPORARY TABLE email_migration (
  user_id INT UNSIGNED NOT NULL PRIMARY KEY,
  new_email VARCHAR(190) NOT NULL UNIQUE
) ENGINE=InnoDB;

INSERT INTO email_migration (user_id, new_email)
WITH account_data AS (
  SELECT u.user_id, u.role,
         CASE
           WHEN LOWER(d.department_code) IN ('cse', 'cs')
             OR LOWER(d.department_name) IN ('computer science', 'computer science and engineering') THEN 'cs'
           WHEN LOWER(d.department_code) = 'aiml'
             OR LOWER(d.department_name) = 'artificial intelligence and machine learning' THEN 'aiml'
           WHEN LOWER(d.department_code) = 'ece'
             OR LOWER(d.department_name) IN ('electronics and communication', 'electronics and communication engineering') THEN 'ece'
           WHEN LOWER(d.department_code) = 'ise'
             OR LOWER(d.department_name) = 'information science and engineering' THEN 'ise'
           WHEN LOWER(d.department_code) = 'me'
             OR LOWER(d.department_name) = 'mechanical engineering' THEN 'me'
           WHEN LOWER(d.department_code) = 'eee'
             OR LOWER(d.department_name) = 'electrical and electronics engineering' THEN 'eee'
           WHEN LOWER(d.department_code) = 'civil'
             OR LOWER(d.department_name) = 'civil engineering' THEN 'civil'
           ELSE NULL
         END AS email_department,
         NULLIF(
           LOWER(REGEXP_REPLACE(
             SUBSTRING_INDEX(TRIM(REGEXP_REPLACE(u.full_name, '[[:space:]]+', ' ')), ' ', 1),
             '[^a-zA-Z0-9]', ''
           )),
           ''
         ) AS first_name
    FROM users u
    LEFT JOIN students s ON s.user_id = u.user_id
    LEFT JOIN faculty f ON f.user_id = u.user_id
    LEFT JOIN departments d ON d.department_id = COALESCE(s.department_id, f.department_id)
), numbered_accounts AS (
  SELECT user_id, role, email_department, first_name,
         ROW_NUMBER() OVER (
           PARTITION BY first_name, email_department
           ORDER BY user_id
         ) AS duplicate_number
    FROM account_data
   WHERE role IN ('student', 'faculty')
)
SELECT user_id,
       CONCAT(first_name,
              IF(duplicate_number = 1, '', duplicate_number),
              '.', email_department, '@bmsce.ac.in')
  FROM numbered_accounts
UNION ALL
SELECT user_id, 'admin@bmsce.ac.in'
  FROM account_data
 WHERE role = 'admin';

-- Stage addresses to avoid collisions while replacing existing unique values.
UPDATE users
   SET email = CONCAT('migration-', user_id, '@studenttrack.invalid');

UPDATE users u
JOIN email_migration m ON m.user_id = u.user_id
   SET u.email = m.new_email;

DROP TEMPORARY TABLE email_migration;
COMMIT;
