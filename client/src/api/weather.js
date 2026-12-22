export function searchPath(name) {
  return `/api/weather/search?${new URLSearchParams({ name })}`
}

export function forecastPath(location, unit) {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    unit,
  })

  return `/api/weather/forecast?${params}`
}
