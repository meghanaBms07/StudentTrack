function gradeFromMarks(internal, external) {
  const percentage = ((internal + external) / 150) * 100
  if (percentage >= 90) return { grade: 'O', gradePoint: 10, status: 'PASS' }
  if (percentage >= 80) return { grade: 'A+', gradePoint: 9, status: 'PASS' }
  if (percentage >= 70) return { grade: 'A', gradePoint: 8, status: 'PASS' }
  if (percentage >= 60) return { grade: 'B+', gradePoint: 7, status: 'PASS' }
  if (percentage >= 50) return { grade: 'B', gradePoint: 6, status: 'PASS' }
  if (percentage >= 40) return { grade: 'C', gradePoint: 5, status: 'PASS' }
  return { grade: 'F', gradePoint: 0, status: 'FAIL' }
}

module.exports = { gradeFromMarks }
