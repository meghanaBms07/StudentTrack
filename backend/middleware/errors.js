function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` })
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)
  console.error(error)
  const status = Number(error.status || 500)
  res.status(status).json({
    message: status >= 500 ? 'An unexpected server error occurred.' : error.message,
  })
}

module.exports = { notFound, errorHandler }
