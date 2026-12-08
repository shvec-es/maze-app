export default function ShowCard({ show, onSelect }) {
  const { name, image, premiered, genres } = show
  const year = premiered?.slice(0, 4)

  return (
    <article className="relative flex cursor-pointer flex-col overflow-hidden rounded-lg bg-white shadow-md transition duration-300 ease-out hover:-translate-y-1 hover:shadow-2xl hover:shadow-slate-300 dark:bg-slate-800 dark:shadow-lg dark:hover:shadow-black/60 motion-reduce:transition-none motion-reduce:hover:translate-y-0 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-amber-500 dark:has-[:focus-visible]:ring-amber-300">
      {image?.medium ? (
        <img
          src={image.medium}
          alt={name}
          loading="lazy"
          className="aspect-[2/3] w-full object-cover"
        />
      ) : (
        <div className="flex aspect-[2/3] w-full items-center justify-center bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400">
          No image
        </div>
      )}
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h2 className="font-semibold leading-tight text-slate-900 dark:text-slate-100">
          {/* The ::after layer stretches the button over the whole card, so any click on it opens the details. */}
          <button
            type="button"
            onClick={(event) => onSelect?.(show, event.currentTarget)}
            className="text-left after:absolute after:inset-0 after:content-[''] focus:outline-none"
          >
            {name || 'Untitled show'}
          </button>
        </h2>
        {year && <p data-testid="show-year" className="text-sm text-slate-600 dark:text-slate-400">{year}</p>}
        {genres?.length > 0 && <p data-testid="show-genres" className="text-xs text-amber-700 dark:text-amber-300/80">{genres.join(', ')}</p>}
      </div>
    </article>
  )
}
