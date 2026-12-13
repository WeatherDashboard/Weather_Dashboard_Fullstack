import weatherCodes from '../data/weatherCodes.json'

const UNKNOWN_WEATHER = { label: 'Unknown conditions', type: 'unknown' }

export function getWeatherInfo(code) {
  return weatherCodes[code] ?? UNKNOWN_WEATHER
}
