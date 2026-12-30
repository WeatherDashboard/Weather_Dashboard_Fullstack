import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest'
import { prisma } from '../src/lib/prisma.js'
import { fetchForecast, searchLocations } from '../src/services/openMeteo.js'
import { getForecast } from '../src/services/weatherService.js'
import { forecastResponse, geocodingResponse, jsonResponse } from './fixtures.js'
import { request, resetDatabase, startServer } from './helpers.js'

const sibiu = { latitude: 45.7983, longitude: 24.1256, unit: 'celsius' }

beforeEach(async () => {
  await resetDatabase()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

afterAll(async () => {
  await prisma.$disconnect()
})

function mockProvider(...responses) {
  const fetchMock = vi.fn()

  for (const response of responses) {
    if (response instanceof Error) {
      fetchMock.mockRejectedValueOnce(response)
    } else {
      fetchMock.mockResolvedValueOnce(response)
    }
  }

  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('Open-Meteo adapter', () => {
  test('normalizes search results and removes duplicate places', async () => {
    mockProvider(jsonResponse(geocodingResponse))

    const locations = await searchLocations('Springfield')

    expect(locations).toHaveLength(2)
    expect(locations[0]).toEqual({
      id: '39.8017,-89.6437',
      name: 'Springfield',
      region: 'Illinois',
      country: 'United States',
      countryCode: 'US',
      population: 114394,
      latitude: 39.8017,
      longitude: -89.6437,
    })
  })

  test('normalizes a forecast', async () => {
    mockProvider(jsonResponse(forecastResponse))

    const forecast = await fetchForecast(sibiu)

    expect(forecast.current).toMatchObject({ temperature: 3.4, weatherCode: 3, isDay: true })
    expect(forecast.daily[1]).toMatchObject({ date: '2026-12-14', precipitationProbability: null })
    expect(forecast.units.temperature).toBe('°C')
    expect(forecast.daily[0].hours).toHaveLength(2)
    expect(forecast.daily[0].hours[1]).toEqual({
      time: '2026-12-13T11:00',
      temperature: 4.1,
      weatherCode: 3,
      precipitationProbability: 10,
      isDay: true,
    })
    expect(forecast.daily[1].hours[1]).toMatchObject({ isDay: false, precipitationProbability: null })
  })

  test('maps provider failures to clear errors', async () => {
    mockProvider(
      jsonResponse({ error: true }, 500),
      jsonResponse({ error: true }, 429),
      new DOMException('The operation timed out.', 'TimeoutError'),
      jsonResponse({ current: {} }),
      jsonResponse({ ...forecastResponse, hourly: undefined }),
    )

    await expect(fetchForecast(sibiu)).rejects.toMatchObject({ status: 502 })
    await expect(fetchForecast(sibiu)).rejects.toMatchObject({ status: 503 })
    await expect(fetchForecast(sibiu)).rejects.toMatchObject({ status: 504 })
    await expect(fetchForecast(sibiu)).rejects.toMatchObject({ status: 502 })
    await expect(fetchForecast(sibiu)).rejects.toMatchObject({ status: 502 })
  })
})

describe('forecast cache', () => {
  test('stores a live forecast and serves the next request from the cache', async () => {
    const fetchMock = mockProvider(jsonResponse(forecastResponse))

    const first = await getForecast(sibiu)
    const second = await getForecast(sibiu)

    expect(first).toMatchObject({ source: 'live', isStale: false })
    expect(second).toMatchObject({ source: 'cache', isStale: false })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(await prisma.forecastCache.count()).toBe(1)
  })

  test('labels an expired forecast as stale when the provider fails', async () => {
    mockProvider(jsonResponse(forecastResponse), jsonResponse({ error: true }, 500))

    await getForecast(sibiu)
    await prisma.forecastCache.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } })

    const stale = await getForecast(sibiu)

    expect(stale).toMatchObject({ source: 'cache', isStale: true })
    expect(stale.current.temperature).toBe(3.4)
  })

  test('fails without cache and never stores malformed data', async () => {
    mockProvider(jsonResponse({ daily: 'broken' }))

    await expect(getForecast(sibiu)).rejects.toMatchObject({ status: 502 })
    expect(await prisma.forecastCache.count()).toBe(0)
  })
})

describe('weather routes', () => {
  let server

  beforeAll(async () => {
    server = await startServer()
  })

  afterAll(async () => {
    await server.close()
  })

  test('validates the search and forecast queries', async () => {
    const shortName = await request(server.baseUrl, '/api/weather/search?name=a')
    expect(shortName.status).toBe(400)

    const badLatitude = await request(server.baseUrl, '/api/weather/forecast?latitude=200&longitude=24')
    expect(badLatitude.status).toBe(400)

    const badUnit = await request(server.baseUrl, '/api/weather/forecast?latitude=45&longitude=24&unit=kelvin')
    expect(badUnit.status).toBe(400)
  })
})
