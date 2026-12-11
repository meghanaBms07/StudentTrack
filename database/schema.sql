CREATE DATABASE IF NOT EXISTS studenttrack_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE studenttrack_db;

CREATE TABLE IF NOT EXISTS departments (
  department_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  department_code VARCHAR(10) NOT NULL UNIQUE,
  department_name VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS academic_years (
  academic_year_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  year_name VARCHAR(20) NOT NULL UNIQUE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT chk_academic_year_dates CHECK (end_date > start_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
  user_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'faculty', 'student') NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_users_role_active (role, is_active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS admins (
  admin_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL UNIQUE,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS faculty (
  faculty_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL UNIQUE,
  employee_no VARCHAR(30) NOT NULL UNIQUE,
  department_id INT UNSIGNED NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(department_id),
  INDEX idx_faculty_department (department_id, is_active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS students (
  student_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL UNIQUE,
  admission_no VARCHAR(30) NOT NULL UNIQUE,
  department_id INT UNSIGNED NOT NULL,
  academic_year_id INT UNSIGNED NULL,
  admission_date DATE NOT NULL DEFAULT (CURRENT_DATE),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(department_id),
  FOREIGN KEY (academic_year_id) REFERENCES academic_years(academic_year_id),
  INDEX idx_students_department_active (department_id, is_active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS semesters (
  semester_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  academic_year_id INT UNSIGNED NOT NULL,
  semester_number TINYINT UNSIGNED NOT NULL,
  semester_name VARCHAR(40) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE KEY uq_semester_year_number (academic_year_id, semester_number),
  CONSTRAINT chk_semester_number CHECK (semester_number BETWEEN 1 AND 12),
  CONSTRAINT chk_semester_dates CHECK (end_date > start_date),
  FOREIGN KEY (academic_year_id) REFERENCES academic_years(academic_year_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS subjects (
  subject_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  subject_code VARCHAR(20) NOT NULL UNIQUE,
  subject_name VARCHAR(120) NOT NULL,
  department_id INT UNSIGNED NOT NULL,
  credits TINYINT UNSIGNED NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE KEY uq_subject_name_department (subject_name, department_id),
  CONSTRAINT chk_subject_credits CHECK (credits BETWEEN 1 AND 10),
  FOREIGN KEY (department_id) REFERENCES departments(department_id),
  INDEX idx_subject_department (department_id, is_active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS faculty_subject_assignment (
  assignment_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  faculty_id INT UNSIGNED NOT NULL,
  subject_id INT UNSIGNED NOT NULL,
  semester_id INT UNSIGNED NOT NULL,
  assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_faculty_subject_semester (faculty_id, subject_id, semester_id),
  FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id),
  FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
  FOREIGN KEY (semester_id) REFERENCES semesters(semester_id),
  INDEX idx_assignment_subject_semester (subject_id, semester_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS enrollments (
  enrollment_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id INT UNSIGNED NOT NULL,
  subject_id INT UNSIGNED NOT NULL,
  semester_id INT UNSIGNED NOT NULL,
  enrolled_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student_subject_semester (student_id, subject_id, semester_id),
  FOREIGN KEY (student_id) REFERENCES students(student_id),
  FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
  FOREIGN KEY (semester_id) REFERENCES semesters(semester_id),
  INDEX idx_enrollments_semester_subject (semester_id, subject_id),
  INDEX idx_enrollments_student_semester (student_id, semester_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS marks (
  mark_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  enrollment_id INT UNSIGNED NOT NULL UNIQUE,
  internal_marks DECIMAL(5,2) NULL,
  external_marks DECIMAL(5,2) NULL,
  entered_by INT UNSIGNED NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_internal_marks CHECK (internal_marks IS NULL OR internal_marks BETWEEN 0 AND 50),
  CONSTRAINT chk_external_marks CHECK (external_marks IS NULL OR external_marks BETWEEN 0 AND 100),
  FOREIGN KEY (enrollment_id) REFERENCES enrollments(enrollment_id) ON DELETE CASCADE,
  FOREIGN KEY (entered_by) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS results (
  result_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  enrollment_id INT UNSIGNED NOT NULL UNIQUE,
  total_marks DECIMAL(6,2) NOT NULL,
  letter_grade VARCHAR(2) NOT NULL,
  grade_point DECIMAL(3,1) NOT NULL,
  result_status ENUM('PASS', 'FAIL') NOT NULL,
  published_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_total_marks CHECK (total_marks BETWEEN 0 AND 150),
  CONSTRAINT chk_grade_point CHECK (grade_point BETWEEN 0 AND 10),
  FOREIGN KEY (enrollment_id) REFERENCES enrollments(enrollment_id) ON DELETE CASCADE,
  INDEX idx_results_status_grade (result_status, letter_grade)
) ENGINE=InnoDB;
