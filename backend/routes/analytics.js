const express = require('express')
const pool = require('../config/db')
const { authenticate, authorize } = require('../middleware/auth')

const router = express.Router()
router.use(authenticate, authorize('admin'))

router.get('/overview', async (req, res) => {
  const [[summary]] = await pool.execute(
    `SELECT (SELECT COUNT(*) FROM students WHERE is_active = 1) AS students,
            (SELECT COUNT(*) FROM faculty WHERE is_active = 1) AS faculty,
            (SELECT COUNT(*) FROM departments) AS departments,
            (SELECT ROUND(AVG((m.internal_marks + m.external_marks) / 1.5), 1)
               FROM marks m JOIN enrollments e ON e.enrollment_id = m.enrollment_id) AS averageMarks,
            (SELECT ROUND(100 * AVG(r.result_status = 'PASS'), 1)
               FROM results r) AS passPercentage,
            (SELECT COUNT(*) FROM results) AS publishedResults`,
  )
  const [departments] = await pool.execute(
    `SELECT d.department_name AS label, ROUND(AVG(r.total_marks / 1.5), 1) AS average,
            COUNT(DISTINCT s.student_id) AS students
       FROM departments d LEFT JOIN students s ON s.department_id = d.department_id AND s.is_active = 1
       LEFT JOIN enrollments e ON e.student_id = s.student_id
       LEFT JOIN results r ON r.enrollment_id = e.enrollment_id
      GROUP BY d.department_id, d.department_name ORDER BY d.department_name`,
  )
  const [subjects] = await pool.execute(
    `SELECT s.subject_name AS label, ROUND(AVG(r.total_marks / 1.5), 1) AS average,
            ROUND(100 * AVG(r.result_status = 'PASS'), 1) AS passPercentage
       FROM subjects s LEFT JOIN enrollments e ON e.subject_id = s.subject_id
       LEFT JOIN results r ON r.enrollment_id = e.enrollment_id
      WHERE s.is_active = 1 GROUP BY s.subject_id, s.subject_name ORDER BY s.subject_name`,
  )
  const [semesters] = await pool.execute(
    `SELECT se.semester_number AS semester, ay.year_name AS academicYear,
            ROUND(AVG(student_semester.sgpa), 2) AS averageSgpa,
            ROUND(AVG(student_semester.pass_percentage), 1) AS passPercentage
       FROM semesters se
       JOIN academic_years ay ON ay.academic_year_id = se.academic_year_id
       LEFT JOIN (
         SELECT e.semester_id, e.student_id,
                SUM(r.grade_point * sub.credits) / NULLIF(SUM(sub.credits), 0) AS sgpa,
                100 * AVG(r.result_status = 'PASS') AS pass_percentage
           FROM enrollments e
           JOIN subjects sub ON sub.subject_id = e.subject_id
           JOIN results r ON r.enrollment_id = e.enrollment_id
          GROUP BY e.semester_id, e.student_id
       ) student_semester ON student_semester.semester_id = se.semester_id
      GROUP BY se.semester_id, se.semester_number, ay.year_name, se.start_date ORDER BY se.start_date`,
  )
  const [topStudents] = await pool.execute(
    `SELECT s.admission_no AS admissionNo, u.full_name AS name, d.department_name AS department,
            ROUND(SUM(r.grade_point * sub.credits) / NULLIF(SUM(sub.credits), 0), 2) AS averageGradePoint
       FROM students s JOIN users u ON u.user_id = s.user_id
       JOIN departments d ON d.department_id = s.department_id
       JOIN enrollments e ON e.student_id = s.student_id
       JOIN subjects sub ON sub.subject_id = e.subject_id
       JOIN results r ON r.enrollment_id = e.enrollment_id
      WHERE s.is_active = 1 GROUP BY s.student_id, s.admission_no, u.full_name, d.department_name
      ORDER BY averageGradePoint DESC, u.full_name LIMIT 5`,
  )
  const [grades] = await pool.execute(
    `SELECT letter_grade AS label, COUNT(*) AS count FROM results GROUP BY letter_grade
      ORDER BY FIELD(letter_grade, 'O', 'A+', 'A', 'B+', 'B', 'C', 'F')`,
  )
  const [comparison] = await pool.execute(
    `SELECT ROUND(AVG(m.internal_marks * 2), 1) AS internal,
            ROUND(AVG(m.external_marks), 1) AS \`external\`
       FROM marks m`,
  )
  res.json({ summary, departments, subjects, semesters, topStudents, grades, comparison: comparison[0] })
})

module.exports = router
