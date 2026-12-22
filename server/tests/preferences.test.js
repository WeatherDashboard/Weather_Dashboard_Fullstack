import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest'
import { prisma } from '../src/lib/prisma.js'
import { request, resetDatabase, sibiu, startServer } from './helpers.js'

let server

beforeAll(async () => {
  server = await startServer()
})

beforeEach(async () => {
  await resetDatabase()
})

afterAll(async () => {
  await server.close()
  await prisma.$disconnect()
})

describe('preferences API', () => {
  test('creates default preferences on first read', async () => {
    const response = await request(server.baseUrl, '/api/preferences')

    expect(response.status).toBe(200)
    expect(response.body.data).toMatchObject({ unit: 'celsius', defaultLocationId: null, defaultLocation: null })
  })

  test('updates the unit and the default location', async () => {
    const location = await request(server.baseUrl, '/api/locations', { method: 'POST', body: sibiu })
    const locationId = location.body.data.id

    const unit = await request(server.baseUrl, '/api/preferences', { method: 'PATCH', body: { unit: 'fahrenheit' } })
    expect(unit.body.data.unit).toBe('fahrenheit')

    const home = await request(server.baseUrl, '/api/preferences', {
      method: 'PATCH',
      body: { defaultLocationId: locationId },
    })
    expect(home.body.data.defaultLocation).toMatchObject({ id: locationId, name: 'Sibiu' })

    await request(server.baseUrl, `/api/locations/${locationId}`, { method: 'DELETE' })

    const afterDelete = await request(server.baseUrl, '/api/preferences')
    expect(afterDelete.body.data).toMatchObject({ unit: 'fahrenheit', defaultLocationId: null })
  })

  test('rejects invalid preferences with 400', async () => {
    const badUnit = await request(server.baseUrl, '/api/preferences', { method: 'PATCH', body: { unit: 'kelvin' } })
    expect(badUnit.status).toBe(400)

    const missingLocation = await request(server.baseUrl, '/api/preferences', {
      method: 'PATCH',
      body: { defaultLocationId: 999 },
    })
    expect(missingLocation.status).toBe(400)
  })
})
