import { render, screen, within } from '@testing-library/react'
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
})
