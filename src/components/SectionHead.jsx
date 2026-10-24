import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { calm, whenSeen } from '../lib/reveal'

const SectionHead = ({ title, dark }) => {
  const root = useRef(null)

  useLayoutEffect(() => {
    if (calm()) return
    const ctx = gsap.context(() => {
      gsap.set('.sh-char', { yPercent: 110 })
      whenSeen(root.current, () => {
        gsap.to('.sh-char', { yPercent: 0, duration: 1, stagger: 0.04, ease: 'expo.out' })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={root} className="relative">
      <div className={`container ${dark ? 'py-6 md:py-[5vh]' : 'py-5 md:py-8'}`}>
        <h2
          aria-label={title}
          className="text-[clamp(2.75rem,min(10vw,13vh),10rem)] font-bold italic leading-[0.85] tracking-[-0.07em]"
        >
          {title.split(' ').map((word, w) => (
            <span
              key={w}
              aria-hidden="true"
              className="mr-[0.22em] inline-block overflow-hidden pb-[0.16em] pr-[0.1em] align-bottom last:mr-0"
            >
              {[...word].map((c, i) => (
                <span key={i} className="sh-char inline-block">
                  {c}
                </span>
              ))}
            </span>
          ))}
        </h2>
      </div>
      {!dark && <div className="absolute inset-x-0 bottom-0 h-[3px] bg-black" />}
    </div>
  )
}

export default SectionHead
