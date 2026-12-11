const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { z } = require('zod')
const pool = require('../config/db')
const { authenticate } = require('../middleware/auth')

const router = express.Router()
const loginSchema = z.object({
  email: z.string().email().max(190),
  password: z.string().min(1).max(200),
})

router.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Enter a valid email and password.' })

  const [rows] = await pool.execute(
    `SELECT u.user_id, u.full_name, u.email, u.password_hash, u.role,
            COALESCE(s.student_id, f.faculty_id, a.admin_id) AS profile_id,
            COALESCE(s.department_id, f.department_id) AS department_id
       FROM users u
       LEFT JOIN students s ON s.user_id = u.user_id
       LEFT JOIN faculty f ON f.user_id = u.user_id
       LEFT JOIN admins a ON a.user_id = u.user_id
      WHERE u.email = ? AND u.is_active = 1`,
    [parsed.data.email.toLowerCase()],
  )

  const account = rows[0]
  if (!account || !(await bcrypt.compare(parsed.data.password, account.password_hash))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' })
  }

  const user = {
    id: account.user_id,
    name: account.full_name,
    email: account.email,
    role: account.role,
    profileId: account.profile_id,
    departmentId: account.department_id,
  }
  const token = jwt.sign(
    { sub: user.id, role: user.role, profileId: user.profileId, departmentId: user.departmentId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' },
  )
  res.json({ token, user })
})

router.get('/me', authenticate, async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT u.user_id AS id, u.full_name AS name, u.email, u.role,
            COALESCE(s.student_id, f.faculty_id, a.admin_id) AS profileId,
            COALESCE(s.department_id, f.department_id) AS departmentId
       FROM users u
       LEFT JOIN students s ON s.user_id = u.user_id
       LEFT JOIN faculty f ON f.user_id = u.user_id
       LEFT JOIN admins a ON a.user_id = u.user_id
      WHERE u.user_id = ? AND u.is_active = 1`,
    [req.user.sub],
  )
  if (!rows.length) return res.status(401).json({ message: 'Account no longer exists.' })
  res.json({ user: rows[0] })
})

module.exports = router
