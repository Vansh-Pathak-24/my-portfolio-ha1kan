import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export const whenSeen = (trigger, play, start = 'top 88%') => {
  let played = false
  const run = () => {
    if (played) return
    played = true
    play()
  }
  return ScrollTrigger.create({
    trigger,
    start,
    onEnter: run,
    onEnterBack: run,
    onRefresh: (self) => self.progress === 1 && run(),
  })
}

export const fadeIn = (el, { start = 'top 90%', delay = 0 } = {}) => {
  gsap.set(el, { autoAlpha: 0, y: 24 })
  return whenSeen(
    el,
    () =>
      gsap.to(el, {
        autoAlpha: 1,
        y: 0,
        duration: 1,
        delay,
        ease: 'power3.out',
        clearProps: 'opacity,visibility,transform',
      }),
    start
  )
}
