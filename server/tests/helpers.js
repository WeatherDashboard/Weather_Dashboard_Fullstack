import { once } from 'node:events'
import { createApp } from '../src/app.js'
import { prisma } from '../src/lib/prisma.js'

export async function resetDatabase() {
  await prisma.$executeRaw`TRUNCATE TABLE forecast_cache, weather_preferences, saved_locations, location_groups RESTART IDENTITY CASCADE`
}

export async function startServer() {
  const server = createApp().listen(0)
  await once(server, 'listening')

  const { port } = server.address()

  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  }
}

export async function request(baseUrl, path, { method = 'GET', body } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await response.text()

  return {
    status: response.status,
    location: response.headers.get('location'),
    body: text ? JSON.parse(text) : null,
  }
}

export const sibiu = {
  name: 'Sibiu',
  region: 'Sibiu',
  country: 'Romania',
  countryCode: 'RO',
  latitude: 45.79833,
  longitude: 24.12558,
}
