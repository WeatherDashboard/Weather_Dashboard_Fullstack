const UNREACHABLE_MESSAGE = 'The server is not reachable. Check that the API is running.'

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiRequest(path, { method = 'GET', body, signal } = {}) {
  let response

  try {
    response = await fetch(path, {
      method,
      signal,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error
    }

    throw new ApiError(0, UNREACHABLE_MESSAGE)
  }

  if (response.status === 204) {
    return null
  }

  const result = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(response.status, result?.message ?? UNREACHABLE_MESSAGE)
  }

  return result
}
