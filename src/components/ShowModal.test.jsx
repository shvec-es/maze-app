import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatYears } from '../utils/formatYears.js'
import ShowModal from './ShowModal.jsx'

const fullShow = {
  id: 1,
  name: 'Under the Dome',
  image: { medium: 'https://example.com/m.jpg', original: 'https://example.com/o.jpg' },
  genres: ['Drama', 'Science-Fiction'],
  premiered: '2013-06-24',
  ended: '2015-09-10',
  status: 'Ended',
  summary: '<p><b>Under the Dome</b> is the story of a small town.</p>',
}

const emptyShow = {
  id: 2,
  name: 'Mystery Show',
  image: null,
  genres: [],
  premiered: null,
  ended: null,
  status: 'In Development',
  summary: null,
}

function stubDetails(body, init = { ok: true, status: 200 }) {
  const fetchMock = vi.fn().mockResolvedValue({ ...init, json: () => Promise.resolve(body) })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function field(label) {
  return screen.getByText(label, { selector: 'dt' }).nextElementSibling
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ShowModal', () => {
  it('shows poster, name, genres, years, seasons, cast and description', async () => {
    stubDetails({
      id: 1,
      _embedded: {
        seasons: [{ id: 1 }, { id: 2 }, { id: 3 }],
        cast: [
          { person: { id: 10, name: 'Mike Vogel' }, character: { name: 'Dale Barbara' } },
          { person: { id: 11, name: 'Rachelle Lefevre' }, character: null },
        ],
      },
    })
    render(<ShowModal show={fullShow} onClose={() => {}} />)

    const dialog = screen.getByRole('dialog', { name: 'Under the Dome' })
    expect(within(dialog).getByRole('img', { name: 'Under the Dome' })).toHaveAttribute(
      'src',
      'https://example.com/m.jpg',
    )
    expect(field('Genres')).toHaveTextContent('Drama, Science-Fiction')
    expect(field('Years')).toHaveTextContent('2013 – 2015')
    expect(field('Description')).toHaveTextContent('Under the Dome is the story of a small town.')
    expect(field('Description').innerHTML).not.toContain('<b>')
    expect(field('Seasons')).toHaveTextContent('Loading…')

    expect(await within(dialog).findByText('Mike Vogel as Dale Barbara')).toBeInTheDocument()
    expect(within(dialog).getByText('Rachelle Lefevre')).toBeInTheDocument()
    expect(field('Seasons')).toHaveTextContent('3')
  })

  it('shows placeholders when data is missing', async () => {
    stubDetails({ id: 2, _embedded: { seasons: [], cast: [] } })
    render(<ShowModal show={emptyShow} onClose={() => {}} />)

    const dialog = screen.getByRole('dialog', { name: 'Mystery Show' })
    await within(dialog).findAllByText('Not available')
    expect(within(dialog).getByText('No image')).toBeInTheDocument()
    expect(within(dialog).queryByRole('img')).not.toBeInTheDocument()
    expect(field('Genres')).toHaveTextContent('Not available')
    expect(field('Years')).toHaveTextContent('Not available')
    expect(field('Seasons')).toHaveTextContent('Not available')
    expect(field('Cast')).toHaveTextContent('Not available')
    expect(field('Description')).toHaveTextContent('No description available.')
    expect(dialog.textContent).not.toMatch(/undefined|null/)
    for (const dd of dialog.querySelectorAll('dd')) {
      expect(dd.textContent.trim()).not.toBe('')
    }
  })

  it('shows placeholders for seasons and cast when the details request fails', async () => {
    stubDetails(null, { ok: false, status: 500 })
    render(<ShowModal show={fullShow} onClose={() => {}} />)

    expect(await screen.findAllByText('Not available')).toHaveLength(2)
    expect(field('Seasons')).toHaveTextContent('Not available')
    expect(field('Cast')).toHaveTextContent('Not available')
    expect(field('Genres')).toHaveTextContent('Drama, Science-Fiction')
  })

  describe('closing', () => {
    function renderModal() {
      stubDetails({ id: 1, _embedded: { seasons: [], cast: [] } })
      const onClose = vi.fn()
      render(<ShowModal show={fullShow} onClose={onClose} />)
      return onClose
    }

    it('closes with the Close button', () => {
      const onClose = renderModal()
      fireEvent.click(screen.getByRole('button', { name: 'Close' }))
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('closes with the Escape key', () => {
      const onClose = renderModal()
      fireEvent.keyDown(document, { key: 'Escape' })
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('closes on a click outside the window', () => {
      const onClose = renderModal()
      const overlay = screen.getByTestId('modal-overlay')
      fireEvent.mouseDown(overlay)
      fireEvent.click(overlay)
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('stays open when a text selection inside the window ends outside it', () => {
      const onClose = renderModal()
      // The browser sends the click to the overlay, the common ancestor of press and release.
      fireEvent.mouseDown(screen.getByText('Under the Dome is the story of a small town.'))
      fireEvent.click(screen.getByTestId('modal-overlay'))
      expect(onClose).not.toHaveBeenCalled()
    })

    it('stays open on a click inside the window', () => {
      const onClose = renderModal()
      fireEvent.click(screen.getByRole('dialog'))
      fireEvent.click(screen.getByText('Genres'))
      fireEvent.keyDown(document, { key: 'Enter' })
      expect(onClose).not.toHaveBeenCalled()
    })

    it('moves focus to the Close button and locks page scroll while open', () => {
      renderModal()
      expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()
      expect(document.body.style.overflow).toBe('hidden')
    })
  })

  describe('focus', () => {
    function renderWithPageBehind(props = {}) {
      stubDetails({ id: 1, _embedded: { seasons: [], cast: [] } })
      return render(
        <>
          <button type="button">Card behind</button>
          <ShowModal show={fullShow} onClose={() => {}} {...props} />
        </>,
      )
    }

    it.each([
      ['Tab', false],
      ['Shift+Tab', true],
    ])('keeps focus inside the window on %s', (_, shiftKey) => {
      renderWithPageBehind()
      const close = screen.getByRole('button', { name: 'Close' })

      const notPrevented = fireEvent.keyDown(document.activeElement, { key: 'Tab', shiftKey })
      expect(notPrevented).toBe(false)
      expect(close).toHaveFocus()

      screen.getByRole('button', { name: 'Card behind' }).focus()
      fireEvent.keyDown(document.activeElement, { key: 'Tab', shiftKey })
      expect(close).toHaveFocus()
    })

    it('returns focus to the given element when closed', () => {
      const trigger = document.createElement('button')
      document.body.append(trigger)
      const { unmount } = renderWithPageBehind({ returnFocusTo: trigger })

      unmount()

      expect(trigger).toHaveFocus()
      trigger.remove()
    })
  })

  describe('page scroll lock', () => {
    afterEach(() => {
      delete document.documentElement.clientWidth
    })

    it('replaces the hidden scrollbar with padding and restores the page on close', () => {
      // jsdom has no layout, so a 15px scrollbar is simulated.
      Object.defineProperty(document.documentElement, 'clientWidth', {
        configurable: true,
        value: window.innerWidth - 15,
      })
      stubDetails({ id: 1, _embedded: { seasons: [], cast: [] } })
      const { unmount } = render(<ShowModal show={fullShow} onClose={() => {}} />)

      expect(document.body.style.overflow).toBe('hidden')
      expect(document.body.style.paddingRight).toBe('15px')

      unmount()

      expect(document.body.style.overflow).toBe('')
      expect(document.body.style.paddingRight).toBe('')
    })
  })
})

describe('formatYears', () => {
  it.each([
    [{ premiered: '2013-06-24', ended: '2015-09-10', status: 'Ended' }, '2013 – 2015'],
    [{ premiered: '2013-06-24', ended: '2013-12-01', status: 'Ended' }, '2013'],
    [{ premiered: '2019-01-01', ended: null, status: 'Running' }, '2019 – present'],
    [{ premiered: '2019-01-01', ended: null, status: 'To Be Determined' }, '2019'],
    [{ premiered: null, ended: null, status: 'In Development' }, 'Not available'],
  ])('formats %o as %s', (show, expected) => {
    expect(formatYears(show)).toBe(expected)
  })
})
