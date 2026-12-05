
const API_BASE_URL = 'http://127.0.0.1:8000'

// Shared helper for sending requests to the FastAPI backend.
async function apiRequest(endpoint, options = {}) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, options)
  } catch {
    throw new Error(
      'Unable to connect to the backend. Make sure the FastAPI server is running.'
    )
  }

  const data = await response.json().catch(() => null)

  // Handle HTTP errors, including FastAPI validation errors.
  if (!response.ok) {
    let message = `Request failed (HTTP ${response.status}).`

    if (typeof data?.detail === 'string') {
      message = data.detail
    } else if (Array.isArray(data?.detail)) {
      message = data.detail
        .map((error) => error.msg)
        .join('; ')
    }

    const error = new Error(message)
    error.status = response.status
    throw error
  }

  if (data === null) {
    throw new Error('The backend returned an invalid response.')
  }

  return data
}

// Check whether the backend is available.
export function checkHealth() {
  return apiRequest('/health')
}

// Create an assistant session using the saved user profile.
export function createSession(profile) {
  return apiRequest('/sessions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(profile),
  })
}

// Submit a request or follow-up to an existing session.
export function getRecommendation(sessionId, request) {
  return apiRequest('/recommend', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      session_id: sessionId,
      request: request,
    }),
  })
}

// Delete a session when starting a new conversation.
export function deleteSession(sessionId) {
  return apiRequest(`/sessions/${encodeURIComponent(sessionId)}`, {
    method: 'DELETE',
  })
}
