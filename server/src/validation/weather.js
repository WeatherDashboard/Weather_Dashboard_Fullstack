import { readChoice, readCoordinate, readText } from './common.js'
import { TEMPERATURE_UNITS } from './preferences.js'

export function readSearchQuery(query) {
  return {
    name: readText(query, 'name', { required: true, minLength: 2, maxLength: 100 }),
  }
}

export function readForecastQuery(query) {
  return {
    latitude: readCoordinate(query, 'latitude', 90),
    longitude: readCoordinate(query, 'longitude', 180),
    unit: readChoice(query, 'unit', TEMPERATURE_UNITS, 'celsius'),
  }
}
