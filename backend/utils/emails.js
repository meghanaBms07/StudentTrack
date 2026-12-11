const departmentAliases = new Map([
  ['computer science', 'cs'],
  ['computer science and engineering', 'cs'],
  ['cs', 'cs'],
  ['cse', 'cs'],
  ['artificial intelligence and machine learning', 'aiml'],
  ['aiml', 'aiml'],
  ['electronics and communication', 'ece'],
  ['electronics and communication engineering', 'ece'],
  ['ece', 'ece'],
  ['information science and engineering', 'ise'],
  ['ise', 'ise'],
  ['mechanical engineering', 'me'],
  ['me', 'me'],
  ['electrical and electronics engineering', 'eee'],
  ['eee', 'eee'],
  ['civil engineering', 'civil'],
  ['civil', 'civil'],
])

const emailInputErrorCodes = new Set(['INVALID_NAME', 'DEPARTMENT_NOT_FOUND', 'UNSUPPORTED_DEPARTMENT'])

function normalizeFullName(value) {
  return value.trim().replace(/\s+/g, ' ')
}

function normalizeDepartment(value) {
  return value.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ')
}

function emailError(code, message) {
  const error = new Error(message)
  error.code = code
  return error
}

function firstNameLocalPart(fullName) {
  const normalizedName = normalizeFullName(fullName)
  const firstName = normalizedName.split(' ')[0]
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')

  if (!firstName) throw emailError('INVALID_NAME', 'Enter a name with at least one English letter or number.')
  return firstName
}

async function generateUniqueEmail(connection, fullName, departmentId, excludeUserId) {
  const [departments] = await connection.execute(
    'SELECT department_code AS code, department_name AS name FROM departments WHERE department_id = ?',
    [departmentId],
  )
  const department = departments[0]
  if (!department) throw emailError('DEPARTMENT_NOT_FOUND', 'Select a valid department.')

  const departmentCode = departmentAliases.get(normalizeDepartment(department.code))
    || departmentAliases.get(normalizeDepartment(department.name))
  if (!departmentCode) {
    throw emailError('UNSUPPORTED_DEPARTMENT', 'This department does not have a supported institutional email code.')
  }

  const firstName = firstNameLocalPart(fullName)
  const lockName = `studenttrack-email-${departmentCode}`
  const [lockRows] = await connection.execute('SELECT GET_LOCK(?, 10) AS acquired', [lockName])
  if (Number(lockRows[0].acquired) !== 1) {
    throw emailError('EMAIL_GENERATION_BUSY', 'Email generation is temporarily busy. Please try again.')
  }

  let released = false
  const release = async () => {
    if (released) return
    released = true
    await connection.execute('SELECT RELEASE_LOCK(?)', [lockName])
  }

  try {
    const [existingRows] = await connection.execute(
      'SELECT user_id, email FROM users WHERE email LIKE ?',
      [`${firstName}%.${departmentCode}@bmsce.ac.in`],
    )
    const existing = new Set(
      existingRows
        .filter((row) => Number(row.user_id) !== Number(excludeUserId))
        .map((row) => row.email.toLowerCase()),
    )

    let suffix = 1
    let email
    do {
      email = `${firstName}${suffix === 1 ? '' : suffix}.${departmentCode}@bmsce.ac.in`
      suffix += 1
    } while (existing.has(email))

    return { email, release }
  } catch (error) {
    await release()
    throw error
  }
}

module.exports = {
  emailInputErrorCodes,
  firstNameLocalPart,
  generateUniqueEmail,
  normalizeFullName,
}
