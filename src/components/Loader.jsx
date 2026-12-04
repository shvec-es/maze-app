export default function Loader() {
  return (
    <div role="status" className="flex flex-col items-center gap-4 py-24 text-slate-400">
      <span
        aria-hidden="true"
        className="h-12 w-12 animate-spin rounded-full border-4 border-slate-700 border-t-amber-400"
      />
      <p>Loading shows…</p>
    </div>
  )
}
