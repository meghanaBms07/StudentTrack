const express = require('express')
const bcrypt = require('bcryptjs')
const { z } = require('zod')
const pool = require('../config/db')
const { authenticate, authorize } = require('../middleware/auth')
const { emailInputErrorCodes, generateUniqueEmail, normalizeFullName } = require('../utils/emails')

const router = express.Router()
router.use(authenticate)

router.get('/departments', async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT department_id AS id, department_name AS name, department_code AS code FROM departments ORDER BY department_name',
  )
  res.json(rows)
})

router.post('/departments', authorize('admin'), async (req, res) => {
  const parsed = z.object({ name: z.string().trim().min(2).max(100), code: z.string().trim().min(2).max(10) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message })
  try {
    const [result] = await pool.execute('INSERT INTO departments (department_name, department_code) VALUES (?, ?)', [parsed.data.name, parsed.data.code.toUpperCase()])
    res.status(201).json({ id: result.insertId, ...parsed.data })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Department name or code already exists.' })
    throw error
  }
})

router.get('/subjects', async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT s.subject_id AS id, s.subject_code AS code, s.subject_name AS name,
            s.credits, s.department_id AS departmentId, d.department_name AS department
       FROM subjects s JOIN departments d ON d.department_id = s.department_id
      WHERE s.is_active = 1 ORDER BY d.department_name, s.subject_name`,
  )
  res.json(rows)
})

router.post('/subjects', authorize('admin'), async (req, res) => {
  const parsed = z.object({
    code: z.string().trim().min(2).max(20),
    name: z.string().trim().min(2).max(120),
    departmentId: z.coerce.number().int().positive(),
    credits: z.coerce.number().int().min(1).max(10),
  }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message })
  try {
    const [result] = await pool.execute(
      'INSERT INTO subjects (subject_code, subject_name, department_id, credits) VALUES (?, ?, ?, ?)',
      [parsed.data.code.toUpperCase(), parsed.data.name, parsed.data.departmentId, parsed.data.credits],
    )
    res.status(201).json({ id: result.insertId, ...parsed.data })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Subject code already exists.' })
    if (error.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ message: 'Select a valid department.' })
    throw error
  }
})

router.get('/semesters', async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT semester_id AS id, semester_number AS number, semester_name AS name,
            academic_year_id AS academicYearId
       FROM semesters WHERE is_active = 1 ORDER BY semester_number DESC`,
  )
  res.json(rows)
})

router.get('/years', async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT academic_year_id AS id, year_name AS name, start_date AS startDate, end_date AS endDate, is_current AS current FROM academic_years ORDER BY start_date DESC',
  )
  res.json(rows)
})

router.post('/years', authorize('admin'), async (req, res) => {
  const parsed = z.object({
    name: z.string().trim().min(4).max(20),
    startDate: z.iso.date(),
    endDate: z.iso.date(),
    current: z.boolean().optional(),
  }).refine((value) => value.endDate > value.startDate, { message: 'End date must be after start date.' }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message })
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    if (parsed.data.current) await connection.execute('UPDATE academic_years SET is_current = FALSE')
    const [result] = await connection.execute(
      'INSERT INTO academic_years (year_name, start_date, end_date, is_current) VALUES (?, ?, ?, ?)',
      [parsed.data.name, parsed.data.startDate, parsed.data.endDate, parsed.data.current || false],
    )
    await connection.commit()
    res.status(201).json({ id: result.insertId })
  } catch (error) {
    await connection.rollback()
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Academic year already exists.' })
    throw error
  } finally {
    connection.release()
  }
})

router.post('/semesters', authorize('admin'), async (req, res) => {
  const parsed = z.object({
    academicYearId: z.coerce.number().int().positive(),
    number: z.coerce.number().int().min(1).max(12),
    name: z.string().trim().min(2).max(40),
    startDate: z.iso.date(),
    endDate: z.iso.date(),
  }).refine((value) => value.endDate > value.startDate, { message: 'End date must be after start date.' }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message })
  try {
    const [result] = await pool.execute(
      'INSERT INTO semesters (academic_year_id, semester_number, semester_name, start_date, end_date) VALUES (?, ?, ?, ?, ?)',
      [parsed.data.academicYearId, parsed.data.number, parsed.data.name, parsed.data.startDate, parsed.data.endDate],
    )
    res.status(201).json({ id: result.insertId })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'That semester number already exists in this academic year.' })
    if (error.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ message: 'Select a valid academic year.' })
    throw error
  }
})

router.get('/faculty', authorize('admin'), async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT f.faculty_id AS id, f.employee_no AS employeeNo, u.full_name AS name,
            u.email, f.department_id AS departmentId, d.department_name AS department
       FROM faculty f JOIN users u ON u.user_id = f.user_id
       JOIN departments d ON d.department_id = f.department_id
      WHERE f.is_active = 1 ORDER BY u.full_name`,
  )
  res.json(rows)
})

router.post('/faculty', authorize('admin'), async (req, res) => {
  const parsed = z.object({
    fullName: z.string().transform(normalizeFullName).pipe(z.string().min(2).max(120)),
    employeeNo: z.string().trim().min(2).max(30),
    departmentId: z.coerce.number().int().positive(),
    password: z.string().min(8).max(100).optional(),
  }).strict().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message })
  const connection = await pool.getConnection()
  let releaseEmailLock
  try {
    await connection.beginTransaction()
    const generated = await generateUniqueEmail(connection, parsed.data.fullName, parsed.data.departmentId)
    releaseEmailLock = generated.release
    const [user] = await connection.execute(
      'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [parsed.data.fullName, generated.email, await bcrypt.hash(parsed.data.password || 'Welcome123!', 12), 'faculty'],
    )
    const [faculty] = await connection.execute(
      'INSERT INTO faculty (user_id, employee_no, department_id) VALUES (?, ?, ?)',
      [user.insertId, parsed.data.employeeNo, parsed.data.departmentId],
    )
    await connection.commit()
    res.status(201).json({ id: faculty.insertId, name: parsed.data.fullName, email: generated.email })
  } catch (error) {
    await connection.rollback()
    if (emailInputErrorCodes.has(error.code)) return res.status(400).json({ message: error.message })
    if (error.code === 'EMAIL_GENERATION_BUSY') return res.status(503).json({ message: error.message })
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Email or employee number already exists.' })
    if (error.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ message: 'Select a valid department.' })
    throw error
  } finally {
    if (releaseEmailLock) await releaseEmailLock()
    connection.release()
  }
})

router.post('/assignments', authorize('admin'), async (req, res) => {
  const parsed = z.object({
    facultyId: z.coerce.number().int().positive(),
    subjectId: z.coerce.number().int().positive(),
    semesterId: z.coerce.number().int().positive(),
  }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message })
  try {
    await pool.execute(
      'INSERT INTO faculty_subject_assignment (faculty_id, subject_id, semester_id) VALUES (?, ?, ?)',
      [parsed.data.facultyId, parsed.data.subjectId, parsed.data.semesterId],
    )
    res.status(201).json({ message: 'Faculty assignment created.' })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'This faculty assignment already exists.' })
    if (error.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ message: 'Select valid faculty, subject, and semester records.' })
    throw error
  }
})

router.post('/enrollments', authorize('admin'), async (req, res) => {
  const parsed = z.object({
    studentId: z.coerce.number().int().positive(),
    subjectId: z.coerce.number().int().positive(),
    semesterId: z.coerce.number().int().positive(),
  }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message })
  try {
    const [result] = await pool.execute(
      'INSERT INTO enrollments (student_id, subject_id, semester_id) VALUES (?, ?, ?)',
      [parsed.data.studentId, parsed.data.subjectId, parsed.data.semesterId],
    )
    res.status(201).json({ id: result.insertId })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Student is already enrolled in this subject and semester.' })
    if (error.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ message: 'Select valid student, subject, and semester records.' })
    throw error
  }
})

module.exports = router
