import { HttpError } from '../lib/httpError.js'
import { readBody, readOptionalId, readText } from './common.js'

export function readGroupInput(body) {
  const source = readBody(body)

  return {
    name: readText(source, 'name', { required: true, maxLength: 40 }),
  }
}

export function readDeleteOptions(query, groupId) {
  const moveTo = readOptionalId(query, 'moveTo') ?? null

  if (moveTo === groupId) {
    throw new HttpError(400, 'moveTo must be a different group')
  }

  return { moveTo }
}
