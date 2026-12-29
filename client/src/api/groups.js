import { apiRequest } from './client'

export const GROUPS_PATH = '/api/groups'

export function createGroup(name) {
  return apiRequest(GROUPS_PATH, { method: 'POST', body: { name } })
}

export function renameGroup(id, name) {
  return apiRequest(`${GROUPS_PATH}/${id}`, { method: 'PATCH', body: { name } })
}

export function deleteGroup(id, moveTo) {
  const query = moveTo ? `?${new URLSearchParams({ moveTo: String(moveTo) })}` : ''
  return apiRequest(`${GROUPS_PATH}/${id}${query}`, { method: 'DELETE' })
}
