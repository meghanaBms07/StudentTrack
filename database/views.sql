USE studenttrack_db;

CREATE OR REPLACE VIEW Student_Result_View AS
SELECT s.student_id, s.admission_no, s.is_active AS is_student_active,
       u.full_name AS student_name, d.department_name AS department,
       e.enrollment_id, e.subject_id, sub.subject_code, sub.subject_name, sub.credits,
       e.semester_id, sem.semester_number, sem.start_date AS semester_start_date,
       ay.year_name AS academic_year,
       m.internal_marks, m.external_marks, r.total_marks,
       r.letter_grade, r.grade_point, r.result_status
  FROM enrollments e
  JOIN students s ON s.student_id = e.student_id
  JOIN users u ON u.user_id = s.user_id
  JOIN departments d ON d.department_id = s.department_id
  JOIN subjects sub ON sub.subject_id = e.subject_id
  JOIN semesters sem ON sem.semester_id = e.semester_id
  JOIN academic_years ay ON ay.academic_year_id = sem.academic_year_id
  LEFT JOIN marks m ON m.enrollment_id = e.enrollment_id
  LEFT JOIN results r ON r.enrollment_id = e.enrollment_id;

CREATE OR REPLACE VIEW Subject_Performance_View AS
SELECT sub.subject_id, sub.subject_code, sub.subject_name, d.department_name,
       COUNT(r.result_id) AS evaluated_students,
       ROUND(AVG(r.total_marks / 1.5), 2) AS average_percentage,
       MIN(r.total_marks / 1.5) AS lowest_percentage,
       MAX(r.total_marks / 1.5) AS highest_percentage,
       ROUND(100 * AVG(r.result_status = 'PASS'), 2) AS pass_percentage
  FROM subjects sub
  JOIN departments d ON d.department_id = sub.department_id
  LEFT JOIN enrollments e ON e.subject_id = sub.subject_id
  LEFT JOIN results r ON r.enrollment_id = e.enrollment_id
 GROUP BY sub.subject_id, sub.subject_code, sub.subject_name, d.department_name;

CREATE OR REPLACE VIEW Department_Performance_View AS
SELECT d.department_id, d.department_name,
       COUNT(DISTINCT s.student_id) AS student_count,
       COUNT(r.result_id) AS evaluated_enrollments,
       ROUND(AVG(r.total_marks / 1.5), 2) AS average_percentage,
       ROUND(100 * AVG(r.result_status = 'PASS'), 2) AS pass_percentage
  FROM departments d
  LEFT JOIN students s ON s.department_id = d.department_id AND s.is_active = 1
  LEFT JOIN enrollments e ON e.student_id = s.student_id
  LEFT JOIN results r ON r.enrollment_id = e.enrollment_id
 GROUP BY d.department_id, d.department_name;

CREATE OR REPLACE VIEW Semester_Analytics_View AS
SELECT sem.semester_id, sem.semester_number, ay.year_name AS academic_year,
       COUNT(r.result_id) AS evaluated_enrollments,
       ROUND(AVG(r.total_marks / 1.5), 2) AS average_percentage,
       ROUND(AVG(r.grade_point), 2) AS average_grade_point,
       ROUND(100 * AVG(r.result_status = 'PASS'), 2) AS pass_percentage
  FROM semesters sem
  JOIN academic_years ay ON ay.academic_year_id = sem.academic_year_id
  LEFT JOIN enrollments e ON e.semester_id = sem.semester_id
  LEFT JOIN results r ON r.enrollment_id = e.enrollment_id
 GROUP BY sem.semester_id, sem.semester_number, ay.year_name;
