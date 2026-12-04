// `||` so an empty value also falls back; the trailing slash is stripped to avoid `//shows`.
const BASE_URL = (import.meta.env.VITE_TVMAZE_BASE_URL || 'https://api.tvmaze.com').replace(/\/+$/, '')

export const SHOWS_LIMIT = 20

export async function fetchTopRatedShows(signal) {
  const res = await fetch(`${BASE_URL}/shows?page=0`, { signal })

  if (!res.ok) {
    throw new Error(`Request failed with status ${res.status}`)
  }

  const shows = await res.json()

  if (!Array.isArray(shows)) {
    throw new Error('Unexpected response format')
  }

  return shows
    .filter((show) => show.rating?.average != null)
    .sort((a, b) => b.rating.average - a.rating.average)
    .slice(0, SHOWS_LIMIT)
}
