import { useEffect, useRef, useState } from 'react'
import { fetchShowDetails } from '../api/tvmaze.js'
import { formatYears, NOT_AVAILABLE } from '../utils/formatYears.js'

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

// The API sends the summary as HTML; only its text is shown.
function summaryToText(summary) {
  if (!summary) return ''
  const doc = new DOMParser().parseFromString(summary, 'text/html')
  return doc.body.textContent?.trim() ?? ''
}

function Field({ label, children }) {
  return (
    <div>
      <dt className="text-sm font-semibold text-slate-600 dark:text-slate-400">{label}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  )
}

// `returnFocusTo` is the card button that opened the modal. A mouse click does not focus
// a button in every browser (Safari, Firefox on macOS), so it is passed in explicitly.
export default function ShowModal({ show, onClose, returnFocusTo }) {
  const { id, name, image, genres, summary } = show
  // Tagged with the show id, so a result for another show counts as still loading.
  const [details, setDetails] = useState({ id: null, status: 'loading', data: null })
  const closeButtonRef = useRef(null)
  const dialogRef = useRef(null)
  const returnFocusRef = useRef(returnFocusTo)
  // True only while a mouse press that started on the overlay is in progress.
  const pressStartedOnOverlayRef = useRef(false)

  useEffect(() => {
    const controller = new AbortController()

    fetchShowDetails(id, controller.signal)
      .then((data) => setDetails({ id, status: 'success', data }))
      .catch(() => {
        if (controller.signal.aborted) return
        setDetails({ id, status: 'error', data: null })
      })

    return () => controller.abort()
  }, [id])

  useEffect(() => {
    const returnFocus = returnFocusRef.current ?? document.activeElement
    const { overflow, paddingRight } = document.body.style
    // Hiding the scrollbar would widen the page; padding keeps the content in place.
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
    if (scrollbarWidth > 0) {
      const currentPadding = parseFloat(getComputedStyle(document.body).paddingRight) || 0
      document.body.style.paddingRight = `${currentPadding + scrollbarWidth}px`
    }
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    return () => {
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
      returnFocus?.focus?.()
    }
  }, [])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key === 'Tab') keepFocusInside(event)
    }

    // Tab and Shift+Tab cycle through the dialog's controls and never reach the page behind it.
    function keepFocusInside(event) {
      const dialog = dialogRef.current
      if (!dialog) return
      const focusable = [...dialog.querySelectorAll(FOCUSABLE)]
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      const outside = !dialog.contains(active)

      if (event.shiftKey && (outside || active === first)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (outside || active === last)) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  function handleOverlayMouseDown(event) {
    pressStartedOnOverlayRef.current = event.target === event.currentTarget
  }

  // A drag that starts inside the panel and ends on the overlay also fires a click on the
  // overlay, so the press must have started on the overlay too.
  function handleOverlayClick(event) {
    const startedOnOverlay = pressStartedOnOverlayRef.current
    pressStartedOnOverlayRef.current = false
    if (startedOnOverlay && event.target === event.currentTarget) onClose()
  }

  // The medium poster is already cached from the card and is big enough for this box.
  const poster = image?.medium || image?.original
  const description = summaryToText(summary)
  const titleId = `show-modal-title-${id}`

  let seasons = 'Loading…'
  let cast = 'Loading…'
  if (details.id === id && details.status !== 'loading') {
    const data = details.data
    seasons = data?.seasonsCount > 0 ? String(data.seasonsCount) : NOT_AVAILABLE
    cast =
      data?.cast.length > 0 ? (
        <ul className="space-y-0.5">
          {data.cast.map(({ id: personId, actor, character }, index) => (
            <li key={`${personId}-${index}`}>
              {character ? `${actor} as ${character}` : actor}
            </li>
          ))}
        </ul>
      ) : (
        NOT_AVAILABLE
      )
  }

  return (
    <div
      data-testid="modal-overlay"
      onMouseDown={handleOverlayMouseDown}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-white text-slate-900 shadow-2xl dark:bg-slate-800 dark:text-slate-100"
      >
        <button
          ref={closeButtonRef}
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-2xl leading-none text-slate-700 hover:bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:bg-slate-700/90 dark:text-slate-200 dark:hover:bg-slate-600 dark:focus-visible:ring-amber-300"
        >
          ×
        </button>
        <div className="flex flex-col gap-6 p-6 sm:flex-row">
          <div className="w-full shrink-0 sm:w-56">
            {poster ? (
              <img src={poster} alt={name} className="aspect-[2/3] w-full rounded-md object-cover" />
            ) : (
              <div className="flex aspect-[2/3] w-full items-center justify-center rounded-md bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400">
                No image
              </div>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <h2 id={titleId} className="pr-10 text-2xl font-bold leading-tight">
              {name || 'Untitled show'}
            </h2>
            <dl className="grid gap-3">
              <Field label="Genres">{genres?.length > 0 ? genres.join(', ') : NOT_AVAILABLE}</Field>
              <Field label="Years">{formatYears(show)}</Field>
              <Field label="Seasons">{seasons}</Field>
              <Field label="Cast">{cast}</Field>
              <Field label="Description">
                {description || 'No description available.'}
              </Field>
            </dl>
          </div>
        </div>
      </div>
    </div>
  )
}
