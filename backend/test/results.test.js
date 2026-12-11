const test = require('node:test')
const assert = require('node:assert/strict')
const { gradeFromMarks } = require('../utils/results')

test('grade calculation applies the configured percentage boundaries', () => {
  assert.deepEqual(gradeFromMarks(50, 85), { grade: 'O', gradePoint: 10, status: 'PASS' })
  assert.deepEqual(gradeFromMarks(45, 75), { grade: 'A+', gradePoint: 9, status: 'PASS' })
  assert.deepEqual(gradeFromMarks(30, 30), { grade: 'C', gradePoint: 5, status: 'PASS' })
  assert.deepEqual(gradeFromMarks(20, 30), { grade: 'F', gradePoint: 0, status: 'FAIL' })
})
