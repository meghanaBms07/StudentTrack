const express = require('express')
const { z } = require('zod')
const pool = require('../config/db')
const { authenticate, authorize } = require('../middleware/auth')
const { gradeFromMarks } = require('../utils/results')

const router = express.Router()
router.use(authenticate)

router.get('/mine', authorize('student'), async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT semester_id AS semesterId, subject_code AS subjectCode, subject_name AS subject, credits, semester_number AS semester,
            academic_year AS academicYear, internal_marks AS internal, external_marks AS \`external\`,
            letter_grade AS grade, grade_point AS gradePoint, result_status AS status
       FROM Student_Result_View WHERE student_id = ? ORDER BY semester_start_date, subject_code`,
    [req.user.profileId],
  )
  const [summary] = await pool.execute(
    `WITH per_semester AS (
       SELECT semester_id AS semesterId, semester_number AS semester, semester_start_date,
              academic_year AS academicYear,
              SUM(grade_point * credits) AS weighted_points, SUM(credits) AS total_credits
         FROM Student_Result_View
        WHERE student_id = ? AND result_status IS NOT NULL
        GROUP BY semester_id, semester_number, semester_start_date, academic_year
     )
     SELECT semesterId, semester, academicYear,
            ROUND(weighted_points / NULLIF(total_credits, 0), 2) AS sgpa,
            ROUND(SUM(weighted_points) OVER (ORDER BY semester_start_date ROWS UNBOUNDED PRECEDING)
                  / NULLIF(SUM(total_credits) OVER (ORDER BY semester_start_date ROWS UNBOUNDED PRECEDING), 0), 2) AS cgpa
       FROM per_semester ORDER BY semester_start_date`,
    [req.user.profileId],
  )
  const [activeSemesters] = await pool.execute(
    `SELECT sem.semester_id AS semesterId, sem.semester_number AS semester, ay.year_name AS academicYear
       FROM semesters sem JOIN academic_years ay ON ay.academic_year_id = sem.academic_year_id
      WHERE sem.is_active = 1 AND ay.is_current = 1
        AND CURRENT_DATE BETWEEN sem.start_date AND sem.end_date
      ORDER BY sem.start_date`,
  )
  const currentSemester = activeSemesters.length === 1 ? activeSemesters[0] : null
  res.json({ results: rows, semesters: summary, currentSemester })
})

router.get('/students', authorize('admin', 'faculty'), async (req, res) => {
  const params = []
  const facultyFilter = req.user.role === 'faculty'
    ? 'AND EXISTS (SELECT 1 FROM faculty_subject_assignment fsa WHERE fsa.faculty_id = ? AND fsa.subject_id = v.subject_id AND fsa.semester_id = v.semester_id)'
    : ''
  if (req.user.role === 'faculty') params.push(req.user.profileId)
  const [rows] = await pool.execute(
    `SELECT v.enrollment_id AS enrollmentId, v.student_id AS studentId, v.admission_no AS admissionNo,
            v.student_name AS student, v.department, v.subject_id AS subjectId, v.subject_code AS subjectCode,
            v.subject_name AS subject, v.credits, v.semester_id AS semesterId,
            v.semester_number AS semester, v.semester_start_date AS semesterStartDate,
            v.academic_year AS academicYear,
            v.internal_marks AS internal, v.external_marks AS \`external\`,
            v.letter_grade AS grade, v.result_status AS status
       FROM Student_Result_View v
      WHERE v.is_student_active = 1 ${facultyFilter}
      ORDER BY v.semester_start_date DESC, v.student_name, v.subject_name`,
    params,
  )
  res.json(rows)
})

router.put('/marks/:enrollmentId', authorize('admin', 'faculty'), async (req, res) => {
  const parsed = z.object({
    internal: z.coerce.number().min(0).max(50),
    external: z.coerce.number().min(0).max(100),
  }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Internal marks must be 0–50 and external marks 0–100.' })

  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const [enrollments] = await connection.execute(
      `SELECT e.enrollment_id, s.credits, fsa.assignment_id
         FROM enrollments e JOIN subjects s ON s.subject_id = e.subject_id
         LEFT JOIN faculty_subject_assignment fsa ON fsa.subject_id = e.subject_id
              AND fsa.semester_id = e.semester_id AND fsa.faculty_id = ?
        WHERE e.enrollment_id = ? FOR UPDATE`,
      [req.user.role === 'faculty' ? req.user.profileId : 0, req.params.enrollmentId],
    )
    const enrollment = enrollments[0]
    if (!enrollment) {
      await connection.rollback()
      return res.status(404).json({ message: 'Enrollment not found.' })
    }
    if (req.user.role === 'faculty' && !enrollment.assignment_id) {
      await connection.rollback()
      return res.status(403).json({ message: 'This class is not assigned to you.' })
    }
    const [existing] = await connection.execute(
      'SELECT internal_marks, external_marks FROM marks WHERE enrollment_id = ?',
      [req.params.enrollmentId],
    )
    const status = gradeFromMarks(parsed.data.internal, parsed.data.external)
    await connection.execute(
      `INSERT INTO marks (enrollment_id, internal_marks, external_marks, entered_by)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE internal_marks = VALUES(internal_marks),
                               external_marks = VALUES(external_marks), entered_by = VALUES(entered_by)`,
      [req.params.enrollmentId, parsed.data.internal, parsed.data.external, req.user.sub],
    )
    await connection.execute(
      `INSERT INTO results (enrollment_id, total_marks, letter_grade, grade_point, result_status, published_at)
       VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
       ON DUPLICATE KEY UPDATE total_marks = VALUES(total_marks), letter_grade = VALUES(letter_grade),
                               grade_point = VALUES(grade_point), result_status = VALUES(result_status),
                               published_at = CURRENT_TIMESTAMP`,
      [req.params.enrollmentId, parsed.data.internal + parsed.data.external, status.grade, status.gradePoint, status.status],
    )
    await connection.commit()
    res.json({ message: 'Marks saved and result recalculated.', previous: existing[0] || null, result: status })
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
})

module.exports = router
