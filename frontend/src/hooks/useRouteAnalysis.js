import { useCallback, useState } from 'react'
import { analyzeRoutes, askAboutRoutes } from '../api/routeApi'

export function useRouteAnalysis() {
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = useCallback(async (request, { keepOnError = false } = {}) => {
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

  const analyze = useCallback((params) => run(() => analyzeRoutes(params)), [run])

  // Re-fetches live data and answers a question; keeps the current routes if it fails.
  const ask = useCallback(
    (params) => run(() => askAboutRoutes(params), { keepOnError: true }),
    [run],
  )

  return { analysis, loading, error, analyze, ask }
}
