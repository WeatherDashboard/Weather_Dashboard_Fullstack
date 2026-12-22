const dayFormatter = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

const clockFormatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
})

const WIND_DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']

export function formatTemperature(value, unitSymbol) {
  return `${Math.round(value)}${unitSymbol}`
}

export function formatAmount(value, unitSymbol) {
  return `${value} ${unitSymbol}`
}

export function formatWindSpeed(value, unitSymbol) {
  return `${Math.round(value)} ${unitSymbol}`
}

export function formatWindDirection(degrees) {
  return WIND_DIRECTIONS[Math.round(degrees / 45) % 8]
}

export function formatProbability(value) {
  return value === null || value === undefined ? 'Chance unknown' : `${value}% chance`
}

export function formatDay(date, index) {
  if (index === 0) {
    return 'Today'
  }

  return dayFormatter.format(new Date(`${date}T12:00:00`))
}

export function formatLocalTime(isoTime) {
  return isoTime.slice(11, 16)
}

export function formatClockTime(isoDate) {
  return clockFormatter.format(new Date(isoDate))
}

export function formatPopulation(population) {
  return population ? `Population ${population.toLocaleString('en-GB')}` : ''
}

export function formatRegion(location) {
  return [location.region, location.country]
    .filter((part) => part && part !== location.name)
    .join(', ')
}

export function formatCoordinates(location) {
  return `${location.latitude.toFixed(2)}, ${location.longitude.toFixed(2)}`
}
