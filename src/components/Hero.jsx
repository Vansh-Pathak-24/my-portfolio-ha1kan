import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SCRUB } from '../lib/lenis'
import { calm } from '../lib/reveal'
import { site } from '../lib/site'
import Mosaic from './Mosaic'

gsap.registerPlugin(ScrollTrigger)

const Hero = () => {
  const root = useRef(null)
  const [base] = useState(() => (window.__loaded ? 0.2 : 1))

  useLayoutEffect(() => {
    if (calm()) return
    const ctx = gsap.context(() => {
      const scrollTrigger = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: SCRUB }
      gsap.to('.hero-a', { y: -70, opacity: 0, ease: 'none', scrollTrigger })
      gsap.to('.hero-b', { yPercent: -14, ease: 'none', scrollTrigger })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={root}
      id="top"
      className="relative flex min-h-[calc(100svh-var(--tabs-h)-env(safe-area-inset-bottom))] flex-col pt-14 md:min-h-[100svh]"
    >
      <div className="frame relative isolate flex flex-1 touch-pan-y touch-pinch-zoom flex-col justify-between overflow-hidden bg-white">
        <div className="hero-a container relative z-10 flex justify-start pt-6 text-black md:justify-end md:pt-8">
          <p
            className="fadeup max-w-[22rem] border-t-[3px] border-black pt-3 text-[clamp(1rem,1.4vw,1.35rem)] font-medium leading-[1.12] tracking-[-0.03em]"
            style={{ '--delay': `${base + 0.45}s` }}
          >
            {site.hero.intro}
          </p>
        </div>

        <div className="hero-b container relative z-10 pb-10 pt-20 text-black md:pb-14 md:pt-24">
          <h1 className="text-[clamp(2.1rem,10.4vw,10.5rem)] font-medium italic leading-[0.88] tracking-[-0.07em]">
            {site.hero.lines.map((l, i) => (
              <span key={l} className="hero-line block overflow-hidden pb-[0.1em] pr-[0.12em]">
                <span className="rise block" style={{ '--delay': `${base + i * 0.1}s` }}>
                  {l}
                </span>
              </span>
            ))}
          </h1>
        </div>

        <Mosaic />
      </div>
    </section>
  )
}

export default Hero
