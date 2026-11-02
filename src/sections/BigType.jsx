import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import { calm } from '../lib/reveal'
import { site } from '../lib/site'
import Mosaic from '../components/Mosaic'

gsap.registerPlugin(ScrollTrigger)

const row = (site.band.words.join(' — ') + ' — ').repeat(2)
const cls = 'whitespace-nowrap text-[clamp(4.5rem,15vw,16rem)] font-extrabold italic leading-[1.04] tracking-[-0.07em]'

const BigType = () => {
  const root = useRef(null)

  useEffect(() => {
    if (calm()) return
    const ctx = gsap.context(() => {
      const st = { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true }
      gsap.fromTo('.bt-a', { xPercent: 0 }, { xPercent: -22, ease: 'none', scrollTrigger: st })
      gsap.fromTo('.bt-b', { xPercent: -22 }, { xPercent: 0, ease: 'none', scrollTrigger: st })
      if (matchMedia('(pointer: coarse)').matches) return
      const skews = gsap.utils
        .toArray('.bt-a, .bt-b')
        .map((el) => gsap.quickTo(el, 'skewX', { duration: 0.6, ease: 'power3' }))
      const settle = gsap.delayedCall(0.12, () => skews.forEach((s) => s(0))).pause()
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = gsap.utils.clamp(-7, 7, self.getVelocity() / -350)
          skews.forEach((s) => s(v))
          settle.restart(true)
        },
        onLeave: () => skews.forEach((s) => s(0)),
        onLeaveBack: () => skews.forEach((s) => s(0)),
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} className="relative overflow-hidden border-y-[3px] border-black bg-white py-6 md:py-10">
      <div className={`bt-a ${cls}`}>{row}</div>
      <div className={`bt-b type-outline ${cls}`}>{row}</div>
      <Mosaic opening={false} />
    </section>
  )
}

export default BigType
