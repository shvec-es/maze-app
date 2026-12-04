export default function ShowCard({ show }) {
  const { name, image, premiered, genres } = show
  const year = premiered?.slice(0, 4)

  return (
    <article className="flex flex-col overflow-hidden rounded-lg bg-slate-800 shadow-lg transition duration-300 ease-out hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/60 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      {image?.medium ? (
        <img
          src={image.medium}
          alt={name}
          loading="lazy"
          className="aspect-[2/3] w-full object-cover"
        />
      ) : (
        <div className="flex aspect-[2/3] w-full items-center justify-center bg-slate-700 text-slate-400">
          No image
        </div>
      )}
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h2 className="font-semibold leading-tight text-slate-100">{name}</h2>
        {year && <p data-testid="show-year" className="text-sm text-slate-400">{year}</p>}
        {genres?.length > 0 && <p data-testid="show-genres" className="text-xs text-amber-300/80">{genres.join(', ')}</p>}
      </div>
    </article>
  )
}
