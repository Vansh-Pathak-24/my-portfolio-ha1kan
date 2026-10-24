import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { site } from '../lib/site'
import { calm, whenSeen, fadeIn } from '../lib/reveal'
import SectionHead from '../components/SectionHead'
import { Arrow } from '../components/Icons'

gsap.registerPlugin(ScrollTrigger)
const C = site.contact

const Contact = () => {
  const root = useRef(null)
  const mark = useRef(null)

  useLayoutEffect(() => {
    if (calm()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.wipe').forEach((panel, i) => fadeIn(panel, { start: 'top 92%', delay: i === 1 ? 0.12 : 0 }))
      gsap.set('.letter', { yPercent: 100 })
      whenSeen(
        mark.current,
        () => gsap.to('.letter', { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.05 }),
        'top 95%'
      )
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={root}
      id="contact"
      className="relative z-10 flex min-h-[100svh] flex-col bg-black pb-[calc(var(--tabs-h)+env(safe-area-inset-bottom))] text-white md:pb-0"
    >
      <SectionHead title={C.label} dark />

      <div className="container grid flex-1 grid-cols-1 gap-4 py-5 md:grid-cols-12 md:grid-rows-[1fr_auto_auto] md:gap-6 md:py-6">
        <div className="wipe flex min-h-[9rem] items-center border-[3px] border-white p-5 md:col-span-7 md:p-10">
          <p className="text-[clamp(1.75rem,3.6vw,3.75rem)] font-bold italic leading-[0.95] tracking-[-0.05em]">
            {C.prompt}
          </p>
        </div>

        <div className="wipe flex flex-col border-[3px] border-white md:col-span-5">
          {site.socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              className="fill fill-dark group flex flex-1 items-center justify-between gap-4 border-b-[3px] border-white px-5 py-4 text-[clamp(1.4rem,min(2.4vw,3.6vh),2.25rem)] font-bold italic leading-none tracking-[-0.05em] last:border-b-0 md:px-6 md:py-2.5"
            >
              {s.label}
              <Arrow />
            </a>
          ))}
        </div>

        <a
          href={`mailto:${site.email}`}
          className="wipe fill fill-dark group block border-[3px] border-white md:col-span-12"
        >
          <div className="flex items-center justify-between gap-6 px-5 py-6 md:gap-10 md:px-8 md:py-7">
            <span className="min-w-0 text-[clamp(1.1rem,min(5.4vw,8vh),6rem)] font-bold italic leading-[0.9] tracking-[-0.07em]">
              {site.email}
            </span>
            <span className="flex shrink-0 text-[clamp(1.25rem,3.4vw,3.25rem)]">
              <Arrow />
            </span>
          </div>
        </a>

        <div className="wipe border-[3px] border-white md:col-span-12">
          <div
            ref={mark}
            aria-label={site.name}
            className="flex select-none overflow-hidden px-4 pt-4 text-[clamp(4.5rem,min(24vw,20vh),22rem)] font-semibold leading-[0.78] tracking-[-0.08em] md:px-8 md:pt-8"
          >
            {site.name.split('').map((ch, i) => (
              <span key={i} className="letter inline-block">
                {ch}
              </span>
            ))}
          </div>
          <div className="border-t-[3px] border-white px-5 py-3 font-mono text-[13px] uppercase leading-none md:px-8">
            {site.footer.left}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Contact
