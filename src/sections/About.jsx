import { Fragment, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { site } from '../lib/site'
import { calm, fadeIn } from '../lib/reveal'

gsap.registerPlugin(ScrollTrigger)

const { text, highlight } = site.about

const About = () => {
  const root = useRef(null)
  const panel = useRef(null)
  const copy = useRef(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (calm()) {
        gsap.set('.word', { opacity: 1 })
        return
      }
      gsap.to('.word', {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: copy.current, start: 'top 80%', end: 'bottom 55%', scrub: true },
      })
      fadeIn(panel.current, { start: 'top 85%' })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="about">
      <div className="container py-16 md:py-32">
        <div
          ref={panel}
          className="relative border-[3px] border-black bg-white px-5 pb-7 pt-11 shadow-[8px_8px_0_#000] md:px-10 md:pb-11 md:pt-14"
        >
          <span className="absolute -left-[3px] -top-[3px] bg-black px-3 py-2 font-mono text-[13px] font-bold uppercase italic leading-none text-white">
            About
          </span>
          <p
            ref={copy}
            className="text-[clamp(1.6rem,4.4vw,5rem)] font-semibold leading-[1] tracking-[-0.065em] [word-spacing:0.035em]"
          >
            {text
              .trim()
              .split(' ')
              .map((w, i, all) => {
                const key = w.toLowerCase().replace(/[^a-z0-9]/g, '')
                const mark = highlight.includes(key)
                return (
                  <Fragment key={i}>
                    <span
                      className={`word opacity-[0.2] ${mark ? 'bg-[linear-gradient(#000,#000)] bg-[length:100%_1em] bg-center bg-no-repeat px-[0.12em] text-white' : ''}`}
                    >
                      {w}
                    </span>
                    {i < all.length - 1 && ' '}
                  </Fragment>
                )
              })}
          </p>
        </div>
      </div>
    </section>
  )
}

export default About
