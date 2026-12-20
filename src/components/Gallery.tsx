import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const arrow = 'absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-lg shadow-md sm:grid'

/** Full-screen viewer: swipe, arrows, keyboard, Escape to close. */
export function Lightbox({ photos, start, alt, onClose }: { photos: string[]; start: number; alt: string; onClose: () => void }) {
  const [i, setI] = useState(start)
  const touch = useRef<number | null>(null)
  const n = photos.length
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', key)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', key)
      document.body.style.overflow = prev
    }
  }, [go, onClose])

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      dir="ltr"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90"
      onClick={onClose}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current == null) return
        const dx = e.changedTouches[0].clientX - touch.current
        touch.current = null
        if (Math.abs(dx) > 50 && n > 1) go(dx < 0 ? 1 : -1)
      }}
    >
      <img src={photos[i]} alt={`${alt} ${i + 1}`} onClick={(e) => e.stopPropagation()} className="max-h-[88vh] max-w-[94vw] select-none rounded-xl object-contain" draggable={false} />
      <button aria-label="Close" onClick={onClose} className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/90 text-xl">✕</button>
      {n > 1 && (
        <>
          <button aria-label="Previous" onClick={(e) => (e.stopPropagation(), go(-1))} className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-xl">‹</button>
          <button aria-label="Next" onClick={(e) => (e.stopPropagation(), go(1))} className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-xl">›</button>
          <p className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-sm text-white">{i + 1} / {n}</p>
        </>
      )}
    </div>,
    document.body,
  )
}

/**
 * Swipeable row of photos. perView=3: small thumbnails (fixed row when 3 or fewer, slides when more).
 * perView=1: one big photo at a time with dots. Tapping a photo opens the full-screen viewer.
 */
export function Gallery({ photos, alt, perView = 3, className = '' }: { photos: string[]; alt: string; perView?: 1 | 3; className?: string }) {
  const track = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [active, setActive] = useState(0)
  const many = photos.length > perView
  const basis = perView === 1 ? 'basis-full' : 'basis-[calc((100%-1rem)/3)]'

  const scrollBy = (d: number) => {
    const el = track.current
    if (!el) return
    const step = perView === 1 ? el.clientWidth : el.clientWidth / 3
    el.scrollBy({ left: d * step * perView, behavior: 'smooth' })
  }

  if (photos.length === 0) return null
  return (
    <div className={`relative ${className}`} dir="ltr">
      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget
          setActive(Math.round(el.scrollLeft / (perView === 1 ? el.clientWidth : el.clientWidth / 3)))
        }}
        className="flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((src, i) => (
          <button
            key={src + i}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`${alt} ${i + 1}`}
            className={`${basis} shrink-0 snap-start overflow-hidden ${perView === 1 ? 'rounded-[28px]' : 'rounded-2xl'} cursor-zoom-in`}
          >
            <img src={src} alt={`${alt} ${i + 1}`} loading="lazy" className={`w-full object-cover ${perView === 1 ? 'aspect-[4/3]' : 'aspect-square'}`} />
          </button>
        ))}
      </div>
      {many && (
        <>
          <button type="button" aria-label="Previous" onClick={() => scrollBy(-1)} className={`${arrow} left-2`}>‹</button>
          <button type="button" aria-label="Next" onClick={() => scrollBy(1)} className={`${arrow} right-2`}>›</button>
        </>
      )}
      {perView === 1 && photos.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
          {photos.map((_, i) => (
            <span key={i} className={`h-2 w-2 rounded-full ${i === active ? 'bg-white' : 'bg-white/50'} shadow`} />
          ))}
        </div>
      )}
      {many && perView === 3 && <p className="mt-1 text-center text-xs text-[#6d4a36]">{photos.length} photos ›</p>}
      {open !== null && <Lightbox photos={photos} start={open} alt={alt} onClose={() => setOpen(null)} />}
    </div>
  )
}
