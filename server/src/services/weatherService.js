import { HttpError } from '../lib/httpError.js'
import { prisma } from '../lib/prisma.js'
import { fetchForecast } from './openMeteo.js'

export const CACHE_MINUTES = 15

function toResult(entry, source, isStale) {
  return {
    ...entry.payload,
    fetchedAt: entry.fetchedAt,
    expiresAt: entry.expiresAt,
    source,
    isStale,
  }
}

export async function getForecast({ latitude, longitude, unit }) {
  const where = { latitude_longitude_unit: { latitude, longitude, unit } }
  const cached = await prisma.forecastCache.findUnique({ where })
  const now = new Date()

  if (cached && cached.expiresAt > now) {
    return toResult(cached, 'cache', false)
  }

  try {
    const payload = await fetchForecast({ latitude, longitude, unit })
    const expiresAt = new Date(now.getTime() + CACHE_MINUTES * 60 * 1000)

    const saved = await prisma.forecastCache.upsert({
      where,
      create: { latitude, longitude, unit, payload, fetchedAt: now, expiresAt },
      update: { payload, fetchedAt: now, expiresAt },
    })

    return toResult(saved, 'live', false)
  } catch (error) {
    if (cached && error instanceof HttpError) {
      return toResult(cached, 'cache', true)
    }

    throw error
  }
}
