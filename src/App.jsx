import { useEffect, useState } from 'react'
import { fetchTopRatedShows } from './api/tvmaze.js'
import ErrorMessage from './components/ErrorMessage.jsx'
import Loader from './components/Loader.jsx'
import ShowCard from './components/ShowCard.jsx'

export default function App() {
  const [status, setStatus] = useState('loading')
  const [shows, setShows] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    fetchTopRatedShows(controller.signal)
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
  }, [])

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <main className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="mb-8 text-3xl font-bold">TV Shows Catalog</h1>
        {status === 'loading' && <Loader />}
        {status === 'error' && <ErrorMessage error={error} />}
        {status === 'success' && (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {shows.map((show) => (
              <ShowCard key={show.id} show={show} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
