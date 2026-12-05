// `||` so an empty value also falls back; the trailing slash is stripped to avoid `//shows`.
const BASE_URL = (import.meta.env.VITE_TVMAZE_BASE_URL || 'https://api.tvmaze.com').replace(/\/+$/, '')

export const SHOWS_LIMIT = 20

async function request(path, signal) {
  const res = await fetch(`${BASE_URL}${path}`, { signal })

  if (!res.ok) {
    throw new Error(`Request failed with status ${res.status}`)
  }

  const data = await res.json()

  if (!Array.isArray(data)) {
    throw new Error('Unexpected response format')
  }

  return data
}

export async function fetchTopRatedShows(signal) {
  const shows = await request('/shows?page=0', signal)

  return shows
    .filter((show) => show.rating?.average != null)
    .sort((a, b) => b.rating.average - a.rating.average)
    .slice(0, SHOWS_LIMIT)
}

// Results keep the API's relevance order. Items without a show object are skipped.
export async function searchShows(query, signal) {
  const results = await request(`/search/shows?q=${encodeURIComponent(query)}`, signal)

  return results.map((result) => result?.show).filter(Boolean)
}
