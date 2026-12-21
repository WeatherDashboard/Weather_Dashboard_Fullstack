import { HttpError } from '../lib/httpError.js'
import {
  parseId,
  parsePagination,
  readBody,
  readChoice,
  readCoordinate,
  readOptionalId,
  readText,
} from './common.js'

const SORT_FIELDS = ['name', 'country', 'createdAt']
const SORT_ORDERS = ['asc', 'desc']

function readLabel(source) {
  if (source.label === null || source.label === '') {
    return null
  }

  return readText(source, 'label', { maxLength: 60 })
}

function readGroupFilter(query) {
  if (query.groupId === undefined || query.groupId === '') {
    return undefined
  }

  if (query.groupId === 'none') {
    return null
  }

  return parseId(query.groupId, 'groupId')
}

function readCoordinateFilter(query) {
  if (query.latitude === undefined && query.longitude === undefined) {
    return {}
  }

  return {
    latitude: readCoordinate(query, 'latitude', 90),
    longitude: readCoordinate(query, 'longitude', 180),
  }
}

export function readLocationQuery(query) {
  return {
    search: readText(query, 'search', { maxLength: 100 }),
    groupId: readGroupFilter(query),
    ...readCoordinateFilter(query),
    sort: readChoice(query, 'sort', SORT_FIELDS, 'name'),
    order: readChoice(query, 'order', SORT_ORDERS, 'asc'),
    ...parsePagination(query),
  }
}

export function readNewLocation(body) {
  const source = readBody(body)

  return {
    name: readText(source, 'name', { required: true, maxLength: 120 }),
    region: readText(source, 'region', { maxLength: 120 }) ?? '',
    country: readText(source, 'country', { maxLength: 120 }) ?? '',
    countryCode: (readText(source, 'countryCode', { minLength: 2, maxLength: 2 }) ?? '').toUpperCase(),
    latitude: readCoordinate(source, 'latitude', 90),
    longitude: readCoordinate(source, 'longitude', 180),
    label: readLabel(source) ?? null,
    groupId: readOptionalId(source, 'groupId') ?? null,
  }
}

export function readLocationChanges(body) {
  const source = readBody(body)
  const changes = {}

  if ('label' in source) {
    changes.label = readLabel(source) ?? null
  }

  if ('groupId' in source) {
    changes.groupId = readOptionalId(source, 'groupId')
  }

  if (Object.keys(changes).length === 0) {
    throw new HttpError(400, 'Send label or groupId to update the location')
  }

  return changes
}
