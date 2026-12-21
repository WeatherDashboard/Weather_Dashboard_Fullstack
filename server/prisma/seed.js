import { prisma } from '../src/lib/prisma.js'

const demoLocations = [
  { name: 'Sibiu', region: 'Sibiu', country: 'Romania', countryCode: 'RO', latitude: 45.7983, longitude: 24.1256, label: 'Home', group: 'Home' },
  { name: 'Bucharest', region: 'Bucureşti', country: 'Romania', countryCode: 'RO', latitude: 44.4323, longitude: 26.1063, label: null, group: 'Home' },
  { name: 'Cluj-Napoca', region: 'Cluj', country: 'Romania', countryCode: 'RO', latitude: 46.7667, longitude: 23.6, label: 'University trip', group: 'Trips' },
  { name: 'Vienna', region: 'Vienna', country: 'Austria', countryCode: 'AT', latitude: 48.2085, longitude: 16.3721, label: null, group: 'Trips' },
  { name: 'London', region: 'England', country: 'United Kingdom', countryCode: 'GB', latitude: 51.5085, longitude: -0.1257, label: null, group: null },
]

async function seed() {
  await prisma.$transaction(async (tx) => {
    await tx.forecastCache.deleteMany()
    await tx.weatherPreference.deleteMany()
    await tx.savedLocation.deleteMany()
    await tx.locationGroup.deleteMany()

    const home = await tx.locationGroup.create({ data: { name: 'Home' } })
    const trips = await tx.locationGroup.create({ data: { name: 'Trips' } })
    const groupIds = { Home: home.id, Trips: trips.id }

    const saved = []

    for (const { group, ...location } of demoLocations) {
      const created = await tx.savedLocation.create({
        data: { ...location, groupId: group ? groupIds[group] : null },
      })
      saved.push(created)
    }

    await tx.weatherPreference.create({
      data: { unit: 'celsius', defaultLocationId: saved[0].id },
    })
  })

  const counts = {
    groups: await prisma.locationGroup.count(),
    locations: await prisma.savedLocation.count(),
    preferences: await prisma.weatherPreference.count(),
  }

  console.log('Seed finished:', counts)
}

try {
  await seed()
} finally {
  await prisma.$disconnect()
}
