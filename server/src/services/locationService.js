import { HttpError } from '../lib/httpError.js'
import { prisma } from '../lib/prisma.js'

const locationSelect = {
  id: true,
  name: true,
  region: true,
  country: true,
  countryCode: true,
  latitude: true,
  longitude: true,
  label: true,
  groupId: true,
  group: { select: { id: true, name: true } },
  createdAt: true,
  updatedAt: true,
}

function buildWhere({ search, groupId, latitude, longitude }) {
  const where = {}

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { label: { contains: search, mode: 'insensitive' } },
      { region: { contains: search, mode: 'insensitive' } },
      { country: { contains: search, mode: 'insensitive' } },
    ]
  }

  if (groupId !== undefined) {
    where.groupId = groupId
  }

  if (latitude !== undefined) {
    where.latitude = latitude
    where.longitude = longitude
  }

  return where
}

async function findLocationOrThrow(id) {
  const location = await prisma.savedLocation.findUnique({ where: { id }, select: locationSelect })

  if (!location) {
    throw new HttpError(404, 'Location not found')
  }

  return location
}

async function ensureGroupExists(groupId) {
  if (!groupId) {
    return
  }

  const group = await prisma.locationGroup.findUnique({ where: { id: groupId } })

  if (!group) {
    throw new HttpError(400, 'groupId does not match an existing group')
  }
}

export async function listLocations(filters) {
  const where = buildWhere(filters)

  const [locations, total] = await prisma.$transaction([
    prisma.savedLocation.findMany({
      where,
      select: locationSelect,
      orderBy: [{ [filters.sort]: filters.order }, { id: 'asc' }],
      skip: (filters.page - 1) * filters.pageSize,
      take: filters.pageSize,
    }),
    prisma.savedLocation.count({ where }),
  ])

  return { locations, total }
}

export async function getLocation(id) {
  return findLocationOrThrow(id)
}

export async function createLocation(input) {
  await ensureGroupExists(input.groupId)

  const existing = await prisma.savedLocation.findUnique({
    where: { latitude_longitude: { latitude: input.latitude, longitude: input.longitude } },
  })

  if (existing) {
    throw new HttpError(409, 'This location is already in your favourites')
  }

  return prisma.savedLocation.create({ data: input, select: locationSelect })
}

export async function updateLocation(id, changes) {
  await findLocationOrThrow(id)
  await ensureGroupExists(changes.groupId)

  return prisma.savedLocation.update({ where: { id }, data: changes, select: locationSelect })
}

export async function deleteLocation(id) {
  await findLocationOrThrow(id)
  await prisma.savedLocation.delete({ where: { id } })
}
