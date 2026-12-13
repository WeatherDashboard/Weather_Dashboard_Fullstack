import { useEffect, useState } from 'react'

export function useFetch(url) {
  const [result, setResult] = useState({ url: null, data: null, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!url) {
      return
    }

    const controller = new AbortController()

    const fetchData = async () => {
      try {
        const response = await fetch(url, { signal: controller.signal })

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }

        const data = await response.json()
        setResult({ url, data, error: null })
      } catch (err) {
        if (err.name !== 'AbortError') {
          setResult({ url, data: null, error: err.message })
        }
      }
    }

    fetchData()
    return () => controller.abort()
  }, [url, attempt])

  const isCurrent = result.url === url
  const loading = Boolean(url) && !isCurrent
  const data = isCurrent ? result.data : null
  const error = isCurrent ? result.error : null

  const retry = () => {
    setResult({ url: null, data: null, error: null })
    setAttempt((previous) => previous + 1)
  }

  return { data, loading, error, retry }
}
