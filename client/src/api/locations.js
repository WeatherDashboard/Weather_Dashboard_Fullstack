import { apiRequest } from './client'

export function locationsPath(filters = {}) {
  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value))
    }
  }

  const query = params.toString()
  return query ? `/api/locations?${query}` : '/api/locations'
}

export function createLocation(location) {
  return apiRequest('/api/locations', {
    method: 'POST',
    body: {
      name: location.name,
      region: location.region,
      country: location.country,
      countryCode: location.countryCode,
      latitude: location.latitude,
      longitude: location.longitude,
    },
  })
}

export function updateLocation(id, changes) {
  return apiRequest(`/api/locations/${id}`, { method: 'PATCH', body: changes })
}

export function deleteLocation(id) {
  return apiRequest(`/api/locations/${id}`, { method: 'DELETE' })
}
