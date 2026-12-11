const path = require('node:path')
require('dotenv').config({ path: path.join(__dirname, '.env') })

const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const { rateLimit } = require('express-rate-limit')
const pool = require('./config/db')
const authRoutes = require('./routes/auth')
const studentRoutes = require('./routes/students')
const academicRoutes = require('./routes/academic')
const resultsRoutes = require('./routes/results')
const analyticsRoutes = require('./routes/analytics')
const { notFound, errorHandler } = require('./middleware/errors')

for (const key of ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'JWT_SECRET']) {
  if (!process.env[key]) throw new Error(`Missing required environment variable: ${key}`)
}

const app = express()
app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }))
app.use(express.json({ limit: '100kb' }))
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 }))
app.get('/api/health', async (req, res) => {
  await pool.query('SELECT 1')
  res.json({ status: 'ok', database: 'connected' })
})
app.use('/api/auth', authRoutes)
app.use('/api/students', studentRoutes)
app.use('/api/academic', academicRoutes)
app.use('/api/results', resultsRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use(notFound)
app.use(errorHandler)

const port = Number(process.env.PORT || 5000)
async function start() {
  try {
    await pool.query('SELECT 1')
  } catch (error) {
    console.error('Unable to connect to MySQL:', error.message)
    process.exitCode = 1
    return
  }
  app.listen(port, () => console.log(`StudentTrack API listening on http://localhost:${port}`))
}

start()
