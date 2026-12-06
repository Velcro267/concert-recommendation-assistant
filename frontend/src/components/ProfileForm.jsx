
import { useState } from 'react'
import { buildProfile, profileToDraft } from '../profile'

export default function ProfileForm({
  savedProfile,
  onSave,
  disabled = false,
}) {
  const [draft, setDraft] = useState(() => profileToDraft(savedProfile))
  const [error, setError] = useState('')

  // Update only the field that the user changed.
  function handleChange(event) {
    const { name, value } = event.target

    setDraft((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      const profile = buildProfile(draft)
      await onSave(profile)
      setDraft(profileToDraft(profile))
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="panel profile-panel">
      <h2>Your Music Profile</h2>
      <p className="muted">
        Personalize your concert recommendations.
      </p>

      <form onSubmit={handleSubmit}>
        <fieldset disabled={disabled}>
          <label htmlFor="location">Location *</label>
          <input
            id="location"
            name="location"
            value={draft.location}
            onChange={handleChange}
            placeholder="Philadelphia, Pennsylvania"
            maxLength={200}
            required
          />

          <label htmlFor="favorite_artists">Favorite artists</label>
          <input
            id="favorite_artists"
            name="favorite_artists"
            value={draft.favorite_artists}
            onChange={handleChange}
            placeholder="Radiohead, The Strokes"
          />
          <small>Separate artists with commas.</small>

          <label htmlFor="favorite_genres">Favorite genres</label>
          <input
            id="favorite_genres"
            name="favorite_genres"
            value={draft.favorite_genres}
            onChange={handleChange}
            placeholder="Indie rock, Alternative rock"
          />
          <small>Separate genres with commas.</small>

          <label htmlFor="max_ticket_price">
            Maximum ticket price ($)
          </label>
          <input
            id="max_ticket_price"
            name="max_ticket_price"
            type="number"
            min="0"
            step="any"
            value={draft.max_ticket_price}
            onChange={handleChange}
            placeholder="75"
          />

          <label htmlFor="travel_radius_miles">
            Travel radius (miles)
          </label>
          <input
            id="travel_radius_miles"
            name="travel_radius_miles"
            type="number"
            min="0"
            step="any"
            value={draft.travel_radius_miles}
            onChange={handleChange}
            placeholder="25"
          />

          <label htmlFor="concert_preferences">
            Additional concert preferences
          </label>
          <textarea
            id="concert_preferences"
            name="concert_preferences"
            value={draft.concert_preferences}
            onChange={handleChange}
            maxLength={2000}
            rows={4}
            placeholder="Preferred venues, days, atmosphere, etc."
          />

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="primary-button">
            Save Profile
          </button>
        </fieldset>
      </form>
    </section>
  )
}
