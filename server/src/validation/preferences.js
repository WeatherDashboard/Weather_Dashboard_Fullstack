import { HttpError } from '../lib/httpError.js'
import { readBody, readChoice, readOptionalId } from './common.js'

export const TEMPERATURE_UNITS = ['celsius', 'fahrenheit']

export function readPreferenceChanges(body) {
  const source = readBody(body)
  const changes = {}

  if ('unit' in source) {
    changes.unit = readChoice(source, 'unit', TEMPERATURE_UNITS, undefined)

    if (!changes.unit) {
      throw new HttpError(400, 'unit is required')
    }
  }

  if ('defaultLocationId' in source) {
    changes.defaultLocationId = readOptionalId(source, 'defaultLocationId')
  }

  if (Object.keys(changes).length === 0) {
    throw new HttpError(400, 'Send unit or defaultLocationId to update the preferences')
  }

  return changes
}
