const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export async function runCodeReview(repoUrl) {
  const response = await fetch(`${BASE_URL}/api/review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ repoUrl }),
  })
  if (!response.ok) {
    const text = await response.text()
    throw new Error(text || `Server error ${response.status}`)
  }
  return response.json()
}

export async function approveFix(payload) {
  const response = await fetch(`${BASE_URL}/api/review/approve-fix`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.error || `Server error ${response.status}`)
  }
  return response.json()
}
