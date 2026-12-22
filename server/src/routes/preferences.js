import { Router } from 'express'
import { getPreferences, updatePreferences } from '../services/preferenceService.js'
import { readPreferenceChanges } from '../validation/preferences.js'

export const preferencesRouter = Router()

preferencesRouter.get('/', async (req, res) => {
  const preferences = await getPreferences()
  res.json({ data: preferences })
})

preferencesRouter.patch('/', async (req, res) => {
  const changes = readPreferenceChanges(req.body)
  const preferences = await updatePreferences(changes)
  res.json({ data: preferences })
})
