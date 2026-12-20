const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

export async function analyzeRoutes({ origin, destination }) {
  const response = await fetch(`${BASE_URL}/api/routes/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ origin, destination }),
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(
      typeof body.detail === 'string' ? body.detail : 'Could not analyze routes',
    )
  }
  return body
}
