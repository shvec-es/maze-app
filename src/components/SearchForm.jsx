import { useState } from 'react'

export default function SearchForm({ onSearch }) {
  const [value, setValue] = useState('')

  // Clearing the field (typing or the native clear button) returns to the top-rated list.
  function handleChange(event) {
    const nextValue = event.target.value
    setValue(nextValue)
    if (nextValue.trim() === '') onSearch('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSearch(value.trim())
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="mb-8 flex max-w-xl gap-2">
      <input
        type="search"
        value={value}
        onChange={handleChange}
        aria-label="Search shows by title"
        placeholder="Search by title…"
        className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-amber-400"
      />
      <button
        type="submit"
        className="rounded-lg bg-amber-400 px-5 py-2 font-semibold text-slate-900 transition hover:bg-amber-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 dark:focus-visible:ring-amber-200"
      >
        Search
      </button>
    </form>
  )
}
