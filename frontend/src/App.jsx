
import { useEffect, useState } from 'react'
import ProfileForm from './components/ProfileForm'
import Conversation from './components/Conversation'
import { loadProfile, saveProfile } from './profile'
import {
  checkHealth,
  createSession,
  getRecommendation,
  deleteSession,
} from './api'
import './App.css'

// Recognize known Gemini failures returned as HTTP 200 responses.
function isGenerationError(response) {
  const message = response.trim().toLowerCase()

  return (
    message.startsWith("gemini's api rate limit") ||
    message.startsWith('gemini is temporarily unavailable') ||
    message.startsWith('an error occurred') ||
    message.startsWith('gemini api error')
  )
}

export default function App() {
  const [initialProfile] = useState(loadProfile)
  const [savedProfile, setSavedProfile] = useState(initialProfile.profile)

  const [notice, setNotice] = useState(
    initialProfile.profile ? 'Saved profile restored.' : ''
  )
  const [storageError, setStorageError] = useState(initialProfile.error)

  // Conversation state is kept in memory, not localStorage.
  const [sessionId, setSessionId] = useState(null)
  const [messages, setMessages] = useState([])
  const [request, setRequest] = useState('')

  const [isBusy, setIsBusy] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')
  const [backendStatus, setBackendStatus] = useState('checking')

  // Check backend availability when the application loads.
  useEffect(() => {
    let cancelled = false

    checkHealth()
      .then((data) => {
        if (!cancelled) {
          setBackendStatus(
            data.status === 'ok' ? 'online' : 'offline'
          )
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBackendStatus('offline')
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function handleCheckHealth() {
    setBackendStatus('checking')

    try {
      const data = await checkHealth()
      setBackendStatus(data.status === 'ok' ? 'online' : 'offline')
    } catch {
      setBackendStatus('offline')
    }
  }

  // A missing session may already have been removed by a server restart.
  async function removeSession(id) {
    if (!id) return

    try {
      await deleteSession(id)
    } catch (err) {
      if (err.status !== 404) {
        throw err
      }
    }
  }

  function clearConversation() {
    setSessionId(null)
    setMessages([])
    setRequest('')
    setError('')
  }

  async function handleSaveProfile(profile) {
    if (isBusy) return

    const profileChanged =
      JSON.stringify(profile) !== JSON.stringify(savedProfile)

    const hadConversation =
      sessionId !== null || messages.length > 0

    setIsBusy(true)
    setNotice('')

    try {
      // The active session contains the previous profile's system prompt.
      if (profileChanged && hadConversation) {
        await removeSession(sessionId)
        clearConversation()
      }

      try {
        saveProfile(profile)
      } catch {
        throw new Error('Unable to save your profile in browser storage.')
      }

      setSavedProfile(profile)
      setStorageError('')

      if (profileChanged && hadConversation) {
        setNotice(
          'Profile updated. A new conversation will use your updated preferences.'
        )
      } else {
        setNotice('Profile saved successfully.')
      }
    } catch (err) {
      throw new Error(err.message)
    } finally {
      setIsBusy(false)
    }
  }

  async function handleSendRequest() {
    const trimmedRequest = request.trim()

    if (
      isBusy ||
      !savedProfile ||
      !trimmedRequest ||
      trimmedRequest.length > 5000 ||
      backendStatus !== 'online'
    ) {
      return
    }

    setIsBusy(true)
    setIsGenerating(true)
    setError('')

    const userMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmedRequest,
    }

    // Show the user's message immediately.
    setMessages((previous) => [...previous, userMessage])
    setRequest('')

    let activeSessionId = sessionId

    try {
      // Create a session only for the first request.
      if (!activeSessionId) {
        const session = await createSession(savedProfile)
        activeSessionId = session.session_id

        if (!activeSessionId) {
          throw new Error('The backend did not return a session ID.')
        }

        setSessionId(activeSessionId)
      }

      // Reuse the session for all subsequent requests.
      const result = await getRecommendation(
        activeSessionId,
        trimmedRequest
      )

      if (
        typeof result.response !== 'string' ||
        !result.response.trim()
      ) {
        throw new Error('The assistant returned an empty response.')
      }

      if (isGenerationError(result.response)) {
        throw new Error(result.response)
      }

      const assistantMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: result.response,
        searchCalls: result.search_calls,
        detailCalls: result.detail_calls,
      }

      setMessages((previous) => [...previous, assistantMessage])
    } catch (err) {
      // Restore the request so the user can retry manually.
      setRequest(trimmedRequest)

      // Remove the unsuccessful turn from the displayed conversation.
      setMessages((previous) =>
        previous.filter((message) => message.id !== userMessage.id)
      )

      if (err.status === 404) {
        setSessionId(null)
        setMessages([])
        setError(
          'The previous session no longer exists. Your request has been restored. Send it again to start a new conversation.'
        )
      } else {
        setError(err.message)

        if (err.message.startsWith('Unable to connect to the backend')) {
          setBackendStatus('offline')
        }
      }
    } finally {
      setIsGenerating(false)
      setIsBusy(false)
    }
  }

  async function handleNewConversation() {
    if (isBusy) return

    setIsBusy(true)
    setError('')

    try {
      await removeSession(sessionId)
      clearConversation()
      setNotice('New conversation started. Your saved profile is unchanged.')
    } catch (err) {
      setError(
        `Unable to reset the conversation: ${err.message}`
      )
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <main className="app">
      <header className="app-header">
        <h1>Personalized Concert Recommendation Assistant</h1>
        <p>
          Discover upcoming concerts based on your musical interests,
          location, budget, and preferences.
        </p>
      </header>

      <div className="app-layout">
        <div>
          <ProfileForm
            savedProfile={savedProfile}
            onSave={handleSaveProfile}
            disabled={isBusy}
          />

          {notice && (
            <p className="success-message" role="status">
              {notice}
            </p>
          )}

          {storageError && (
            <p className="error-message" role="alert">
              {storageError}
            </p>
          )}
        </div>

        <Conversation
          messages={messages}
          request={request}
          onRequestChange={setRequest}
          onSubmit={handleSendRequest}
          onNewConversation={handleNewConversation}
          hasProfile={savedProfile !== null}
          hasSession={sessionId !== null}
          isBusy={isBusy}
          isGenerating={isGenerating}
          error={error}
          backendStatus={backendStatus}
          onCheckHealth={handleCheckHealth}
        />
      </div>
    </main>
  )
}
