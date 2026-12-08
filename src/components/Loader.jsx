export default function Loader() {
  return (
    <div role="status" className="flex flex-col items-center gap-4 py-24 text-slate-600 dark:text-slate-400">
      <span
        aria-hidden="true"
        className="h-12 w-12 animate-spin rounded-full border-4 border-slate-300 border-t-amber-500 dark:border-slate-700 dark:border-t-amber-400"
      />
      <p>Loading shows…</p>
    </div>
  )
}
