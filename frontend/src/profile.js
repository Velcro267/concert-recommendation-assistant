
const STORAGE_KEY = 'concert_assistant_profile'

// Convert a saved profile into editable form fields.
export function profileToDraft(profile = null) {
  return {
    location: profile?.location ?? '',
    favorite_artists: profile?.favorite_artists.join(', ') ?? '',
    favorite_genres: profile?.favorite_genres.join(', ') ?? '',
    max_ticket_price: profile?.max_ticket_price?.toString() ?? '',
    travel_radius_miles: profile?.travel_radius_miles?.toString() ?? '',
    concert_preferences: profile?.concert_preferences ?? '',
  }
}

// Convert comma-separated input into an array of nonempty strings.
function parseList(value) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

// Preserve blank numeric fields as null instead of zero.
function parseNumber(value) {
  return value.trim() === '' ? null : Number(value)
}

// Validate a profile against the backend's schema.
function validateProfile(profile) {
  if (
    typeof profile.location !== 'string' ||
    !profile.location.trim() ||
    profile.location.length > 200
  ) {
    throw new Error('Enter a location between 1 and 200 characters.')
  }

  for (const field of ['favorite_artists', 'favorite_genres']) {
    if (
      !Array.isArray(profile[field]) ||
      !profile[field].every((item) => typeof item === 'string')
    ) {
      throw new Error('Artists and genres must contain valid text values.')
    }
  }

  const budget = profile.max_ticket_price
  if (budget !== null && (!Number.isFinite(budget) || budget < 0)) {
    throw new Error('Maximum ticket price must be zero or greater.')
  }

  const radius = profile.travel_radius_miles
  if (radius !== null && (!Number.isFinite(radius) || radius <= 0)) {
    throw new Error('Travel radius must be greater than zero.')
  }

  if (
    typeof profile.concert_preferences !== 'string' ||
    profile.concert_preferences.length > 2000
  ) {
    throw new Error('Concert preferences cannot exceed 2000 characters.')
  }
}

// Convert form input into the format expected by FastAPI.
export function buildProfile(draft) {
  const profile = {
    location: draft.location.trim(),
    favorite_artists: parseList(draft.favorite_artists),
    favorite_genres: parseList(draft.favorite_genres),
    max_ticket_price: parseNumber(draft.max_ticket_price),
    travel_radius_miles: parseNumber(draft.travel_radius_miles),
    concert_preferences: draft.concert_preferences.trim(),
  }

  validateProfile(profile)
  return profile
}

// Restore the saved profile when the application loads.
export function loadProfile() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored === null) {
      return { profile: null, error: '' }
    }

    const profile = JSON.parse(stored)
    validateProfile(profile)

    return {
      profile: buildProfile(profileToDraft(profile)),
      error: '',
    }
  } catch {
    return {
      profile: null,
      error: 'Unable to restore the saved profile. Please enter and save it again.',
    }
  }
}

// Persist the validated profile in the browser.
export function saveProfile(profile) {
  validateProfile(profile)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
}
