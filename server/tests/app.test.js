import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { prisma } from '../src/lib/prisma.js'
import { request, startServer } from './helpers.js'

let server

beforeAll(async () => {
  server = await startServer()
})

afterAll(async () => {
  await server.close()
  await prisma.$disconnect()
})

describe('app', () => {
  test('reports a healthy API', async () => {
    const response = await request(server.baseUrl, '/api/health')

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ data: { status: 'ok' } })
  })

  test('returns 404 for an unknown API route', async () => {
    const response = await request(server.baseUrl, '/api/unknown')

    expect(response.status).toBe(404)
    expect(response.body).toEqual({ message: 'Route not found' })
  })

  test('returns 400 for a malformed JSON body', async () => {
    const response = await fetch(`${server.baseUrl}/api/groups`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"name":',
    })

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ message: 'The request body must be valid JSON' })
  })
})
