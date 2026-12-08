import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// The module reads VITE_TVMAZE_BASE_URL, so it is re-imported after each env stub.
async function loadApi() {
  vi.resetModules()
  return import('./tvmaze.js')
}

function stubFetch(body, init = { ok: true, status: 200 }) {
  const fetchMock = vi.fn().mockResolvedValue({ ...init, json: () => Promise.resolve(body) })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

beforeEach(() => {
  vi.unstubAllEnvs()
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('fetchTopRatedShows', () => {
  it.each([
    ['unset', undefined, 'https://api.tvmaze.com/shows?page=0'],
    ['empty', '', 'https://api.tvmaze.com/shows?page=0'],
    ['with trailing slash', 'https://example.com/api/', 'https://example.com/api/shows?page=0'],
    ['without trailing slash', 'https://example.com/api', 'https://example.com/api/shows?page=0'],
  ])('builds the request URL when VITE_TVMAZE_BASE_URL is %s', async (_, value, expected) => {
    if (value !== undefined) vi.stubEnv('VITE_TVMAZE_BASE_URL', value)
    const fetchMock = stubFetch([])
    const { fetchTopRatedShows } = await loadApi()

    await fetchTopRatedShows()

    expect(fetchMock).toHaveBeenCalledWith(expected, expect.anything())
  })

  it('rejects with a clear message when the response body is not an array', async () => {
    stubFetch({ message: 'Something went wrong' })
    const { fetchTopRatedShows } = await loadApi()

    await expect(fetchTopRatedShows()).rejects.toThrow('Unexpected response format')
  })
})

describe('searchShows', () => {
  it('encodes the query in the search URL', async () => {
    const fetchMock = stubFetch([])
    const { searchShows } = await loadApi()

    await searchShows('the office')

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.tvmaze.com/search/shows?q=the%20office',
      expect.anything(),
    )
  })

  it('returns the shows in the API order', async () => {
    stubFetch([
      { score: 0.9, show: { id: 2, name: 'B' } },
      { score: 0.5, show: { id: 1, name: 'A' } },
    ])
    const { searchShows } = await loadApi()

    await expect(searchShows('x')).resolves.toEqual([
      { id: 2, name: 'B' },
      { id: 1, name: 'A' },
    ])
  })

  it('skips results without a show object', async () => {
    stubFetch([{ score: 1 }, null, { score: 0.5, show: { id: 1, name: 'A' } }])
    const { searchShows } = await loadApi()

    await expect(searchShows('x')).resolves.toEqual([{ id: 1, name: 'A' }])
  })
})

describe('fetchShowDetails', () => {
  it('requests seasons and cast embedded in the show', async () => {
    const fetchMock = stubFetch({ id: 7, _embedded: { seasons: [], cast: [] } })
    const { fetchShowDetails } = await loadApi()

    await fetchShowDetails(7)

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.tvmaze.com/shows/7?embed[]=seasons&embed[]=cast',
      expect.anything(),
    )
  })

  it('returns the season count and the first 10 cast members', async () => {
    const cast = Array.from({ length: 12 }, (_, i) => ({
      person: { id: i, name: `Actor ${i}` },
      character: { name: `Role ${i}` },
    }))
    cast.splice(1, 0, { person: { id: 99, name: '' }, character: { name: 'Nobody' } })
    cast[2].character = null
    stubFetch({ id: 7, _embedded: { seasons: [{ id: 1 }, { id: 2 }, { id: 3 }], cast } })
    const { fetchShowDetails } = await loadApi()

    const details = await fetchShowDetails(7)

    expect(details.seasonsCount).toBe(3)
    expect(details.cast).toHaveLength(10)
    expect(details.cast[0]).toEqual({ id: 0, actor: 'Actor 0', character: 'Role 0' })
    expect(details.cast[1]).toEqual({ id: 1, actor: 'Actor 1', character: null })
    expect(details.cast.some((member) => member.id === 99)).toBe(false)
  })

  it('returns empty data when nothing is embedded', async () => {
    stubFetch({ id: 7 })
    const { fetchShowDetails } = await loadApi()

    await expect(fetchShowDetails(7)).resolves.toEqual({ seasonsCount: 0, cast: [] })
  })

  it('rejects when the API responds with an error status', async () => {
    stubFetch(null, { ok: false, status: 404 })
    const { fetchShowDetails } = await loadApi()

    await expect(fetchShowDetails(7)).rejects.toThrow('Request failed with status 404')
  })
})
