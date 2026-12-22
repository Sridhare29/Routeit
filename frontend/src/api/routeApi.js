const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

async function post(path, payload) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(typeof body.detail === 'string' ? body.detail : 'Request failed')
  }
  return body
}

export const analyzeRoutes = ({ origin, destination }) =>
  post('/api/routes/analyze', { origin, destination })

export const askAboutRoutes = ({ origin, destination, question }) =>
  post('/api/routes/ask', { origin, destination, question })

export const reportPothole = ({ lat, lng }) => post('/api/potholes', { lat, lng })
