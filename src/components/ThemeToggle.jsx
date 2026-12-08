import { useState } from 'react'

export default function ThemeToggle() {
  // index.html sets the `dark` class from localStorage before React starts.
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains('dark'),
  )

  function handleClick() {
    const nextIsDark = !isDark
    setIsDark(nextIsDark)
    document.documentElement.classList.toggle('dark', nextIsDark)
    try {
      localStorage.setItem('theme', nextIsDark ? 'dark' : 'light')
    } catch {
      // localStorage is unavailable: the theme still changes for this visit.
    }
  }

  return (
    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
      <span aria-hidden="true" className="text-lg">☀</span>
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label="Dark theme"
        onClick={handleClick}
        className="relative h-7 w-12 shrink-0 rounded-full bg-slate-500 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 motion-reduce:transition-none dark:bg-slate-700 dark:focus-visible:ring-amber-300"
      >
        <span
          aria-hidden="true"
          className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform motion-reduce:transition-none dark:bg-amber-400 ${isDark ? 'translate-x-5' : 'translate-x-0'}`}
        />
      </button>
      <span aria-hidden="true" className="text-lg">☾</span>
    </div>
  )
}
