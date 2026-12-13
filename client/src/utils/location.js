export function createWeatherPath(location) {
  const params = new URLSearchParams({ name: location.name })

  if (location.region) {
    params.set('region', location.region)
  }

  if (location.country) {
    params.set('country', location.country)
  }

  if (location.countryCode) {
    params.set('countryCode', location.countryCode)
  }

  return `/weather/${location.latitude}/${location.longitude}?${params}`
}

export function isValidLocation(value) {
  return (
    typeof value?.id === 'string' &&
    typeof value.name === 'string' &&
    Number.isFinite(value.latitude) &&
    Number.isFinite(value.longitude)
  )
}

export function parseLocation(latitudeParam, longitudeParam, searchParams) {
  const latitude = Number(latitudeParam)
  const longitude = Number(longitudeParam)

  const isValid =
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180

  if (!isValid) {
    return null
  }

  return {
    id: `${latitude},${longitude}`,
    name: searchParams.get('name') || 'Selected location',
    region: searchParams.get('region') ?? '',
    country: searchParams.get('country') ?? '',
    countryCode: searchParams.get('countryCode') ?? '',
    population: 0,
    latitude,
    longitude,
  }
}
