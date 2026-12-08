import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'

function makeShow(id, rating, overrides = {}) {
  return {
    id,
    name: `Show ${id}`,
    premiered: `20${String(id).padStart(2, '0')}-01-01`,
    genres: ['Drama', 'Crime'],
    image: { medium: `https://example.com/${id}.jpg`, original: '' },
    rating: { average: rating },
    ...overrides,
  }
}

function mockFetchResponse(body, init = { ok: true, status: 200 }) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ ...init, json: () => Promise.resolve(body) }),
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('shows a loading indicator while the request is pending', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    render(<App />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading shows…')
  })

  it('renders the 20 top-rated shows, highest rating first', async () => {
    // 25 shows with ratings 5.0 … 7.4, plus one without a rating.
    const shows = Array.from({ length: 25 }, (_, i) => makeShow(i + 1, 5 + i / 10))
    shows.push(makeShow(99, null, { rating: { average: null } }))
    mockFetchResponse(shows)

    render(<App />)

    const cards = await screen.findAllByRole('article')
    expect(cards).toHaveLength(20)
    expect(within(cards[0]).getByRole('heading')).toHaveTextContent('Show 25')
    expect(screen.queryByText('Show 99')).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows poster, name, year and genres on a card', async () => {
    mockFetchResponse([makeShow(8, 9)])
    render(<App />)

    const card = await screen.findByRole('article')
    expect(within(card).getByRole('img', { name: 'Show 8' })).toHaveAttribute(
      'src',
      'https://example.com/8.jpg',
    )
    expect(within(card).getByText('2008')).toBeInTheDocument()
    expect(within(card).getByText('Drama, Crime')).toBeInTheDocument()
  })

  it('hides missing poster, year and genres', async () => {
    mockFetchResponse([makeShow(1, 8, { image: null, premiered: null, genres: [] })])
    render(<App />)

    const card = await screen.findByRole('article')
    expect(within(card).getByText('No image')).toBeInTheDocument()
    expect(within(card).queryByRole('img')).not.toBeInTheDocument()
    expect(within(card).queryByTestId('show-year')).not.toBeInTheDocument()
    expect(within(card).queryByTestId('show-genres')).not.toBeInTheDocument()
  })

  it('shows an error message when the API responds with an error status', async () => {
    mockFetchResponse(null, { ok: false, status: 404 })
    render(<App />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Failed to load shows')
    expect(alert).toHaveTextContent('404')
  })

  it('shows an error message when the network request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    render(<App />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Failed to load shows')
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  it('shows the theme switch in the page header', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    render(<App />)
    const header = screen.getByRole('banner')
    expect(within(header).getByRole('switch', { name: 'Dark theme' })).toBeInTheDocument()
  })
})

describe('Search', () => {
  const topShows = Array.from({ length: 25 }, (_, i) => makeShow(i + 1, 5 + i / 10))

  // Routes the top-rated request and search requests to different mock responses.
  function mockApi(searchResponse) {
    const fetchMock = vi.fn((url) => {
      if (url.includes('/search/shows')) return Promise.resolve(searchResponse(url))
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(topShows) })
    })
    vi.stubGlobal('fetch', fetchMock)
    return fetchMock
  }

  function okResponse(body) {
    return { ok: true, status: 200, json: () => Promise.resolve(body) }
  }

  function search(text) {
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search shows by title' }), {
      target: { value: text },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Search' }))
  }

  it('renders the search form above the catalog', async () => {
    mockApi(() => okResponse([]))
    render(<App />)

    const form = screen.getByRole('search')
    const firstCard = (await screen.findAllByRole('article'))[0]
    expect(within(form).getByRole('searchbox')).toBeInTheDocument()
    expect(within(form).getByRole('button', { name: 'Search' })).toBeInTheDocument()
    expect(form.compareDocumentPosition(firstCard) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('shows all found shows for the query', async () => {
    const found = [makeShow(201, 7), makeShow(202, null), makeShow(203, 6)]
    const fetchMock = mockApi(() => okResponse(found.map((show) => ({ score: 1, show }))))
    render(<App />)
    await screen.findAllByRole('article')

    search('  girls  ')

    await screen.findByText('Show 201')
    const cards = screen.getAllByRole('article')
    expect(cards).toHaveLength(3)
    expect(within(cards[1]).getByRole('heading')).toHaveTextContent('Show 202')
    expect(screen.queryByText('Show 25')).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenLastCalledWith(
      'https://api.tvmaze.com/search/shows?q=girls',
      expect.anything(),
    )
  })

  it('shows a message when nothing is found', async () => {
    mockApi(() => okResponse([]))
    render(<App />)
    await screen.findAllByRole('article')

    search('zzqqxx')

    expect(await screen.findByTestId('no-results')).toHaveTextContent('No shows found for "zzqqxx".')
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  it('returns to the top-rated catalog when an empty query is submitted', async () => {
    mockApi(() => okResponse([]))
    render(<App />)
    await screen.findAllByRole('article')
    search('zzqqxx')
    await screen.findByTestId('no-results')

    search('')

    expect(await screen.findAllByRole('article')).toHaveLength(20)
    expect(screen.queryByTestId('no-results')).not.toBeInTheDocument()
  })

  it('shows an error message when the search request fails', async () => {
    mockApi(() => ({ ok: false, status: 500, json: () => Promise.resolve(null) }))
    render(<App />)
    await screen.findAllByRole('article')

    search('girls')

    expect(await screen.findByRole('alert')).toHaveTextContent('500')
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  it('retries the same query after a failed search', async () => {
    let calls = 0
    const found = makeShow(201, 7)
    mockApi(() => {
      calls += 1
      return calls === 1
        ? { ok: false, status: 500, json: () => Promise.resolve(null) }
        : okResponse([{ score: 1, show: found }])
    })
    render(<App />)
    await screen.findAllByRole('article')
    search('girls')
    await screen.findByRole('alert')

    fireEvent.click(screen.getByRole('button', { name: 'Search' }))

    expect(await screen.findByText('Show 201')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows the top-rated catalog again when the search field is cleared', async () => {
    mockApi(() => okResponse([]))
    render(<App />)
    await screen.findAllByRole('article')
    search('zzqqxx')
    await screen.findByTestId('no-results')

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } })

    expect(await screen.findAllByRole('article')).toHaveLength(20)
    expect(screen.queryByTestId('no-results')).not.toBeInTheDocument()
  })
})

it('shows a message when the top-rated list is empty', async () => {
  mockFetchResponse([])
  render(<App />)

  expect(await screen.findByTestId('no-results')).toHaveTextContent('No shows to display.')
})

describe('Show details', () => {
  it('opens the details of the clicked show and closes them', async () => {
    const shows = [makeShow(1, 9), makeShow(2, 8)]
    const fetchMock = vi.fn((url) => {
      const body = url.includes('/shows/2?')
        ? { id: 2, _embedded: { seasons: [{ id: 1 }], cast: [] } }
        : shows
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) })
    })
    vi.stubGlobal('fetch', fetchMock)
    render(<App />)

    const cards = await screen.findAllByRole('article')
    const cardButton = within(cards[1]).getByRole('button', { name: 'Show 2' })
    // jsdom, like Safari, does not focus a button on click; focus must still return to it.
    fireEvent.click(cardButton)
    expect(cardButton).not.toHaveFocus()

    const dialog = screen.getByRole('dialog', { name: 'Show 2' })
    expect(within(dialog).getByText('2002')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenLastCalledWith(
      'https://api.tvmaze.com/shows/2?embed[]=seasons&embed[]=cast',
      expect.anything(),
    )
    await within(dialog).findByText('1')

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(cardButton).toHaveFocus()
  })
})

it('names the card button of a show without a title', async () => {
  mockFetchResponse([makeShow(1, 8, { name: '' })])
  render(<App />)

  const card = await screen.findByRole('article')
  expect(within(card).getByRole('button', { name: 'Untitled show' })).toBeInTheDocument()
})
