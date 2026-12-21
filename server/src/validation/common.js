import { HttpError } from '../lib/httpError.js'
import { roundCoordinate } from '../lib/coordinates.js'

function isMissing(value) {
  return value === undefined || value === null || value === ''
}

export function readBody(body) {
  if (body === undefined || body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'The request body must be a JSON object')
  }

  return body
}

export function parseId(value, field = 'id') {
  const id = Number(value)

  if (isMissing(value) || !Number.isSafeInteger(id) || id < 1) {
    throw new HttpError(400, `${field} must be a positive whole number`)
  }

  return id
}

export function readText(source, field, { required = false, minLength = 1, maxLength = 120 } = {}) {
  const value = source[field]

  if (isMissing(value)) {
    if (required) {
      throw new HttpError(400, `${field} is required`)
    }

    return undefined
  }

  if (typeof value !== 'string') {
    throw new HttpError(400, `${field} must be text`)
  }

  const text = value.trim()

  if (text.length < minLength) {
    throw new HttpError(400, `${field} must have at least ${minLength} characters`)
  }

  if (text.length > maxLength) {
    throw new HttpError(400, `${field} must have ${maxLength} characters or fewer`)
  }

  return text
}

export function readCoordinate(source, field, limit) {
  const value = source[field]
  const number = typeof value === 'string' ? Number(value) : value

  if (isMissing(value) || typeof number !== 'number' || !Number.isFinite(number)) {
    throw new HttpError(400, `${field} must be a number`)
  }

  if (Math.abs(number) > limit) {
    throw new HttpError(400, `${field} must be between -${limit} and ${limit}`)
  }

  return roundCoordinate(number)
}

export function readOptionalId(source, field) {
  const value = source[field]

  if (value === undefined) {
    return undefined
  }

  if (value === null) {
    return null
  }

  return parseId(value, field)
}

export function readChoice(source, field, choices, fallback) {
  const value = source[field]

  if (isMissing(value)) {
    return fallback
  }

  if (!choices.includes(value)) {
    throw new HttpError(400, `${field} must be one of: ${choices.join(', ')}`)
  }

  return value
}

export function parsePagination(query) {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1)
  const pageSize = Math.min(Math.max(Number.parseInt(query.pageSize, 10) || 20, 1), 100)

  return { page, pageSize }
}
