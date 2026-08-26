import { useEffect, useState } from 'react'

export default function HeroCarousel({ banners }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (banners.length <= 1) return
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % banners.length)
    }, 4500)
    return () => clearInterval(timer)
  }, [banners.length])

  function goTo(i) {
    setIndex((i + banners.length) % banners.length)
  }

  const banner = banners[index]

  const slide = (
    <div className="relative aspect-[21/9] sm:aspect-[3/1] bg-slate-200 rounded-xl overflow-hidden">
      <img
        src={banner.imageUrl}
        alt=""
        className="w-full h-full object-cover"
      />

      {banners.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.preventDefault()
              goTo(index - 1)
            }}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white w-8 h-8 rounded-full flex items-center justify-center"
          >
            &lsaquo;
          </button>
          <button
            onClick={(e) => {
              e.preventDefault()
              goTo(index + 1)
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white w-8 h-8 rounded-full flex items-center justify-center"
          >
            &rsaquo;
          </button>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            {banners.map((b, i) => (
              <button
                key={b.id}
                onClick={(e) => {
                  e.preventDefault()
                  goTo(i)
                }}
                className={`w-2.5 h-2.5 rounded-full ${
                  i === index ? 'bg-white' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )

  return banner.link ? (
    <a href={banner.link} className="block">
      {slide}
    </a>
  ) : (
    slide
  )
}
