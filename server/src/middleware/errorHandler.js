export function errorHandler(error, req, res, _next) {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'The request body must be valid JSON' })
  }

  const status = error.status ?? 500

  if (status === 500) {
    console.error(error)
  }

  res.status(status).json({ message: status === 500 ? 'Internal server error' : error.message })
}
