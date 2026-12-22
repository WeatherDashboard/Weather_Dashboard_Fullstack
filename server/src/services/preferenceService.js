import { HttpError } from '../lib/httpError.js'
import { prisma } from '../lib/prisma.js'

const preferenceSelect = {
  id: true,
  unit: true,
  defaultLocationId: true,
  defaultLocation: {
    select: {
      id: true,
      name: true,
      region: true,
      country: true,
      countryCode: true,
      latitude: true,
      longitude: true,
      label: true,
    },
  },
  updatedAt: true,
}

async function findOrCreatePreferences() {
  const existing = await prisma.weatherPreference.findFirst({
    select: preferenceSelect,
    orderBy: { id: 'asc' },
  })

  if (existing) {
    return existing
  }

  return prisma.weatherPreference.create({ data: {}, select: preferenceSelect })
}

export async function getPreferences() {
  return findOrCreatePreferences()
}

export async function updatePreferences(changes) {
  const current = await findOrCreatePreferences()

  if (changes.defaultLocationId) {
    const location = await prisma.savedLocation.findUnique({
      where: { id: changes.defaultLocationId },
    })

    if (!location) {
      throw new HttpError(400, 'defaultLocationId does not match a saved location')
    }
  }

  return prisma.weatherPreference.update({
    where: { id: current.id },
    data: changes,
    select: preferenceSelect,
  })
}
