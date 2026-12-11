USE studenttrack_db;

-- Average, minimum, maximum, and pass percentage by subject (GROUP BY / aggregates / HAVING).
SELECT subject_code, subject_name, evaluated_students, average_percentage,
       lowest_percentage, highest_percentage, pass_percentage
  FROM Subject_Performance_View
 WHERE evaluated_students > 0
 ORDER BY average_percentage DESC;

-- Students and their subjects, semester, marks, and grade (multiple INNER/LEFT JOINs).
SELECT student_name, admission_no, subject_name, semester_number,
       internal_marks, external_marks, letter_grade
  FROM Student_Result_View
 WHERE result_status IS NOT NULL
 ORDER BY student_name, semester_number, subject_name;

-- Scores above the subject's class average (correlated subquery).
SELECT v.student_name, v.subject_name, v.total_marks / 1.5 AS percentage
  FROM Student_Result_View v
 WHERE v.total_marks / 1.5 > (
   SELECT AVG(class_result.total_marks / 1.5)
     FROM Student_Result_View class_result
    WHERE class_result.subject_id = v.subject_id
      AND class_result.semester_id = v.semester_id
 );

-- Highest-scoring student in each semester (nested query).
SELECT semester_number, student_name, percentage
  FROM (
    SELECT semester_number, student_name,
           AVG(total_marks / 1.5) AS percentage,
           DENSE_RANK() OVER (PARTITION BY semester_id ORDER BY AVG(total_marks) DESC) AS position_in_semester
      FROM Student_Result_View
     WHERE total_marks IS NOT NULL
     GROUP BY semester_id, semester_number, student_id, student_name
  ) ranked
 WHERE position_in_semester = 1
 ORDER BY semester_number;

-- Department performance (LEFT JOIN keeps departments with no marks).
SELECT department_name, student_count, evaluated_enrollments, average_percentage, pass_percentage
  FROM Department_Performance_View
 ORDER BY average_percentage DESC;

-- Find students above a selected SGPA (subquery and HAVING).
SELECT student_name, semester_number,
       SUM(grade_point * credits) / SUM(credits) AS sgpa
  FROM Student_Result_View
 WHERE result_status IS NOT NULL
 GROUP BY student_id, student_name, semester_id, semester_number
HAVING sgpa > 7.0
 ORDER BY sgpa DESC;

-- Semester performance statistics (AVG, COUNT, MIN, MAX).
SELECT sem.semester_number, COUNT(r.result_id) AS graded_subjects,
       AVG(r.total_marks) AS average_raw_marks, MIN(r.total_marks) AS minimum_raw_marks,
       MAX(r.total_marks) AS maximum_raw_marks
  FROM semesters sem
  LEFT JOIN enrollments e ON e.semester_id = sem.semester_id
  LEFT JOIN results r ON r.enrollment_id = e.enrollment_id
 GROUP BY sem.semester_id, sem.semester_number
 ORDER BY sem.semester_number;

-- Identify the subjects with the lowest average performance.
SELECT subject_name, average_percentage
  FROM Subject_Performance_View
 WHERE evaluated_students > 0
 ORDER BY average_percentage
 LIMIT 5;

-- RIGHT JOIN example: retain every department, including departments with no faculty.
SELECT d.department_name, f.employee_no
  FROM faculty f
 RIGHT JOIN departments d ON d.department_id = f.department_id
 ORDER BY d.department_name;

-- COUNT and SUM over successful results.
SELECT result_status, COUNT(*) AS result_count, SUM(total_marks) AS total_raw_marks
  FROM results
 GROUP BY result_status;
