// `||` so an empty value also falls back; the trailing slash is stripped to avoid `//shows`.
const BASE_URL = (import.meta.env.VITE_TVMAZE_BASE_URL || 'https://api.tvmaze.com').replace(/\/+$/, '')

export const SHOWS_LIMIT = 20

export const CAST_LIMIT = 10

async function getJson(path, signal) {
  const res = await fetch(`${BASE_URL}${path}`, { signal })

  if (!res.ok) {
    throw new Error(`Request failed with status ${res.status}`)
  }

  return res.json()
}

async function request(path, signal) {
  const data = await getJson(path, signal)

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

// Seasons and cast are not part of the list data, so they come from one embedded request.
export async function fetchShowDetails(id, signal) {
  const data = await getJson(`/shows/${id}?embed[]=seasons&embed[]=cast`, signal)

  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Unexpected response format')
  }

  const seasons = Array.isArray(data._embedded?.seasons) ? data._embedded.seasons : []
  const cast = Array.isArray(data._embedded?.cast) ? data._embedded.cast : []

  return {
    seasonsCount: seasons.length,
    cast: cast
      .filter((member) => member?.person?.name)
      .slice(0, CAST_LIMIT)
      .map((member) => ({
        id: member.person.id,
        actor: member.person.name,
        character: member.character?.name || null,
      })),
  }
}
