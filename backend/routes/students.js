const express = require('express')
const bcrypt = require('bcryptjs')
const { z } = require('zod')
const pool = require('../config/db')
const { authenticate, authorize } = require('../middleware/auth')
const { emailInputErrorCodes, generateUniqueEmail, normalizeFullName } = require('../utils/emails')

const router = express.Router()
const studentSchema = z.object({
  fullName: z.string().transform(normalizeFullName).pipe(z.string().min(2).max(120)),
  admissionNo: z.string().trim().min(2).max(30),
  departmentId: z.coerce.number().int().positive(),
  password: z.string().min(8).max(100).optional(),
  academicYearId: z.coerce.number().int().positive().optional(),
}).strict()

router.use(authenticate)

router.get('/', async (req, res) => {
  const params = []
  let scope = 'WHERE s.is_active = 1'
  if (req.user.role === 'faculty') {
    scope += ` AND EXISTS (
      SELECT 1 FROM enrollments e
      JOIN faculty_subject_assignment fsa ON fsa.subject_id = e.subject_id AND fsa.semester_id = e.semester_id
      WHERE e.student_id = s.student_id AND fsa.faculty_id = ?
    )`
    params.push(req.user.profileId)
  } else if (req.user.role === 'student') {
    scope += ' AND s.student_id = ?'
    params.push(req.user.profileId)
  } else if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You do not have permission to view students.' })
  }
  const [rows] = await pool.execute(
    `SELECT s.student_id AS id, s.admission_no AS admissionNo, u.full_name AS name,
            u.email, s.department_id AS departmentId, d.department_name AS department,
            s.admission_date AS admissionDate, s.is_active AS active
       FROM students s JOIN users u ON u.user_id = s.user_id
       JOIN departments d ON d.department_id = s.department_id
       ${scope}
      ORDER BY u.full_name`,
    params,
  )
  res.json(rows)
})

router.post('/', authorize('admin'), async (req, res) => {
  const parsed = studentSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message })
  const data = parsed.data
  const connection = await pool.getConnection()
  let releaseEmailLock
  try {
    await connection.beginTransaction()
    const generated = await generateUniqueEmail(connection, data.fullName, data.departmentId)
    releaseEmailLock = generated.release
    const [userResult] = await connection.execute(
      'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [data.fullName, generated.email, await bcrypt.hash(data.password || 'Welcome123!', 12), 'student'],
    )
    const [studentResult] = await connection.execute(
      'INSERT INTO students (user_id, admission_no, department_id, academic_year_id) VALUES (?, ?, ?, ?)',
      [userResult.insertId, data.admissionNo, data.departmentId, data.academicYearId || null],
    )
    await connection.commit()
    res.status(201).json({ id: studentResult.insertId, name: data.fullName, email: generated.email })
  } catch (error) {
    await connection.rollback()
    if (emailInputErrorCodes.has(error.code)) return res.status(400).json({ message: error.message })
    if (error.code === 'EMAIL_GENERATION_BUSY') return res.status(503).json({ message: error.message })
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Email or admission number already exists.' })
    if (error.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ message: 'Select a valid department and academic year.' })
    throw error
  } finally {
    if (releaseEmailLock) await releaseEmailLock()
    connection.release()
  }
})

router.put('/:id', authorize('admin'), async (req, res) => {
  const parsed = studentSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message })
  const data = parsed.data
  const connection = await pool.getConnection()
  let releaseEmailLock
  try {
    await connection.beginTransaction()
    const [rows] = await connection.execute(
      `SELECT s.user_id, s.department_id, u.full_name, u.email
         FROM students s JOIN users u ON u.user_id = s.user_id
        WHERE s.student_id = ?`,
      [req.params.id],
    )
    if (!rows.length) {
      await connection.rollback()
      return res.status(404).json({ message: 'Student not found.' })
    }
    const current = rows[0]
    const userId = current.user_id
    const fullName = data.fullName === undefined ? current.full_name : data.fullName
    const departmentId = data.departmentId === undefined ? current.department_id : data.departmentId
    let email = current.email
    if (data.fullName !== undefined || data.departmentId !== undefined) {
      const generated = await generateUniqueEmail(connection, fullName, departmentId, userId)
      releaseEmailLock = generated.release
      email = generated.email
    }
    const userFields = []
    const userValues = []
    if (data.fullName !== undefined) { userFields.push('full_name = ?'); userValues.push(data.fullName) }
    if (email !== current.email) { userFields.push('email = ?'); userValues.push(email) }
    if (data.password) { userFields.push('password_hash = ?'); userValues.push(await bcrypt.hash(data.password, 12)) }
    if (userFields.length) await connection.execute(`UPDATE users SET ${userFields.join(', ')} WHERE user_id = ?`, [...userValues, userId])
    const studentFields = []
    const studentValues = []
    if (data.admissionNo !== undefined) { studentFields.push('admission_no = ?'); studentValues.push(data.admissionNo) }
    if (data.departmentId !== undefined) { studentFields.push('department_id = ?'); studentValues.push(data.departmentId) }
    if (studentFields.length) await connection.execute(`UPDATE students SET ${studentFields.join(', ')} WHERE student_id = ?`, [...studentValues, req.params.id])
    await connection.commit()
    res.json({ message: 'Student updated.', email })
  } catch (error) {
    await connection.rollback()
    if (emailInputErrorCodes.has(error.code)) return res.status(400).json({ message: error.message })
    if (error.code === 'EMAIL_GENERATION_BUSY') return res.status(503).json({ message: error.message })
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Email or admission number already exists.' })
    if (error.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ message: 'Select a valid department.' })
    throw error
  } finally {
    if (releaseEmailLock) await releaseEmailLock()
    connection.release()
  }
})

router.delete('/:id', authorize('admin'), async (req, res) => {
  const [result] = await pool.execute(
    `UPDATE users u JOIN students s ON s.user_id = u.user_id
        SET u.is_active = 0, s.is_active = 0
      WHERE s.student_id = ?`,
    [req.params.id],
  )
  if (!result.affectedRows) return res.status(404).json({ message: 'Student not found.' })
  res.status(204).end()
})

module.exports = router
