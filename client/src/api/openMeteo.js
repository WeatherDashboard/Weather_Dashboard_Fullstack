const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'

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

export function buildSearchUrl(name) {
  const params = new URLSearchParams({
    name,
    count: '10',
    language: 'en',
    format: 'json',
  })

  return `${GEOCODING_URL}?${params}`
}

export function buildForecastUrl(location, unit) {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: CURRENT_FIELDS.join(','),
    daily: DAILY_FIELDS.join(','),
    timezone: 'auto',
    forecast_days: '7',
    temperature_unit: unit,
    wind_speed_unit: 'kmh',
    precipitation_unit: 'mm',
  })

  return `${FORECAST_URL}?${params}`
}

export function toLocations(data) {
  const locations = (data.results ?? []).map((result) => ({
    id: `${result.latitude},${result.longitude}`,
    name: result.name,
    region: result.admin1 ?? '',
    country: result.country ?? '',
    countryCode: result.country_code ?? '',
    population: result.population ?? 0,
    latitude: result.latitude,
    longitude: result.longitude,
  }))

  return locations.filter(
    (location, index) => locations.findIndex((item) => item.id === location.id) === index,
  )
}

export function toForecast(data) {
  return {
    units: {
      temperature: data.daily_units.temperature_2m_max,
      windSpeed: data.daily_units.wind_speed_10m_max,
      precipitation: data.daily_units.precipitation_sum,
    },
    current: {
      time: data.current.time,
      temperature: data.current.temperature_2m,
      apparentTemperature: data.current.apparent_temperature,
      humidity: data.current.relative_humidity_2m,
      precipitation: data.current.precipitation,
      windSpeed: data.current.wind_speed_10m,
      windDirection: data.current.wind_direction_10m,
      weatherCode: data.current.weather_code,
      isDay: data.current.is_day === 1,
    },
    daily: data.daily.time.map((date, index) => ({
      date,
      weatherCode: data.daily.weather_code[index],
      temperatureMax: data.daily.temperature_2m_max[index],
      temperatureMin: data.daily.temperature_2m_min[index],
      precipitationSum: data.daily.precipitation_sum[index],
      precipitationProbability: data.daily.precipitation_probability_max[index],
      windSpeedMax: data.daily.wind_speed_10m_max[index],
    })),
  }
}
