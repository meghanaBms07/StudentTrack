const test = require('node:test')
const assert = require('node:assert/strict')
const { firstNameLocalPart, generateUniqueEmail, normalizeFullName } = require('../utils/emails')

function mockConnection(department, existing = []) {
  const statements = []
  return {
    statements,
    async execute(sql, params) {
      statements.push({ sql, params })
      if (sql.startsWith('SELECT department_code')) return [[department]]
      if (sql.startsWith('SELECT GET_LOCK')) return [[{ acquired: 1 }]]
      if (sql.startsWith('SELECT user_id, email')) return [existing]
      if (sql.startsWith('SELECT RELEASE_LOCK')) return [[{ released: 1 }]]
      throw new Error(`Unexpected SQL in email test: ${sql}`)
    },
  }
}

test('email names trim spacing and normalize accents and punctuation', () => {
  assert.equal(normalizeFullName('  Élodie   O’Neil  '), 'Élodie O’Neil')
  assert.equal(firstNameLocalPart('  Élodie   O’Neil  '), 'elodie')
})

test('department aliases resolve the existing CSE label and avoid duplicate addresses', async () => {
  const connection = mockConnection(
    { code: 'CSE', name: 'Computer Science' },
    [
      { user_id: 1, email: 'neha.cs@bmsce.ac.in' },
      { user_id: 2, email: 'neha2.cs@bmsce.ac.in' },
    ],
  )

  const generated = await generateUniqueEmail(connection, 'Neha Sharma', 1)

  assert.equal(generated.email, 'neha3.cs@bmsce.ac.in')
  await generated.release()
})

test('all supported department aliases produce their standardized email codes', async () => {
  const departments = [
    [{ code: 'CSE', name: 'Computer Science' }, 'cs'],
    [{ code: 'AIML', name: 'Artificial Intelligence and Machine Learning' }, 'aiml'],
    [{ code: 'ECE', name: 'Electronics and Communication' }, 'ece'],
    [{ code: 'ISE', name: 'Information Science and Engineering' }, 'ise'],
    [{ code: 'ME', name: 'Mechanical Engineering' }, 'me'],
    [{ code: 'EEE', name: 'Electrical and Electronics Engineering' }, 'eee'],
    [{ code: 'CIVIL', name: 'Civil Engineering' }, 'civil'],
  ]

  for (const [department, code] of departments) {
    const generated = await generateUniqueEmail(mockConnection(department), 'Priya Sharma', 1)
    assert.equal(generated.email, `priya.${code}@bmsce.ac.in`)
    await generated.release()
  }
})

test('updating a profile excludes that same account from the duplicate check', async () => {
  const connection = mockConnection(
    { code: 'ECE', name: 'Electronics and Communication' },
    [{ user_id: 7, email: 'mira.ece@bmsce.ac.in' }],
  )

  const generated = await generateUniqueEmail(connection, 'Mira Patel', 2, 7)

  assert.equal(generated.email, 'mira.ece@bmsce.ac.in')
  await generated.release()
})

test('unsupported departments do not generate emails or acquire a lock', async () => {
  const connection = mockConnection({ code: 'BIO', name: 'Biotechnology' })

  await assert.rejects(
    generateUniqueEmail(connection, 'Asha Rao', 9),
    (error) => error.code === 'UNSUPPORTED_DEPARTMENT',
  )
  assert.equal(connection.statements.some(({ sql }) => sql.startsWith('SELECT GET_LOCK')), false)
})

test('email generation rejects names with no supported local-part characters', async () => {
  const connection = mockConnection({ code: 'ECE', name: 'Electronics and Communication' })

  await assert.rejects(
    generateUniqueEmail(connection, '--- !!!', 2),
    (error) => error.code === 'INVALID_NAME',
  )
  assert.equal(connection.statements.some(({ sql }) => sql.startsWith('SELECT GET_LOCK')), false)
})
