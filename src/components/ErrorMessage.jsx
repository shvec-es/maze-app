export default function ErrorMessage({ error }) {
  return (
    <div
      role="alert"
      className="mx-auto max-w-md rounded-lg border border-red-500/40 bg-red-50 p-6 dark:bg-red-500/10 text-center"
    >
      <p className="font-semibold text-red-700 dark:text-red-300">Failed to load shows. Please try again later.</p>
      {error?.message && <p className="mt-2 text-sm text-red-700 dark:text-red-300/70">{error.message}</p>}
    </div>
  )
}
