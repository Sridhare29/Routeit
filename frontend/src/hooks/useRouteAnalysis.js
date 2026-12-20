import { useCallback, useState } from 'react'
import { analyzeRoutes } from '../api/routeApi'

export function useRouteAnalysis() {
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const analyze = useCallback(async (params) => {
    setLoading(true)
    setError('')
    try {
      const result = await analyzeRoutes(params)
      setAnalysis(result)
      return result
    } catch (err) {
      setAnalysis(null)
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  return { analysis, loading, error, analyze }
}
