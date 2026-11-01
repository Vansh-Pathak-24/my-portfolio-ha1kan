import { useEffect, useRef, useState } from 'react'
import { calm } from '../lib/reveal'
import { media } from '../lib/media'

const savingData = () => navigator.connection?.saveData === true

const WorkVideo = ({ slug, active }) => {
  const clip = media[slug]
  const box = useRef(null)
  const video = useRef(null)
  const [armed, setArmed] = useState(false)
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(true)
  const [hidden, setHidden] = useState(false)
  const ready = !!(clip && (clip.mp4 || clip.webm))

  if (active && !armed) {
    setArmed(true)
    if (calm() || savingData()) setPaused(true)
  }

  useEffect(() => {
    if (!armed || !ready) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting))
    io.observe(box.current)
    const vis = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', vis)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', vis)
    }
  }, [armed, ready])

  useEffect(() => {
    const v = video.current
    if (!v) return
    if (active && inView && !paused && !hidden) v.play().catch(() => setPaused(true))
    else v.pause()
  }, [armed, active, inView, paused, hidden])

  if (!clip) return null

  return (
    <div
      ref={box}
      className="rv relative border-[3px] border-black bg-black shadow-[6px_6px_0_#000] md:mt-1"
      style={{ '--i': 1, aspectRatio: clip.ratio }}
    >
      <span className="absolute -left-[3px] -top-[3px] z-10 bg-black px-3 py-2 font-mono text-[13px] font-bold uppercase italic leading-none text-white">
        Preview
      </span>
      {ready ? (
        armed && (
          <>
            <video
              ref={video}
              className="block size-full object-cover"
              poster={clip.poster || undefined}
              aria-label={clip.label}
              preload="metadata"
              muted
              loop
              playsInline
              disablePictureInPicture
            >
              {clip.webm && <source src={clip.webm} type="video/webm" />}
              {clip.mp4 && <source src={clip.mp4} type="video/mp4" />}
            </video>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={!paused}
              className="absolute -bottom-[3px] -right-[3px] z-10 min-h-11 border-[3px] border-black bg-white px-4 font-mono text-[13px] font-bold uppercase leading-none text-black"
            >
              {paused ? 'Play' : 'Pause'}
            </button>
          </>
        )
      ) : (
        <div className="grid size-full place-items-center bg-white font-mono text-[13px] uppercase">Preview soon</div>
      )}
    </div>
  )
}

export default WorkVideo
