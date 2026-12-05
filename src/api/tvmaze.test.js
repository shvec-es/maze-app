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
