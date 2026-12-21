import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest'
import { prisma } from '../src/lib/prisma.js'
import { request, resetDatabase, startServer } from './helpers.js'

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

describe('groups API', () => {
  test('creates, reads, updates and deletes a group', async () => {
    const created = await request(server.baseUrl, '/api/groups', {
      method: 'POST',
      body: { name: '  Trips  ' },
    })

    expect(created.status).toBe(201)
    expect(created.body.data).toMatchObject({ name: 'Trips', locationCount: 0 })
    expect(created.location).toBe(`/api/groups/${created.body.data.id}`)

    const path = created.location

    const list = await request(server.baseUrl, '/api/groups')
    expect(list.body.data.map((group) => group.name)).toEqual(['Trips'])

    const updated = await request(server.baseUrl, path, { method: 'PATCH', body: { name: 'Holidays' } })
    expect(updated.status).toBe(200)
    expect(updated.body.data.name).toBe('Holidays')

    const removed = await request(server.baseUrl, path, { method: 'DELETE' })
    expect(removed.status).toBe(204)

    const missing = await request(server.baseUrl, path)
    expect(missing.status).toBe(404)
    expect(missing.body).toEqual({ message: 'Group not found' })
  })

  test('rejects invalid input with 400', async () => {
    const emptyName = await request(server.baseUrl, '/api/groups', { method: 'POST', body: { name: '   ' } })
    expect(emptyName.status).toBe(400)

    const missingBody = await request(server.baseUrl, '/api/groups', { method: 'POST' })
    expect(missingBody.status).toBe(400)

    const invalidId = await request(server.baseUrl, '/api/groups/abc')
    expect(invalidId.status).toBe(400)
    expect(invalidId.body).toEqual({ message: 'id must be a positive whole number' })
  })

  test('returns 409 when the group name already exists', async () => {
    await request(server.baseUrl, '/api/groups', { method: 'POST', body: { name: 'Home' } })

    const duplicate = await request(server.baseUrl, '/api/groups', { method: 'POST', body: { name: 'Home' } })

    expect(duplicate.status).toBe(409)
    expect(duplicate.body).toEqual({ message: 'A group with this name already exists' })
  })

  test('moves locations and deletes the group in one transaction', async () => {
    const home = await request(server.baseUrl, '/api/groups', { method: 'POST', body: { name: 'Home' } })
    const trips = await request(server.baseUrl, '/api/groups', { method: 'POST', body: { name: 'Trips' } })
    const homeId = home.body.data.id
    const tripsId = trips.body.data.id

    await prisma.savedLocation.create({
      data: { name: 'Sibiu', latitude: 45.7983, longitude: 24.1256, groupId: homeId },
    })

    const invalidTarget = await request(server.baseUrl, `/api/groups/${homeId}?moveTo=999`, { method: 'DELETE' })
    expect(invalidTarget.status).toBe(400)
    expect(await prisma.locationGroup.count()).toBe(2)

    const removed = await request(server.baseUrl, `/api/groups/${homeId}?moveTo=${tripsId}`, { method: 'DELETE' })
    expect(removed.status).toBe(204)

    const groups = await request(server.baseUrl, '/api/groups')
    expect(groups.body.data).toHaveLength(1)
    expect(groups.body.data[0]).toMatchObject({ name: 'Trips', locationCount: 1 })
  })
})
