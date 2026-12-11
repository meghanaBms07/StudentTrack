import { createContext, lazy, Suspense, useContext, useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import api, { errorMessage } from './services/api'
import './index.css'

const SessionContext = createContext(null)
const LazyChart = lazy(() => import('./components/Chart.jsx'))
const palette = ['#486bff', '#36b8a1', '#f4a259', '#8d76e8', '#e36c83', '#5a9ec7']
const roleLabels = { admin: 'Administrator', faculty: 'Faculty', student: 'Student' }
// Internal is out of 50 and external out of 100, so the combined percentage is (internal + external) / 150 * 100.
const percentOf = (row) => ((Number(row.internal || 0) + Number(row.external || 0)) / 150) * 100

function readSession() {
  try {
    const user = JSON.parse(sessionStorage.getItem('studenttrack_user'))
    const token = sessionStorage.getItem('studenttrack_token')
    return user && token ? { user, token } : null
  } catch {
    return null
  }
}

function DataChart(props) {
  return <Suspense fallback={<div className="chart-placeholder" />}><LazyChart {...props} /></Suspense>
}

function App() {
  const [session, setSession] = useState(readSession)
  const setActiveSession = (next) => {
    sessionStorage.setItem('studenttrack_token', next.token)
    sessionStorage.setItem('studenttrack_user', JSON.stringify(next.user))
    setSession(next)
  }
  const clearSession = () => {
    sessionStorage.removeItem('studenttrack_token')
    sessionStorage.removeItem('studenttrack_user')
    setSession(null)
  }
  return (
    <SessionContext.Provider value={{ session, setActiveSession, clearSession }}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={session ? <Navigate to="/app" replace /> : <LoginPage />} />
          <Route path="/app/*" element={session ? <Workspace /> : <Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to={session ? '/app' : '/login'} replace />} />
        </Routes>
      </BrowserRouter>
    </SessionContext.Provider>
  )
}

function LoginPage() {
  const { setActiveSession } = useContext(SessionContext)
  const navigate = useNavigate()
  const [email, setEmail] = useState('admin@bmsce.ac.in')
  const [password, setPassword] = useState('StudentTrack123!')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setMessage('')
    setBusy(true)
    try {
      const { data } = await api.post('/auth/login', { email, password })
      setActiveSession(data)
      navigate('/app', { replace: true })
    } catch (error) {
      setMessage(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-aside">
        <div className="brand brand-light"><span className="brand-mark">S</span><span>StudentTrack</span></div>
        <div className="aside-copy">
          <span className="eyebrow eyebrow-light">ACADEMIC INTELLIGENCE</span>
          <h1>Every result tells a story.</h1>
          <p>One secure place to understand student progress, celebrate achievement, and make better academic decisions.</p>
        </div>
        <div className="aside-note"><span className="pulse-dot" /> Connected learning. Clear outcomes.</div>
      </section>
      <section className="login-main">
        <form className="login-card" onSubmit={submit}>
          <div className="mobile-brand brand"><span className="brand-mark">S</span><span>StudentTrack</span></div>
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Sign in to your account</h2>
          <p className="muted">Use your institutional account to continue.</p>
          {message && <Notice kind="error">{message}</Notice>}
          <label>Institutional email<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="firstname.cs@bmsce.ac.in" /></label>
          <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" /></label>
          <button className="button button-primary button-wide" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <span aria-hidden="true">→</span></button>
          <div className="demo-box">
            <div className="demo-title"><span>DEMO ACCOUNTS</span><span className="demo-badge">READY TO EXPLORE</span></div>
            <button type="button" className="demo-account" onClick={() => { setEmail('admin@bmsce.ac.in'); setPassword('StudentTrack123!') }}><b>Admin</b><span>admin@bmsce.ac.in</span></button>
            <button type="button" className="demo-account" onClick={() => { setEmail('aarav.cs@bmsce.ac.in'); setPassword('StudentTrack123!') }}><b>Faculty</b><span>aarav.cs@bmsce.ac.in</span></button>
            <button type="button" className="demo-account" onClick={() => { setEmail('ananya.cs@bmsce.ac.in'); setPassword('StudentTrack123!') }}><b>Student</b><span>ananya.cs@bmsce.ac.in</span></button>
            <small>Password for each: <code>StudentTrack123!</code></small>
          </div>
          <p className="login-foot">Generated institutional-style identifiers · not verified mailboxes</p>
        </form>
      </section>
    </main>
  )
}

function Notice({ children, kind = 'success' }) {
  return <div className={`notice notice-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{children}</div>
}

function Workspace() {
  const { session, clearSession } = useContext(SessionContext)
  const location = useLocation()
  const navigate = useNavigate()
  const [today] = useState(() => new Date())
  const [mobileOpen, setMobileOpen] = useState(false)
  const user = session.user
  const navigation = useMemo(() => {
    if (user.role === 'admin') return [
      ['Overview', '/app', '◫'], ['Students', '/app/students', '♙'], ['Faculty', '/app/faculty', '♧'],
      ['Curriculum', '/app/catalog', '▤'], ['Academic calendar', '/app/academic', '▦'],
    ]
    if (user.role === 'faculty') return [
      ['Overview', '/app', '◫'], ['Classes & marks', '/app/classes', '▤'], ['Reports', '/app/reports', '▥'],
    ]
    return [['My overview', '/app', '◫'], ['My results', '/app/results', '▤']]
  }, [user.role])

  function signOut() {
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand sidebar-brand"><span className="brand-mark">S</span><span>StudentTrack</span></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          {navigation.map(([label, path, icon]) => (
            <NavLink key={path} to={path} end={path === '/app'} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}>
              <span className="nav-icon">{icon}</span><span>{label}</span>{label === 'Classes & marks' && <span className="nav-arrow">›</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help"><span className="help-icon">?</span><div><b>Need a hand?</b><small>Ask your administrator</small></div></div>
          <div className="profile-block"><div className="avatar">{user.name?.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div><div className="profile-text"><b>{user.name}</b><small title={user.email}>{user.email}</small><small>{roleLabels[user.role]}</small></div><button className="icon-button signout" title="Sign out" onClick={signOut}>↗</button></div>
        </div>
      </aside>
      {mobileOpen && <button className="mobile-overlay" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <main className="main-panel">
        <header className="topbar">
          <button className="menu-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">☰</button>
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><b>{navigation.find((item) => item[1] === location.pathname)?.[0] || 'Overview'}</b></div>
          <div className="topbar-right"><span className="date-label">{new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(today)}</span><div className="top-avatar">{user.name?.[0]}</div></div>
        </header>
        <section className="page-content">
          <Routes>
            <Route index element={<Dashboard user={user} />} />
            <Route path="students" element={<StudentManagement />} />
            <Route path="faculty" element={<FacultyManagement />} />
            <Route path="catalog" element={<CatalogManagement />} />
            <Route path="academic" element={<AcademicManagement />} />
            <Route path="classes" element={<ResultsManagement reportOnly={false} />} />
            <Route path="reports" element={<ResultsManagement reportOnly />} />
            <Route path="results" element={<StudentResults />} />
            <Route path="*" element={<Navigate to="/app" replace />} />
          </Routes>
        </section>
      </main>
    </div>
  )
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>
}

function MetricCard({ label, value, note, icon, tone = 'blue' }) {
  return <article className="metric-card"><div className={`metric-icon metric-${tone}`}>{icon}</div><div className="metric-label">{label}</div><div className="metric-value">{value ?? '—'}</div><div className="metric-note">{note}</div></article>
}

function Panel({ title, subtitle, action, children, className = '' }) {
  return <section className={`panel ${className}`}><div className="panel-heading"><div><h3>{title}</h3>{subtitle && <p>{subtitle}</p>}</div>{action}</div>{children}</section>
}

const chartOptions = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { labels: { color: '#667085', usePointStyle: true, boxWidth: 8, padding: 18 } } },
  scales: {
    x: { grid: { display: false }, ticks: { color: '#818a9b' }, border: { display: false } },
    y: { grid: { color: '#eef0f4' }, ticks: { color: '#818a9b' }, border: { display: false }, beginAtZero: true },
  },
}

function Dashboard({ user }) {
  if (user.role === 'admin') return <AdminDashboard />
  if (user.role === 'faculty') return <FacultyDashboard />
  return <StudentDashboard />
}

function AdminDashboard() {
  const [data, setData] = useState(null)
  const [greeting] = useState(() => { const hour = new Date().getHours(); return hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening' })
  const [error, setError] = useState('')
  useEffect(() => { api.get('/analytics/overview').then(({ data: value }) => setData(value)).catch((reason) => setError(errorMessage(reason))) }, [])
  if (error) return <><PageHeading eyebrow="ADMINISTRATOR" title="Overview" description="A live snapshot of academic performance." /><Notice kind="error">{error}</Notice></>
  if (!data) return <Loading />
  const { summary, departments, subjects, semesters, topStudents, grades, comparison } = data
  return <>
    <PageHeading eyebrow="ADMINISTRATOR" title={`Good ${greeting}, Admin`} description="Here’s what’s happening across your institution today." action={<span className="live-pill"><i /> Live database data</span>} />
    <div className="metric-grid">
      <MetricCard label="Total students" value={Number(summary.students).toLocaleString()} note={`${summary.departments} departments`} icon="♙" />
      <MetricCard label="Faculty members" value={Number(summary.faculty).toLocaleString()} note="Active teaching staff" icon="♧" tone="mint" />
      <MetricCard label="Overall pass rate" value={`${summary.passPercentage ?? 0}%`} note={`${summary.publishedResults} evaluated subjects`} icon="↗" tone="orange" />
      <MetricCard label="Average marks" value={`${summary.averageMarks ?? 0}%`} note="Across recorded assessments" icon="◉" tone="violet" />
    </div>
    <div className="chart-grid">
      <Panel title="Department performance" subtitle="Average percentage across recorded results">
        <div className="chart-box"><DataChart type="bar" data={{ labels: departments.map((item) => item.label), datasets: [{ label: 'Average marks', data: departments.map((item) => item.average ?? 0), backgroundColor: '#486bff', borderRadius: 6, maxBarThickness: 38 }] }} options={chartOptions} /></div>
      </Panel>
      <Panel title="Grade distribution" subtitle="Published results by grade">
        <div className="chart-box chart-doughnut"><DataChart type="doughnut" data={{ labels: grades.map((item) => item.label), datasets: [{ data: grades.map((item) => item.count), backgroundColor: palette, borderWidth: 0, hoverOffset: 5 }] }} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#667085', usePointStyle: true, boxWidth: 8, padding: 16 } } } }} /></div>
      </Panel>
      <Panel title="Subject-wise averages" subtitle="Compare performance across all subjects">
        <div className="chart-box"><DataChart type="bar" data={{ labels: subjects.map((item) => item.label), datasets: [{ label: 'Average marks', data: subjects.map((item) => item.average ?? 0), backgroundColor: '#36b8a1', borderRadius: 6, maxBarThickness: 30 }] }} options={chartOptions} /></div>
      </Panel>
      <Panel title="Semester performance trend" subtitle="Average grade point and pass rate">
        <div className="chart-box"><DataChart type="line" data={{ labels: semesters.map((item) => `Sem ${item.semester} · ${item.academicYear}`), datasets: [{ label: 'Average SGPA', data: semesters.map((item) => item.averageSgpa ?? 0), borderColor: '#486bff', backgroundColor: '#486bff1c', fill: true, tension: 0.35 }, { label: 'Pass rate %', data: semesters.map((item) => item.passPercentage ?? 0), borderColor: '#36b8a1', backgroundColor: '#36b8a11c', fill: true, tension: 0.35 }] }} options={chartOptions} /></div>
      </Panel>
    </div>
    <div className="lower-grid">
      <Panel title="Top-performing students" subtitle="Ranked by average grade point"><TopStudents rows={topStudents} /></Panel>
      <Panel title="Assessment comparison" subtitle="Average marks, normalized to 100"><div className="chart-box chart-short"><DataChart type="bar" data={{ labels: ['Internal', 'External'], datasets: [{ label: 'Average marks', data: [comparison?.internal ?? 0, comparison?.external ?? 0], backgroundColor: ['#8d76e8', '#f4a259'], borderRadius: 7, barThickness: 46 }] }} options={chartOptions} /></div></Panel>
    </div>
  </>
}

function TopStudents({ rows }) {
  if (!rows.length) return <EmptyState text="No published student results yet." />
  return <div className="table-wrap"><table><thead><tr><th>Student</th><th>Department</th><th>Avg. grade point</th></tr></thead><tbody>{rows.map((row, i) => <tr key={row.admissionNo}><td><div className="student-cell"><span className={`rank rank-${i + 1}`}>{String(i + 1).padStart(2, '0')}</span><div><b>{row.name}</b><small>{row.admissionNo}</small></div></div></td><td>{row.department}</td><td><span className="grade-pill">{row.averageGradePoint}</span></td></tr>)}</tbody></table></div>
}

function FacultyDashboard() {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { api.get('/results/students').then(({ data }) => setRows(data)).catch((reason) => setError(errorMessage(reason))) }, [])
  if (error) return <><PageHeading eyebrow="FACULTY" title="Class overview" /><Notice kind="error">{error}</Notice></>
  if (!rows) return <Loading />
  const students = [...new Set(rows.map((row) => row.studentId))]
  const entered = rows.filter((row) => row.internal !== null && row.external !== null)
  const average = entered.length ? entered.reduce((sum, row) => sum + percentOf(row), 0) / entered.length : 0
  const passRate = entered.length ? 100 * entered.filter((row) => row.status === 'PASS').length / entered.length : 0
  const bySubject = [...new Set(rows.map((row) => row.subject))].map((subject) => {
    const current = entered.filter((row) => row.subject === subject)
    return { subject, average: current.length ? current.reduce((sum, row) => sum + percentOf(row), 0) / current.length : 0 }
  })
  return <>
    <PageHeading eyebrow="FACULTY PORTAL" title="Your classes, at a glance" description="Only students enrolled in your assigned subjects and semesters are shown." action={<span className="live-pill"><i /> Assigned classes</span>} />
    <div className="metric-grid metric-grid-three">
      <MetricCard label="Assigned students" value={students.length} note="Across your active classes" icon="♙" />
      <MetricCard label="Average marks" value={`${average.toFixed(1)}%`} note="From recorded assessments" icon="◉" tone="mint" />
      <MetricCard label="Pass percentage" value={`${passRate.toFixed(1)}%`} note={`${entered.length} results recorded`} icon="↗" tone="orange" />
    </div>
    <Panel title="Your subject performance" subtitle="Average marks from your assigned subject-semester classes"><div className="chart-box chart-medium"><DataChart type="bar" data={{ labels: bySubject.map((item) => item.subject), datasets: [{ label: 'Average marks', data: bySubject.map((item) => item.average), backgroundColor: '#486bff', borderRadius: 6, maxBarThickness: 42 }] }} options={chartOptions} /></div></Panel>
    <Panel title="Recently recorded results" subtitle="Students in your assigned classes" action={<NavLink className="text-link" to="/app/classes">Enter marks →</NavLink>}><ResultsTable rows={rows.slice(0, 8)} editable={false} /></Panel>
  </>
}

function StudentDashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { api.get('/results/mine').then(({ data: value }) => setData(value)).catch((reason) => setError(errorMessage(reason))) }, [])
  if (error) return <><PageHeading eyebrow="STUDENT PORTAL" title="My academic journey" /><Notice kind="error">{error}</Notice></>
  if (!data) return <Loading />
  const current = data.currentSemester
  const currentSummary = data.semesters.find((item) => item.semesterId === current?.semesterId)
  const latestResults = current ? data.results.filter((row) => row.semesterId === current.semesterId) : []
  const average = latestResults.length ? latestResults.reduce((sum, row) => sum + percentOf(row), 0) / latestResults.length : 0
  return <>
    <PageHeading eyebrow="STUDENT PORTAL" title="Your academic journey" description="A clear view of your results, progress, and what you’ve achieved so far." action={<span className="live-pill"><i /> Personal results</span>} />
    <div className="metric-grid metric-grid-three">
      <MetricCard label="Current SGPA" value={currentSummary?.sgpa ?? '—'} note={current ? `Semester ${current.semester}` : 'Current semester unavailable'} icon="◈" />
      <MetricCard label="Cumulative CGPA" value={currentSummary?.cgpa ?? '—'} note="Credit-weighted to date" icon="↗" tone="mint" />
      <MetricCard label="Current average" value={latestResults.length ? `${average.toFixed(1)}%` : '—'} note={`${latestResults.length} subjects this semester`} icon="◉" tone="violet" />
    </div>
    <Panel title="Your performance trend" subtitle="Semester SGPA and cumulative CGPA"><div className="chart-box chart-medium"><DataChart type="line" data={{ labels: data.semesters.map((item) => `Sem ${item.semester} · ${item.academicYear}`), datasets: [{ label: 'SGPA', data: data.semesters.map((item) => item.sgpa), borderColor: '#486bff', backgroundColor: '#486bff1c', fill: true, tension: 0.35 }, { label: 'CGPA', data: data.semesters.map((item) => item.cgpa), borderColor: '#36b8a1', backgroundColor: '#36b8a11c', fill: true, tension: 0.35 }] }} options={chartOptions} /></div></Panel>
    <Panel title="Current semester results" subtitle={current ? `Semester ${current.semester} · ${current.academicYear}` : 'Current semester information is unavailable'}>
      {latestResults.length ? <ResultsTable rows={latestResults} editable={false} /> : <EmptyState text="Your results will appear here once they are published." />}
    </Panel>
  </>
}

function StudentResults() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { api.get('/results/mine').then(({ data: value }) => setData(value)).catch((reason) => setError(errorMessage(reason))) }, [])
  return <>
    <PageHeading eyebrow="ACADEMIC RECORD" title="Semester results" description="Your own subject marks, grades, credit points, and semester performance." action={<button className="button button-secondary" disabled={!data} onClick={() => downloadCsv('my-results.csv', data?.results || [])}>↓ Export results</button>} />
    {error && <Notice kind="error">{error}</Notice>}
    {!data ? <Loading /> : <><div className="semester-strip">{data.semesters.map((semester) => <article className="semester-card" key={semester.semester}><span>SEMESTER {semester.semester}</span><b>{semester.sgpa} <small>SGPA</small></b><small>CGPA {semester.cgpa} · {semester.academicYear}</small></article>)}</div><Panel title="Subject results" subtitle="Marks are displayed only for your own account"><ResultsTable rows={data.results} editable={false} /></Panel></>}
  </>
}

function ResultsTable({ rows, editable = false, onSave }) {
  if (!rows.length) return <EmptyState text="No enrollment or result records are available." />
  return <div className="table-wrap"><table><thead><tr><th>Student / subject</th><th>Semester</th><th>Internal</th><th>External</th><th>Grade</th><th>Status</th>{editable && <th>Action</th>}</tr></thead><tbody>{rows.map((row) => <ResultRow key={row.enrollmentId || `${row.subjectCode}-${row.semester}`} row={row} editable={editable} onSave={onSave} />)}</tbody></table></div>
}

function ResultRow({ row, editable, onSave }) {
  const [internal, setInternal] = useState(row.internal ?? '')
  const [external, setExternal] = useState(row.external ?? '')
  const [busy, setBusy] = useState(false)
  async function save() {
    setBusy(true)
    await onSave(row.enrollmentId, { internal, external })
    setBusy(false)
  }
  return <tr>
    <td><div className="student-cell"><div><b>{row.student || row.subject}</b><small>{row.student ? `${row.subjectCode} · ${row.subject}` : `${row.subjectCode} · ${row.credits} credits`}</small></div></div></td>
    <td><span className="semester-tag">Sem {row.semester}</span></td>
    <td>{editable ? <input className="mark-input" aria-label="Internal marks" type="number" min="0" max="50" value={internal} onChange={(event) => setInternal(event.target.value)} /> : row.internal ?? '—'}</td>
    <td>{editable ? <input className="mark-input" aria-label="External marks" type="number" min="0" max="100" value={external} onChange={(event) => setExternal(event.target.value)} /> : row.external ?? '—'}</td>
    <td>{row.grade ? <span className="grade-pill">{row.grade}</span> : '—'}</td>
    <td>{row.status ? <span className={`status-pill ${row.status === 'PASS' ? 'status-pass' : 'status-fail'}`}>{row.status}</span> : <span className="status-pill status-pending">Pending</span>}</td>
    {editable && <td><button className="button button-small button-primary" disabled={busy || internal === '' || external === ''} onClick={save}>{busy ? 'Saving…' : 'Save'}</button></td>}
  </tr>
}

function ResultsManagement({ reportOnly }) {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [semesterId, setSemesterId] = useState('all')
  const user = useContext(SessionContext).session.user
  async function refresh() {
    const { data } = await api.get('/results/students')
    setRows(data)
  }
  useEffect(() => {
    let cancelled = false
    api.get('/results/students')
      .then(({ data }) => { if (!cancelled) setRows(data) })
      .catch((reason) => { if (!cancelled) setError(errorMessage(reason)) })
    return () => { cancelled = true }
  }, [])
  async function save(enrollmentId, marks) {
    try {
      setError(''); setNotice('')
      await api.put(`/results/marks/${enrollmentId}`, marks)
      setNotice('Marks saved and grade recalculated.')
      await refresh()
    } catch (reason) { setError(errorMessage(reason)) }
  }
  const filtered = (rows || []).filter((row) => {
    const matchText = `${row.student} ${row.admissionNo} ${row.subject} ${row.subjectCode}`.toLowerCase().includes(query.toLowerCase())
    return matchText && (semesterId === 'all' || String(row.semesterId) === semesterId)
  })
  const reportRows = user.role === 'admin' || reportOnly
  return <>
    <PageHeading eyebrow={reportRows ? 'ACADEMIC REPORTS' : 'FACULTY PORTAL'} title={reportRows ? 'Performance reports' : 'Classes & marks'} description={reportRows ? 'Filter assigned class results and export a report.' : 'Enter internal and external marks for your assigned classes.'} action={<button className="button button-secondary" disabled={!rows?.length} onClick={() => downloadCsv('studenttrack-class-results.csv', filtered)}>↓ Export CSV</button>} />
    {error && <Notice kind="error">{error}</Notice>}{notice && <Notice>{notice}</Notice>}
    <Panel title="Student assessment records" subtitle={`${filtered.length} records · ${user.role === 'faculty' ? 'only your assigned subjects and semesters' : 'all active student records'}`}>
      <div className="table-tools"><label className="search-field"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search students or subjects" /></label><select value={semesterId} onChange={(event) => setSemesterId(event.target.value)}><option value="all">All semesters</option>{[...new Map((rows || []).map((row) => [row.semesterId, `Semester ${row.semester} · ${row.academicYear}`])).entries()].map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></div>
      {!rows ? <Loading /> : <ResultsTable rows={filtered} editable={!reportRows} onSave={save} />}
    </Panel>
  </>
}

function StudentManagement() {
  const [students, setStudents] = useState(null)
  const [departments, setDepartments] = useState([])
  const [selected, setSelected] = useState(null)
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const emptyForm = { fullName: '', admissionNo: '', departmentId: '', password: '' }
  const [form, setForm] = useState(emptyForm)
  async function refresh() {
    const [studentResult, departmentResult] = await Promise.all([api.get('/students'), api.get('/academic/departments')])
    setStudents(studentResult.data)
    setDepartments(departmentResult.data)
  }
  useEffect(() => {
    let cancelled = false
    Promise.all([api.get('/students'), api.get('/academic/departments')])
      .then(([studentResult, departmentResult]) => {
        if (cancelled) return
        setStudents(studentResult.data)
        setDepartments(departmentResult.data)
      })
      .catch((reason) => { if (!cancelled) setError(errorMessage(reason)) })
    return () => { cancelled = true }
  }, [])
  function edit(row) {
    setSelected(row.id)
    setForm({ fullName: row.name, admissionNo: row.admissionNo, departmentId: String(row.departmentId), password: '' })
  }
  async function submit(event) {
    event.preventDefault()
    setBusy(true); setError(''); setNotice('')
    const payload = { ...form, departmentId: Number(form.departmentId) }
    if (!payload.password) delete payload.password
    try {
      const { data } = selected
        ? await api.put(`/students/${selected}`, payload)
        : await api.post('/students', payload)
      setNotice(selected
        ? `Student record updated. Login email: ${data.email}`
        : `Student registered. Generated login email: ${data.email}. Initial password is the one entered, or Welcome123! if left blank.`)
      setSelected(null); setForm(emptyForm); await refresh()
    } catch (reason) { setError(errorMessage(reason)) } finally { setBusy(false) }
  }
  async function deactivate(id) {
    if (!window.confirm('Deactivate this student account? Historical academic records will be retained.')) return
    try { await api.delete(`/students/${id}`); setNotice('Student account deactivated.'); await refresh() } catch (reason) { setError(errorMessage(reason)) }
  }
  const visible = (students || []).filter((row) => `${row.name} ${row.email} ${row.admissionNo} ${row.department}`.toLowerCase().includes(query.toLowerCase()))
  return <>
    <PageHeading eyebrow="ADMINISTRATION" title="Student directory" description="Register students, maintain profile details, and manage account access." action={<span className="record-count">{students?.length ?? '—'} active students</span>} />
    {error && <Notice kind="error">{error}</Notice>}{notice && <Notice>{notice}</Notice>}
    <div className="management-grid">
      <Panel title={selected ? 'Edit student' : 'Register a student'} subtitle="Email is generated from the first name and department and used to sign in">
        <form className="form-grid" onSubmit={submit}>
          <label>Full name<input required minLength="2" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></label>
          <label>Admission number<input required value={form.admissionNo} onChange={(e) => setForm({ ...form, admissionNo: e.target.value })} /></label>
          <label>Department<select required value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}><option value="">Select department</option>{departments.map((dept) => <option key={dept.id} value={dept.id}>{dept.name}</option>)}</select></label>
          <label className="form-full">{selected ? 'New password (leave blank to keep current)' : 'Password (optional)'}<input type="password" minLength="8" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={selected ? 'No change' : 'Default: Welcome123!'} /></label>
          <div className="form-actions form-full"><button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : selected ? 'Save changes' : 'Register student'}</button>{selected && <button type="button" className="button button-secondary" onClick={() => { setSelected(null); setForm(emptyForm) }}>Cancel</button>}</div>
        </form>
      </Panel>
      <Panel title="Students" subtitle="Edit a profile or deactivate an account">
        <div className="table-tools"><label className="search-field"><span>⌕</span><input placeholder="Search students" value={query} onChange={(e) => setQuery(e.target.value)} /></label></div>
        {!students ? <Loading /> : <div className="table-wrap"><table><thead><tr><th>Student</th><th>Department</th><th>Actions</th></tr></thead><tbody>{visible.map((row) => <tr key={row.id}><td><div className="student-cell"><div><b>{row.name}</b><small>{row.admissionNo} · {row.email}</small></div></div></td><td>{row.department}</td><td><div className="row-actions"><button className="button button-small button-secondary" onClick={() => edit(row)}>Edit</button><button className="button button-small button-danger" onClick={() => deactivate(row.id)}>Deactivate</button></div></td></tr>)}</tbody></table>{visible.length === 0 && <EmptyState text="No students match your search." />}</div>}
      </Panel>
    </div>
  </>
}

function FacultyManagement() {
  const [faculty, setFaculty] = useState(null)
  const [departments, setDepartments] = useState([])
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState({ fullName: '', employeeNo: '', departmentId: '', password: '' })
  async function refresh() {
    const [f, d] = await Promise.all([api.get('/academic/faculty'), api.get('/academic/departments')])
    setFaculty(f.data); setDepartments(d.data)
  }
  useEffect(() => {
    let cancelled = false
    Promise.all([api.get('/academic/faculty'), api.get('/academic/departments')])
      .then(([facultyResult, departmentResult]) => {
        if (cancelled) return
        setFaculty(facultyResult.data)
        setDepartments(departmentResult.data)
      })
      .catch((reason) => { if (!cancelled) setError(errorMessage(reason)) })
    return () => { cancelled = true }
  }, [])
  async function submit(event) {
    event.preventDefault(); setError(''); setNotice('')
    try {
      const { data } = await api.post('/academic/faculty', { ...form, departmentId: Number(form.departmentId) })
      setNotice(`Faculty account registered. Generated login email: ${data.email}. ${form.password ? 'Use the password you entered.' : 'Default password: Welcome123!'}`); setForm({ fullName: '', employeeNo: '', departmentId: '', password: '' }); await refresh()
    } catch (reason) { setError(errorMessage(reason)) }
  }
  return <>
    <PageHeading eyebrow="ADMINISTRATION" title="Faculty directory" description="Register teaching staff and review departmental assignments." />
    {error && <Notice kind="error">{error}</Notice>}{notice && <Notice>{notice}</Notice>}
    <div className="management-grid">
      <Panel title="Register faculty" subtitle="Email is generated from the first name and department and used to sign in">
        <form className="form-grid" onSubmit={submit}>
          <label>Full name<input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></label>
          <label>Employee number<input required value={form.employeeNo} onChange={(e) => setForm({ ...form, employeeNo: e.target.value })} /></label>
          <label>Department<select required value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}><option value="">Select department</option>{departments.map((dept) => <option key={dept.id} value={dept.id}>{dept.name}</option>)}</select></label>
          <label className="form-full">Initial password (optional)<input type="password" minLength="8" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Default: Welcome123!" /></label>
          <div className="form-actions form-full"><button className="button button-primary">Register faculty</button></div>
        </form>
      </Panel>
      <Panel title="Faculty members" subtitle={`${faculty?.length ?? '…'} active faculty profiles`}>
        {!faculty ? <Loading /> : <div className="table-wrap"><table><thead><tr><th>Faculty</th><th>Department</th><th>Employee no.</th></tr></thead><tbody>{faculty.map((row) => <tr key={row.id}><td><div className="student-cell"><div><b>{row.name}</b><small>{row.email}</small></div></div></td><td>{row.department}</td><td>{row.employeeNo}</td></tr>)}</tbody></table></div>}
      </Panel>
    </div>
  </>
}

function CatalogManagement() {
  const [departments, setDepartments] = useState([])
  const [subjects, setSubjects] = useState([])
  const [faculty, setFaculty] = useState([])
  const [students, setStudents] = useState([])
  const [semesters, setSemesters] = useState([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [departmentForm, setDepartmentForm] = useState({ name: '', code: '' })
  const [subjectForm, setSubjectForm] = useState({ code: '', name: '', departmentId: '', credits: 3 })
  const [assignment, setAssignment] = useState({ facultyId: '', subjectId: '', semesterId: '' })
  const [enrollment, setEnrollment] = useState({ studentId: '', subjectId: '', semesterId: '' })
  async function refresh() {
    const [d, s, f, sem, st] = await Promise.all([api.get('/academic/departments'), api.get('/academic/subjects'), api.get('/academic/faculty'), api.get('/academic/semesters'), api.get('/students')])
    setDepartments(d.data); setSubjects(s.data); setFaculty(f.data); setSemesters(sem.data); setStudents(st.data)
  }
  useEffect(() => {
    let cancelled = false
    Promise.all([api.get('/academic/departments'), api.get('/academic/subjects'), api.get('/academic/faculty'), api.get('/academic/semesters'), api.get('/students')])
      .then(([departmentsResult, subjectsResult, facultyResult, semestersResult, studentsResult]) => {
        if (cancelled) return
        setDepartments(departmentsResult.data)
        setSubjects(subjectsResult.data)
        setFaculty(facultyResult.data)
        setSemesters(semestersResult.data)
        setStudents(studentsResult.data)
      })
      .catch((reason) => { if (!cancelled) setError(errorMessage(reason)) })
    return () => { cancelled = true }
  }, [])
  async function create(path, body, reset) {
    setError(''); setNotice('')
    try { await api.post(path, body); setNotice('Record added successfully.'); reset(); await refresh() } catch (reason) { setError(errorMessage(reason)) }
  }
  return <>
    <PageHeading eyebrow="ACADEMIC SETUP" title="Curriculum & assignments" description="Maintain departments, credit-bearing subjects, and faculty teaching assignments." />
    {error && <Notice kind="error">{error}</Notice>}{notice && <Notice>{notice}</Notice>}
    <div className="management-grid">
      <Panel title="Add department" subtitle="Department code must be unique"><form className="form-grid" onSubmit={(e) => { e.preventDefault(); create('/academic/departments', departmentForm, () => setDepartmentForm({ name: '', code: '' })) }}><label>Department name<input required value={departmentForm.name} onChange={(e) => setDepartmentForm({ ...departmentForm, name: e.target.value })} /></label><label>Code<input required value={departmentForm.code} onChange={(e) => setDepartmentForm({ ...departmentForm, code: e.target.value })} /></label><div className="form-actions form-full"><button className="button button-primary">Add department</button></div></form><TagList items={departments.map((item) => `${item.code} · ${item.name}`)} /></Panel>
      <Panel title="Add subject" subtitle="Subjects belong to one department and carry credits"><form className="form-grid" onSubmit={(e) => { e.preventDefault(); create('/academic/subjects', { ...subjectForm, departmentId: Number(subjectForm.departmentId), credits: Number(subjectForm.credits) }, () => setSubjectForm({ code: '', name: '', departmentId: '', credits: 3 })) }}><label>Subject code<input required value={subjectForm.code} onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })} /></label><label>Subject name<input required value={subjectForm.name} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} /></label><label>Department<select required value={subjectForm.departmentId} onChange={(e) => setSubjectForm({ ...subjectForm, departmentId: e.target.value })}><option value="">Select department</option>{departments.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label>Credits<input type="number" min="1" max="10" required value={subjectForm.credits} onChange={(e) => setSubjectForm({ ...subjectForm, credits: e.target.value })} /></label><div className="form-actions form-full"><button className="button button-primary">Add subject</button></div></form><TagList items={subjects.map((item) => `${item.code} · ${item.name} (${item.credits} cr)`)} /></Panel>
      <Panel title="Assign faculty" subtitle="Assignments enforce faculty access to marks"><form className="form-grid" onSubmit={(e) => { e.preventDefault(); create('/academic/assignments', { ...assignment, facultyId: Number(assignment.facultyId), subjectId: Number(assignment.subjectId), semesterId: Number(assignment.semesterId) }, () => setAssignment({ facultyId: '', subjectId: '', semesterId: '' })) }}><label>Faculty<select required value={assignment.facultyId} onChange={(e) => setAssignment({ ...assignment, facultyId: e.target.value })}><option value="">Select faculty</option>{faculty.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.department}</option>)}</select></label><label>Subject<select required value={assignment.subjectId} onChange={(e) => setAssignment({ ...assignment, subjectId: e.target.value })}><option value="">Select subject</option>{subjects.map((item) => <option key={item.id} value={item.id}>{item.code} · {item.name}</option>)}</select></label><label className="form-full">Semester<select required value={assignment.semesterId} onChange={(e) => setAssignment({ ...assignment, semesterId: e.target.value })}><option value="">Select semester</option>{semesters.map((item) => <option key={item.id} value={item.id}>Semester {item.number} · {item.name}</option>)}</select></label><div className="form-actions form-full"><button className="button button-primary">Create assignment</button></div></form></Panel>
      <Panel title="Enroll a student" subtitle="Create a student-subject-semester registration"><form className="form-grid" onSubmit={(e) => { e.preventDefault(); create('/academic/enrollments', { ...enrollment, studentId: Number(enrollment.studentId), subjectId: Number(enrollment.subjectId), semesterId: Number(enrollment.semesterId) }, () => setEnrollment({ studentId: '', subjectId: '', semesterId: '' })) }}><label className="form-full">Student<select required value={enrollment.studentId} onChange={(e) => setEnrollment({ ...enrollment, studentId: e.target.value })}><option value="">Select student</option>{students.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.admissionNo}</option>)}</select></label><label>Subject<select required value={enrollment.subjectId} onChange={(e) => setEnrollment({ ...enrollment, subjectId: e.target.value })}><option value="">Select subject</option>{subjects.map((item) => <option key={item.id} value={item.id}>{item.code} · {item.name}</option>)}</select></label><label>Semester<select required value={enrollment.semesterId} onChange={(e) => setEnrollment({ ...enrollment, semesterId: e.target.value })}><option value="">Select semester</option>{semesters.map((item) => <option key={item.id} value={item.id}>Semester {item.number} · {item.name}</option>)}</select></label><div className="form-actions form-full"><button className="button button-primary">Enroll student</button></div></form></Panel>
    </div>
  </>
}

function TagList({ items }) {
  return items.length ? <div className="tag-list">{items.map((item) => <span className="soft-tag" key={item}>{item}</span>)}</div> : <p className="empty-inline">No records yet.</p>
}

function AcademicManagement() {
  const [years, setYears] = useState([])
  const [semesters, setSemesters] = useState([])
  const [yearForm, setYearForm] = useState({ name: '', startDate: '', endDate: '', current: false })
  const [semesterForm, setSemesterForm] = useState({ academicYearId: '', number: '', name: '', startDate: '', endDate: '' })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  async function refresh() {
    const [y, s] = await Promise.all([api.get('/academic/years'), api.get('/academic/semesters')])
    setYears(y.data); setSemesters(s.data)
  }
  useEffect(() => {
    let cancelled = false
    Promise.all([api.get('/academic/years'), api.get('/academic/semesters')])
      .then(([yearsResult, semestersResult]) => {
        if (cancelled) return
        setYears(yearsResult.data)
        setSemesters(semestersResult.data)
      })
      .catch((reason) => { if (!cancelled) setError(errorMessage(reason)) })
    return () => { cancelled = true }
  }, [])
  async function submit(event, path, payload, reset) {
    event.preventDefault(); setError(''); setNotice('')
    try { await api.post(path, payload); setNotice('Academic calendar record created.'); reset(); await refresh() } catch (reason) { setError(errorMessage(reason)) }
  }
  return <>
    <PageHeading eyebrow="ACADEMIC SETUP" title="Academic calendar" description="Manage academic years and semester dates used to organize enrollments and results." />
    {error && <Notice kind="error">{error}</Notice>}{notice && <Notice>{notice}</Notice>}
    <div className="management-grid">
      <Panel title="Create academic year" subtitle="Year dates must not overlap in the name"><form className="form-grid" onSubmit={(e) => submit(e, '/academic/years', yearForm, () => setYearForm({ name: '', startDate: '', endDate: '', current: false }))}><label>Year name<input required placeholder="2027-28" value={yearForm.name} onChange={(e) => setYearForm({ ...yearForm, name: e.target.value })} /></label><label>Start date<input type="date" required value={yearForm.startDate} onChange={(e) => setYearForm({ ...yearForm, startDate: e.target.value })} /></label><label>End date<input type="date" required value={yearForm.endDate} onChange={(e) => setYearForm({ ...yearForm, endDate: e.target.value })} /></label><label className="checkbox-label"><input type="checkbox" checked={yearForm.current} onChange={(e) => setYearForm({ ...yearForm, current: e.target.checked })} /> Set as current academic year</label><div className="form-actions form-full"><button className="button button-primary">Create year</button></div></form><TagList items={years.map((item) => `${item.name}${item.current ? ' · Current' : ''}`)} /></Panel>
      <Panel title="Create semester" subtitle="Each semester is part of an academic year"><form className="form-grid" onSubmit={(e) => submit(e, '/academic/semesters', { ...semesterForm, academicYearId: Number(semesterForm.academicYearId), number: Number(semesterForm.number) }, () => setSemesterForm({ academicYearId: '', number: '', name: '', startDate: '', endDate: '' }))}><label>Academic year<select required value={semesterForm.academicYearId} onChange={(e) => setSemesterForm({ ...semesterForm, academicYearId: e.target.value })}><option value="">Select year</option>{years.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label>Semester number<input type="number" min="1" max="12" required value={semesterForm.number} onChange={(e) => setSemesterForm({ ...semesterForm, number: e.target.value })} /></label><label>Semester name<input required placeholder="Semester 5" value={semesterForm.name} onChange={(e) => setSemesterForm({ ...semesterForm, name: e.target.value })} /></label><label>Start date<input type="date" required value={semesterForm.startDate} onChange={(e) => setSemesterForm({ ...semesterForm, startDate: e.target.value })} /></label><label>End date<input type="date" required value={semesterForm.endDate} onChange={(e) => setSemesterForm({ ...semesterForm, endDate: e.target.value })} /></label><div className="form-actions form-full"><button className="button button-primary">Create semester</button></div></form><TagList items={semesters.map((item) => `Sem ${item.number} · ${item.name}`)} /></Panel>
    </div>
  </>
}

function Loading() {
  return <div className="loading"><span className="spinner" /> Loading database records…</div>
}

function EmptyState({ text }) {
  return <div className="empty-state"><span>◌</span><p>{text}</p></div>
}

function downloadCsv(filename, rows) {
  if (!rows?.length) return
  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))]
  const escape = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`
  const content = [columns.map(escape).join(','), ...rows.map((row) => columns.map((key) => escape(row[key])).join(','))].join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }))
  link.download = filename
  link.click()
  URL.revokeObjectURL(link.href)
}

export default App
