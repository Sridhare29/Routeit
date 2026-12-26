import { useCallback, useState } from 'react'
import { analyzeRoutes, askAboutRoutes } from '../api/routeApi'

export function useRouteAnalysis() {
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const runRequest = useCallback(async (request, { keepOnError = false } = {}) => {
    setLoading(true)
    setError('')
    try {
      const result = await request()
      setAnalysis(result.analysis ?? result)
      return result
    } catch (err) {
      if (!keepOnError) setAnalysis(null)
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const analyze = useCallback(
    (params) => runRequest(() => analyzeRoutes(params)),
    [runRequest],
  )

  // Re-fetches live data and answers a question; keeps the current routes if it fails.
  const ask = useCallback(
    (params) => runRequest(() => askAboutRoutes(params), { keepOnError: true }),
    [runRequest],
  )

  return { analysis, loading, error, analyze, ask }
}
