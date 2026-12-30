export const geocodingResponse = {
  results: [
    { name: 'Springfield', admin1: 'Illinois', country: 'United States', country_code: 'US', population: 114394, latitude: 39.80172, longitude: -89.64371 },
    { name: 'Springfield', admin1: 'Illinois', country: 'United States', country_code: 'US', population: 114394, latitude: 39.80171, longitude: -89.64369 },
    { name: 'Springfield', admin1: 'Missouri', country: 'United States', country_code: 'US', population: 169176, latitude: 37.21533, longitude: -93.29824 },
  ],
}

export const forecastResponse = {
  current: {
    time: '2026-12-13T10:00',
    temperature_2m: 3.4,
    apparent_temperature: 0.9,
    relative_humidity_2m: 81,
    precipitation: 0,
    weather_code: 3,
    wind_speed_10m: 9.7,
    wind_direction_10m: 240,
    is_day: 1,
  },
  daily_units: {
    temperature_2m_max: '°C',
    precipitation_sum: 'mm',
    wind_speed_10m_max: 'km/h',
  },
  daily: {
    time: ['2026-12-13', '2026-12-14'],
    weather_code: [3, 61],
    temperature_2m_max: [5.1, 6.3],
    temperature_2m_min: [-1.2, 0.4],
    precipitation_sum: [0, 4.2],
    precipitation_probability_max: [10, null],
    wind_speed_10m_max: [14.4, 21.6],
  },
  hourly: {
    time: ['2026-12-13T10:00', '2026-12-13T11:00', '2026-12-14T00:00', '2026-12-14T01:00'],
    temperature_2m: [3.4, 4.1, 1.2, 0.8],
    weather_code: [3, 3, 61, 61],
    precipitation_probability: [5, 10, 80, null],
    is_day: [1, 1, 0, 0],
  },
}

export function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}
