import { apiRequest } from './client'

export const PREFERENCES_PATH = '/api/preferences'

export function updatePreferences(changes) {
  return apiRequest(PREFERENCES_PATH, { method: 'PATCH', body: changes })
}
