USE studenttrack_db;

INSERT INTO departments (department_code, department_name) VALUES
  ('CSE', 'Computer Science'),
  ('ECE', 'Electronics and Communication'),
  ('ME', 'Mechanical Engineering');

INSERT INTO academic_years (year_name, start_date, end_date, is_current) VALUES
  ('2025-26', '2025-06-01', '2026-05-31', FALSE),
  ('2026-27', '2026-06-01', '2027-05-31', TRUE);

-- Demo password for every account below: StudentTrack123!
INSERT INTO users (full_name, email, password_hash, role) VALUES
  ('System Administrator', 'admin@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'admin'),
  ('Aarav Sharma', 'aarav.cs@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'faculty'),
  ('Mira Patel', 'mira.ece@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'faculty'),
  ('Dev Nair', 'dev.me@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'faculty'),
  ('Ananya Rao', 'ananya.cs@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Vihaan Iyer', 'vihaan.cs@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Isha Menon', 'isha.cs@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Kabir Shah', 'kabir.cs@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Zara Khan', 'zara.cs@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Arjun Das', 'arjun.cs@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Riya Bose', 'riya.cs@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Neil Thomas', 'neil.cs@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Diya Kulkarni', 'diya.ece@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Rohan Gupta', 'rohan.ece@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Myra Reddy', 'myra.ece@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Advik Pillai', 'advik.ece@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Sana Ali', 'sana.ece@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Ibrahim Joseph', 'ibrahim.ece@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Tara Sinha', 'tara.me@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Reyansh Verma', 'reyansh.me@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Aditi Roy', 'aditi.me@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Kian Dutta', 'kian.me@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Meera Bhat', 'meera.me@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student'),
  ('Atharv Sen', 'atharv.me@bmsce.ac.in', '$2b$10$ElAwxIFbpRZXWeK7U9IX6.gdQvINw5NXML4SgVR.KbSXvl1ukuPR.', 'student');

INSERT INTO admins (user_id)
SELECT user_id FROM users WHERE email = 'admin@bmsce.ac.in';

INSERT INTO faculty (user_id, employee_no, department_id)
SELECT user_id, 'FAC-CSE-01', 1 FROM users WHERE email = 'aarav.cs@bmsce.ac.in'
UNION ALL
SELECT user_id, 'FAC-ECE-01', 2 FROM users WHERE email = 'mira.ece@bmsce.ac.in'
UNION ALL
SELECT user_id, 'FAC-ME-01', 3 FROM users WHERE email = 'dev.me@bmsce.ac.in';

INSERT INTO students (user_id, admission_no, department_id, academic_year_id, admission_date)
SELECT u.user_id,
       CONCAT('STU-', LPAD(u.student_number, 3, '0')),
       CASE
         WHEN u.student_number <= 8 THEN 1
         WHEN u.student_number <= 14 THEN 2
         ELSE 3
       END,
       1, '2025-06-15'
  FROM (
    SELECT user_id, ROW_NUMBER() OVER (ORDER BY user_id) AS student_number
      FROM users WHERE role = 'student'
  ) u;

INSERT INTO subjects (subject_code, subject_name, department_id, credits) VALUES
  ('CSE101', 'Programming Fundamentals', 1, 4),
  ('CSE102', 'Database Systems', 1, 4),
  ('ECE101', 'Digital Electronics', 2, 4),
  ('ECE102', 'Signals and Systems', 2, 3),
  ('ME101', 'Engineering Mechanics', 3, 4),
  ('ME102', 'Thermodynamics', 3, 3);

INSERT INTO semesters (academic_year_id, semester_number, semester_name, start_date, end_date) VALUES
  (1, 1, 'Semester 1', '2025-06-01', '2025-11-30'),
  (1, 2, 'Semester 2', '2025-12-01', '2026-05-31'),
  (2, 3, 'Semester 3', '2026-06-01', '2026-11-30'),
  (2, 4, 'Semester 4', '2026-12-01', '2027-05-31');

INSERT INTO faculty_subject_assignment (faculty_id, subject_id, semester_id)
SELECT f.faculty_id, sub.subject_id, sem.semester_id
  FROM faculty f
  JOIN subjects sub ON sub.department_id = f.department_id
 CROSS JOIN semesters sem;

INSERT INTO enrollments (student_id, subject_id, semester_id)
SELECT st.student_id, sub.subject_id, sem.semester_id
  FROM students st
  JOIN subjects sub ON sub.department_id = st.department_id
 CROSS JOIN semesters sem;

INSERT INTO marks (enrollment_id, internal_marks, external_marks, entered_by)
SELECT e.enrollment_id,
       35 + MOD(st.student_id * 7 + sub.subject_id * 11 + sem.semester_id * 5, 16),
       35 + MOD(st.student_id * 13 + sub.subject_id * 17 + sem.semester_id * 9, 66),
       f.user_id
  FROM enrollments e
  JOIN students st ON st.student_id = e.student_id
  JOIN subjects sub ON sub.subject_id = e.subject_id
  JOIN semesters sem ON sem.semester_id = e.semester_id
  JOIN faculty f ON f.department_id = sub.department_id;

INSERT INTO results (enrollment_id, total_marks, letter_grade, grade_point, result_status)
SELECT enrollment_id, internal_marks + external_marks,
       CASE
         WHEN (internal_marks + external_marks) / 1.5 >= 90 THEN 'O'
         WHEN (internal_marks + external_marks) / 1.5 >= 80 THEN 'A+'
         WHEN (internal_marks + external_marks) / 1.5 >= 70 THEN 'A'
         WHEN (internal_marks + external_marks) / 1.5 >= 60 THEN 'B+'
         WHEN (internal_marks + external_marks) / 1.5 >= 50 THEN 'B'
         WHEN (internal_marks + external_marks) / 1.5 >= 40 THEN 'C'
         ELSE 'F'
       END,
       CASE
         WHEN (internal_marks + external_marks) / 1.5 >= 90 THEN 10
         WHEN (internal_marks + external_marks) / 1.5 >= 80 THEN 9
         WHEN (internal_marks + external_marks) / 1.5 >= 70 THEN 8
         WHEN (internal_marks + external_marks) / 1.5 >= 60 THEN 7
         WHEN (internal_marks + external_marks) / 1.5 >= 50 THEN 6
         WHEN (internal_marks + external_marks) / 1.5 >= 40 THEN 5
         ELSE 0
       END,
       IF((internal_marks + external_marks) / 1.5 >= 40, 'PASS', 'FAIL')
  FROM marks;
