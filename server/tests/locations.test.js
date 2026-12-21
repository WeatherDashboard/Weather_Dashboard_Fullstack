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

async function createLocation(location) {
  return request(server.baseUrl, '/api/locations', { method: 'POST', body: location })
}

describe('locations API', () => {
  test('creates, reads, updates and deletes a saved location', async () => {
    const created = await createLocation(sibiu)

    expect(created.status).toBe(201)
    expect(created.body.data).toMatchObject({
      name: 'Sibiu',
      latitude: 45.7983,
      longitude: 24.1256,
      label: null,
      group: null,
    })

    const path = created.location

    const read = await request(server.baseUrl, path)
    expect(read.status).toBe(200)
    expect(read.body.data.name).toBe('Sibiu')

    const updated = await request(server.baseUrl, path, { method: 'PATCH', body: { label: 'Home' } })
    expect(updated.status).toBe(200)
    expect(updated.body.data.label).toBe('Home')

    const removed = await request(server.baseUrl, path, { method: 'DELETE' })
    expect(removed.status).toBe(204)

    const missing = await request(server.baseUrl, path)
    expect(missing.status).toBe(404)
  })

  test('returns 409 for the same rounded coordinates', async () => {
    await createLocation(sibiu)

    const duplicate = await createLocation({ ...sibiu, latitude: 45.79831, longitude: 24.12561 })

    expect(duplicate.status).toBe(409)
    expect(duplicate.body).toEqual({ message: 'This location is already in your favourites' })
  })

  test('rejects invalid coordinates, groups and updates with 400', async () => {
    const badLatitude = await createLocation({ ...sibiu, latitude: 120 })
    expect(badLatitude.status).toBe(400)
    expect(badLatitude.body).toEqual({ message: 'latitude must be between -90 and 90' })

    const missingGroup = await createLocation({ ...sibiu, groupId: 999 })
    expect(missingGroup.status).toBe(400)

    const created = await createLocation(sibiu)
    const emptyUpdate = await request(server.baseUrl, created.location, { method: 'PATCH', body: {} })
    expect(emptyUpdate.status).toBe(400)
  })

  test('searches, filters, sorts and paginates saved locations', async () => {
    const trips = await request(server.baseUrl, '/api/groups', { method: 'POST', body: { name: 'Trips' } })
    const tripsId = trips.body.data.id

    await createLocation(sibiu)
    await createLocation({ name: 'Cluj-Napoca', country: 'Romania', latitude: 46.7667, longitude: 23.6, groupId: tripsId })
    await createLocation({ name: 'Vienna', country: 'Austria', latitude: 48.2085, longitude: 16.3721, groupId: tripsId })
    await createLocation({ name: 'Bucharest', country: 'Romania', latitude: 44.4323, longitude: 26.1063 })
    await createLocation({ name: 'London', country: 'United Kingdom', latitude: 51.5085, longitude: -0.1257 })

    const firstPage = await request(server.baseUrl, '/api/locations?sort=name&order=asc&page=1&pageSize=2')
    expect(firstPage.body.total).toBe(5)
    expect(firstPage.body.data.map((location) => location.name)).toEqual(['Bucharest', 'Cluj-Napoca'])

    const lastPage = await request(server.baseUrl, '/api/locations?sort=name&order=asc&page=3&pageSize=2')
    expect(lastPage.body.data.map((location) => location.name)).toEqual(['Vienna'])

    const romania = await request(server.baseUrl, '/api/locations?search=romania&sort=name&order=desc')
    expect(romania.body.data.map((location) => location.name)).toEqual(['Sibiu', 'Cluj-Napoca', 'Bucharest'])

    const inTrips = await request(server.baseUrl, `/api/locations?groupId=${tripsId}`)
    expect(inTrips.body.data.map((location) => location.name)).toEqual(['Cluj-Napoca', 'Vienna'])

    const ungrouped = await request(server.baseUrl, '/api/locations?groupId=none')
    expect(ungrouped.body.total).toBe(3)

    const byCoordinates = await request(server.baseUrl, '/api/locations?latitude=45.79833&longitude=24.12558')
    expect(byCoordinates.body.data.map((location) => location.name)).toEqual(['Sibiu'])

    const badSort = await request(server.baseUrl, '/api/locations?sort=population')
    expect(badSort.status).toBe(400)
  })
})
