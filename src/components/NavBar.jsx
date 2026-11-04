import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { lenis } from '../lib/lenis'
import { site } from '../lib/site'
import { useGo } from '../lib/useGo'
import TLink from './TLink'
import { Arrow, Plus } from './Icons'

const Navbar = () => {
  const [open, setOpen] = useState(false)
  const overlay = useRef(null)
  const head = useRef(null)
  const openRef = useRef(false)
  const first = useRef(true)
  const hiddenRef = useRef(false)
  const go = useGo()
  const keys = useRef(null)

  const closeMenu = () => {
    setOpen(false)
    lenis.start()
  }

  useEffect(() => {
    const onScroll = (l) => {
      if (openRef.current || !l.direction) return
      const hide = l.direction === 1 && l.scroll > 240
      if (hide === hiddenRef.current) return
      hiddenRef.current = hide
      gsap.to(head.current, { yPercent: hide ? -101 : 0, duration: 0.7, ease: 'power3.out', overwrite: true })
    }
    lenis.on('scroll', onScroll)
    return () => lenis.off('scroll', onScroll)
  }, [])

  useEffect(() => {
    openRef.current = open
    if (first.current) {
      first.current = false
      return
    }
    const el = overlay.current
    gsap.killTweensOf(el)
    if (open) {
      lenis.stop()
      hiddenRef.current = false
      gsap.to(head.current, { yPercent: 0, duration: 0.3, overwrite: true })
      el.style.visibility = 'visible'
      gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.inOut' })
      gsap.fromTo(
        el.querySelectorAll('.menu-inner'),
        { yPercent: 110 },
        { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, delay: 0.2 }
      )
      gsap.fromTo(el.querySelector('.menu-foot'), { opacity: 0 }, { opacity: 1, duration: 0.6, delay: 0.4 })
    } else {
      lenis.start()
      gsap.to(el, {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: 0.9,
        ease: 'expo.inOut',
        onComplete: () => (el.style.visibility = 'hidden'),
      })
    }
  }, [open])

  useEffect(() => {
    const desktop = matchMedia('(min-width: 768px)')
    const onChange = (e) => {
      if (e.matches || !openRef.current) return
      setOpen(false)
      lenis.start()
    }
    desktop.addEventListener('change', onChange)
    return () => desktop.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    keys.current = (e) => {
      if (!window.__loaded || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target.closest?.('input,textarea')) return
      if (e.key === 'Escape') return closeMenu()
      const k = e.key.toLowerCase()
      if (k === 'm') return matchMedia('(min-width: 768px)').matches && setOpen((o) => !o)
      const l = site.nav.find((x) => x.key === k)
      if (l) {
        const wait = openRef.current ? 380 : 0
        closeMenu()
        setTimeout(() => go(l.to, l.label), wait)
      }
    }
  })

  useEffect(() => {
    const onKey = (e) => keys.current(e)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <div
        ref={overlay}
        className="fixed inset-0 z-[90] flex flex-col justify-center bg-black pt-14 text-white max-md:hidden"
        style={{ clipPath: 'inset(0% 0% 100% 0%)', visibility: 'hidden' }}
      >
        <nav className="menu-list container">
          {site.nav.map((l) => (
            <div key={l.to} className="overflow-hidden pb-[0.08em]">
              <div className="menu-inner">
                <TLink
                  to={l.to}
                  label={l.label}
                  onClick={closeMenu}
                  delay={380}
                  className="menu-link group flex items-center text-[clamp(3rem,min(14vw,15svh),12rem)] font-medium leading-[0.9] tracking-[-0.07em]"
                >
                  {l.label}
                </TLink>
              </div>
            </div>
          ))}
        </nav>

        <div className="menu-foot container absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] font-mono text-[13px] uppercase">
          <a href={`mailto:${site.email}`} className="group py-2">
            {site.email}
          </a>
          <div className="flex gap-5">
            {site.socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="group py-2">
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      <header
        ref={head}
        className="fixed inset-x-0 top-0 z-[100] flex h-14 items-stretch justify-between border-b-[3px] border-black bg-white"
      >
        <div className="flex items-stretch">
          <TLink
            to="/"
            label={site.nav[0].label}
            onClick={closeMenu}
            className="flex items-center px-[var(--page-padding)] font-mono text-lg font-medium leading-none tracking-[-0.05em]"
          >
            {site.name}
          </TLink>
        </div>

        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="fill group hidden min-w-[9.5rem] items-center justify-between gap-4 border-l-[3px] border-black px-7 font-mono text-[13px] uppercase leading-none md:flex"
        >
          {open ? site.menu.close : site.menu.open}
          <Plus open={open} />
        </button>

        <a
          href={`mailto:${site.email}`}
          className="fill group flex items-center gap-3 border-l-[3px] border-black px-5 font-mono text-[13px] uppercase leading-none md:hidden"
        >
          {site.menu.mail}
          <Arrow />
        </a>
      </header>
    </>
  )
}

export default Navbar
