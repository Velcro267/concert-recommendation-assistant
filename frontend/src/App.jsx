
import { useState } from 'react'
import ProfileForm from './components/ProfileForm'
import { loadProfile, saveProfile } from './profile'
import './App.css'

export default function App() {
  // Restore the saved profile once during initialization.
  const [initialProfile] = useState(loadProfile)
  const [savedProfile, setSavedProfile] = useState(initialProfile.profile)

  const [notice, setNotice] = useState(
    initialProfile.profile ? 'Saved profile restored.' : ''
  )

  const [storageError, setStorageError] = useState(initialProfile.error)

  function handleSaveProfile(profile) {
    try {
      saveProfile(profile)
    } catch {
      throw new Error('Unable to save your profile in browser storage.')
    }

    setSavedProfile(profile)
    setNotice('Profile saved successfully.')
    setStorageError('')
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

        <section className="panel conversation-panel">
          <h2>Concert Recommendations</h2>

          {savedProfile ? (
            <p className="muted">
              Your profile is ready. The recommendation interface
              will be implemented next.
            </p>
          ) : (
            <p className="muted">
              Save your music profile to get started.
            </p>
          )}
        </section>
      </div>
    </main>
  )
}
