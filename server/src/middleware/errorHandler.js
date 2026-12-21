import { Prisma } from '../../generated/prisma/client.js'

export function errorHandler(error, req, res, _next) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return res.status(409).json({ message: 'A record with the same unique value already exists' })
    }

    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Record not found' })
    }
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'The request body must be valid JSON' })
  }

  const status = error.status ?? 500

  if (status === 500) {
    console.error(error)
  }

  res.status(status).json({ message: status === 500 ? 'Internal server error' : error.message })
}
