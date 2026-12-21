import { Router } from 'express'
import {
  createLocation,
  deleteLocation,
  getLocation,
  listLocations,
  updateLocation,
} from '../services/locationService.js'
import { parseId } from '../validation/common.js'
import { readLocationChanges, readLocationQuery, readNewLocation } from '../validation/locations.js'

export const locationsRouter = Router()

locationsRouter.get('/', async (req, res) => {
  const filters = readLocationQuery(req.query)
  const { locations, total } = await listLocations(filters)
  res.json({ data: locations, page: filters.page, pageSize: filters.pageSize, total })
})

locationsRouter.post('/', async (req, res) => {
  const input = readNewLocation(req.body)
  const location = await createLocation(input)
  res.status(201).location(`/api/locations/${location.id}`).json({ data: location })
})

locationsRouter.get('/:id', async (req, res) => {
  const id = parseId(req.params.id)
  const location = await getLocation(id)
  res.json({ data: location })
})

locationsRouter.patch('/:id', async (req, res) => {
  const id = parseId(req.params.id)
  const changes = readLocationChanges(req.body)
  const location = await updateLocation(id, changes)
  res.json({ data: location })
})

locationsRouter.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id)
  await deleteLocation(id)
  res.status(204).end()
})
