import { HttpError } from '../lib/httpError.js'
import { roundCoordinate } from '../lib/coordinates.js'

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
const TIMEOUT_MS = 8000

const CURRENT_FIELDS = [
  'temperature_2m',
  'apparent_temperature',
  'relative_humidity_2m',
  'precipitation',
  'weather_code',
  'wind_speed_10m',
  'wind_direction_10m',
  'is_day',
]

const DAILY_FIELDS = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'precipitation_sum',
  'precipitation_probability_max',
  'wind_speed_10m_max',
]

const HOURLY_FIELDS = ['temperature_2m', 'weather_code', 'precipitation_probability', 'is_day']

function invalidData() {
  return new HttpError(502, 'The weather service returned data we could not read')
}

async function requestJson(url) {
  let response

  try {
    response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  } catch (error) {
    if (error.name === 'TimeoutError') {
      throw new HttpError(504, 'The weather service took too long to respond')
    }

    throw new HttpError(502, 'The weather service is not reachable')
  }

  if (response.status === 429) {
    throw new HttpError(503, 'The weather service is busy. Try again in a minute')
  }

  if (!response.ok) {
    throw new HttpError(502, 'The weather service returned an error')
  }

  try {
    return await response.json()
  } catch {
    throw invalidData()
  }
}

function isNumber(value) {
  return typeof value === 'number' && Number.isFinite(value)
}

function isSeries(value, length) {
  return Array.isArray(value) && value.length === length
}

function numberOrNull(value) {
  return isNumber(value) ? value : null
}

function toLocations(data) {
  const results = data?.results ?? []

  if (!Array.isArray(results)) {
    throw invalidData()
  }

  const locations = results
    .filter((result) => typeof result?.name === 'string' && isNumber(result.latitude) && isNumber(result.longitude))
    .map((result) => {
      const latitude = roundCoordinate(result.latitude)
      const longitude = roundCoordinate(result.longitude)

      return {
        id: `${latitude},${longitude}`,
        name: result.name,
        region: result.admin1 ?? '',
        country: result.country ?? '',
        countryCode: result.country_code ?? '',
        population: result.population ?? 0,
        latitude,
        longitude,
      }
    })

  return locations.filter(
    (location, index) => locations.findIndex((item) => item.id === location.id) === index,
  )
}

function toForecast(data) {
  const current = data?.current
  const daily = data?.daily
  const units = data?.daily_units
  const days = daily?.time
  const hourly = data?.hourly
  const hourTimes = hourly?.time

  const isValid =
    typeof current?.time === 'string' &&
    CURRENT_FIELDS.every((field) => isNumber(current[field])) &&
    Array.isArray(days) &&
    days.length > 0 &&
    DAILY_FIELDS.every((field) => isSeries(daily[field], days.length)) &&
    typeof units?.temperature_2m_max === 'string' &&
    Array.isArray(hourTimes) &&
    hourTimes.length > 0 &&
    HOURLY_FIELDS.every((field) => isSeries(hourly[field], hourTimes.length))

  if (!isValid) {
    throw invalidData()
  }

  const hours = hourTimes.map((time, index) => ({
    time,
    temperature: numberOrNull(hourly.temperature_2m[index]),
    weatherCode: hourly.weather_code[index],
    precipitationProbability: numberOrNull(hourly.precipitation_probability[index]),
    isDay: hourly.is_day[index] === 1,
  }))

  return {
    units: {
      temperature: units.temperature_2m_max,
      windSpeed: units.wind_speed_10m_max ?? 'km/h',
      precipitation: units.precipitation_sum ?? 'mm',
    },
    current: {
      time: current.time,
      temperature: current.temperature_2m,
      apparentTemperature: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      precipitation: current.precipitation,
      windSpeed: current.wind_speed_10m,
      windDirection: current.wind_direction_10m,
      weatherCode: current.weather_code,
      isDay: current.is_day === 1,
    },
    daily: days.map((date, index) => ({
      date,
      weatherCode: daily.weather_code[index],
      temperatureMax: numberOrNull(daily.temperature_2m_max[index]),
      temperatureMin: numberOrNull(daily.temperature_2m_min[index]),
      precipitationSum: numberOrNull(daily.precipitation_sum[index]),
      precipitationProbability: numberOrNull(daily.precipitation_probability_max[index]),
      windSpeedMax: numberOrNull(daily.wind_speed_10m_max[index]),
      hours: hours.filter((hour) => hour.time.startsWith(date)),
    })),
  }
}

export async function searchLocations(name) {
  const params = new URLSearchParams({ name, count: '10', language: 'en', format: 'json' })
  const data = await requestJson(`${GEOCODING_URL}?${params}`)

  return toLocations(data)
}

export async function fetchForecast({ latitude, longitude, unit }) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: CURRENT_FIELDS.join(','),
    daily: DAILY_FIELDS.join(','),
    hourly: HOURLY_FIELDS.join(','),
    timezone: 'auto',
    forecast_days: '7',
    temperature_unit: unit,
    wind_speed_unit: 'kmh',
    precipitation_unit: 'mm',
  })
  const data = await requestJson(`${FORECAST_URL}?${params}`)

  return toForecast(data)
}
