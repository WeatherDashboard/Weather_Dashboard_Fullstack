import { Router } from 'express'
import { searchLocations } from '../services/openMeteo.js'
import { getForecast } from '../services/weatherService.js'
import { readForecastQuery, readSearchQuery } from '../validation/weather.js'

export const weatherRouter = Router()

weatherRouter.get('/search', async (req, res) => {
  const { name } = readSearchQuery(req.query)
  const locations = await searchLocations(name)
  res.json({ data: locations })
})

weatherRouter.get('/forecast', async (req, res) => {
  const query = readForecastQuery(req.query)
  const forecast = await getForecast(query)
  res.json({ data: forecast })
})
