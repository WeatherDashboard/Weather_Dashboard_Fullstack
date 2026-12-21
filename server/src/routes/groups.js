import { Router } from 'express'
import { createGroup, deleteGroup, getGroup, listGroups, updateGroup } from '../services/groupService.js'
import { parseId } from '../validation/common.js'
import { readDeleteOptions, readGroupInput } from '../validation/groups.js'

export const groupsRouter = Router()

groupsRouter.get('/', async (req, res) => {
  const groups = await listGroups()
  res.json({ data: groups })
})

groupsRouter.post('/', async (req, res) => {
  const input = readGroupInput(req.body)
  const group = await createGroup(input)
  res.status(201).location(`/api/groups/${group.id}`).json({ data: group })
})

groupsRouter.get('/:id', async (req, res) => {
  const id = parseId(req.params.id)
  const group = await getGroup(id)
  res.json({ data: group })
})

groupsRouter.patch('/:id', async (req, res) => {
  const id = parseId(req.params.id)
  const input = readGroupInput(req.body)
  const group = await updateGroup(id, input)
  res.json({ data: group })
})

groupsRouter.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id)
  const { moveTo } = readDeleteOptions(req.query, id)
  await deleteGroup(id, moveTo)
  res.status(204).end()
})
