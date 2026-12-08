import { useEffect, useState } from 'react'
import { fetchTopRatedShows, searchShows } from './api/tvmaze.js'
import ErrorMessage from './components/ErrorMessage.jsx'
import Loader from './components/Loader.jsx'
import SearchForm from './components/SearchForm.jsx'
import ShowCard from './components/ShowCard.jsx'
import ShowModal from './components/ShowModal.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'

export default function App() {
  const [query, setQuery] = useState('')
  // Bumped on every new request so the same query can be retried after an error.
  const [requestId, setRequestId] = useState(0)
  const [status, setStatus] = useState('loading')
  const [shows, setShows] = useState([])
  const [error, setError] = useState(null)
  // The show in the modal and the card button that opened it.
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    const request = query
      ? searchShows(query, controller.signal)
      : fetchTopRatedShows(controller.signal)

    request
      .then((data) => {
        setShows(data)
        setStatus('success')
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(err)
        setStatus('error')
      })

    return () => controller.abort()
  }, [query, requestId])

  function handleSearch(nextQuery) {
    if (nextQuery === query && status !== 'error') return
    setStatus('loading')
    setQuery(nextQuery)
    setRequestId((id) => id + 1)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <main className="mx-auto max-w-7xl px-4 py-8">
        <header className="mb-8 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold">TV Shows Catalog</h1>
          <ThemeToggle />
        </header>
        <SearchForm onSearch={handleSearch} />
        {status === 'loading' && <Loader />}
        {status === 'error' && <ErrorMessage error={error} />}
        {status === 'success' && shows.length === 0 && (
          <p data-testid="no-results" className="py-24 text-center text-slate-600 dark:text-slate-400">
            {query ? `No shows found for "${query}".` : 'No shows to display.'}
          </p>
        )}
        {status === 'success' && shows.length > 0 && (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {shows.map((show) => (
              <ShowCard
                key={show.id}
                show={show}
                onSelect={(selectedShow, trigger) => setSelected({ show: selectedShow, trigger })}
              />
            ))}
          </div>
        )}
        {selected && (
          <ShowModal
            show={selected.show}
            returnFocusTo={selected.trigger}
            onClose={() => setSelected(null)}
          />
        )}
      </main>
    </div>
  )
}
