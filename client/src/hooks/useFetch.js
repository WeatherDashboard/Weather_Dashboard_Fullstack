import { useEffect, useState } from 'react'
import { apiRequest } from '../api/client'

export function useFetch(path) {
  const [result, setResult] = useState({ path: null, response: null, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!path) {
      return
    }

    const controller = new AbortController()

    const fetchData = async () => {
      try {
        const response = await apiRequest(path, { signal: controller.signal })
        setResult({ path, response, error: null })
      } catch (err) {
        if (err.name !== 'AbortError') {
          setResult({ path, response: null, error: err })
        }
      }
    }

    fetchData()
    return () => controller.abort()
  }, [path, attempt])

  const isCurrent = result.path === path
  const loading = Boolean(path) && !isCurrent
  const response = isCurrent ? result.response : null
  const error = isCurrent ? result.error : null

  const retry = () => {
    setResult({ path: null, response: null, error: null })
    setAttempt((previous) => previous + 1)
  }

  const reload = () => {
    setAttempt((previous) => previous + 1)
  }

  return { response, loading, error, retry, reload }
}
