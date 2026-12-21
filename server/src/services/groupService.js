import { HttpError } from '../lib/httpError.js'
import { prisma } from '../lib/prisma.js'

const groupSelect = {
  id: true,
  name: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { locations: true } },
}

function toGroup(group) {
  return {
    id: group.id,
    name: group.name,
    locationCount: group._count.locations,
    createdAt: group.createdAt,
    updatedAt: group.updatedAt,
  }
}

async function findGroupOrThrow(id, client = prisma) {
  const group = await client.locationGroup.findUnique({ where: { id }, select: groupSelect })

  if (!group) {
    throw new HttpError(404, 'Group not found')
  }

  return group
}

async function ensureNameIsFree(name, currentId) {
  const existing = await prisma.locationGroup.findUnique({ where: { name } })

  if (existing && existing.id !== currentId) {
    throw new HttpError(409, 'A group with this name already exists')
  }
}

export async function listGroups() {
  const groups = await prisma.locationGroup.findMany({
    select: groupSelect,
    orderBy: { name: 'asc' },
  })

  return groups.map(toGroup)
}

export async function getGroup(id) {
  return toGroup(await findGroupOrThrow(id))
}

export async function createGroup({ name }) {
  await ensureNameIsFree(name)

  const group = await prisma.locationGroup.create({ data: { name }, select: groupSelect })

  return toGroup(group)
}

export async function updateGroup(id, { name }) {
  await findGroupOrThrow(id)
  await ensureNameIsFree(name, id)

  const group = await prisma.locationGroup.update({
    where: { id },
    data: { name },
    select: groupSelect,
  })

  return toGroup(group)
}

export async function deleteGroup(id, moveTo) {
  await prisma.$transaction(async (tx) => {
    await findGroupOrThrow(id, tx)

    if (moveTo) {
      const target = await tx.locationGroup.findUnique({ where: { id: moveTo } })

      if (!target) {
        throw new HttpError(400, 'moveTo does not match an existing group')
      }

      await tx.savedLocation.updateMany({ where: { groupId: id }, data: { groupId: moveTo } })
    }

    await tx.locationGroup.delete({ where: { id } })
  })
}
