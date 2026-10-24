import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { NAV_H, scrollToTarget } from '../lib/lenis'
import { calm } from '../lib/reveal'
import { site } from '../lib/site'
import TLink from './TLink'
import Preview from './Preview'
import { Arrow, Plus } from './Icons'

gsap.registerPlugin(ScrollTrigger)
const L = site.labels

const Rows = ({ items }) => {
  const ul = useRef(null)
  const timer = useRef(0)
  const pointer = useRef(null)
  const [open, setOpen] = useState(-1)
  const [pv, setPv] = useState({ i: -1, on: false })

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.row-title').forEach((el) => {
        const extras = el.closest('li').querySelectorAll('.row-fade')
        gsap.set(el, { yPercent: 110 })
        if (!calm()) gsap.set(extras, { opacity: 0, y: 14 })
        let shown = false
        const show = (instant) => {
          if (shown) return
          shown = true
          gsap.to(el, { yPercent: 0, duration: instant ? 0 : 1, ease: 'expo.out' })
          gsap.to(extras, {
            opacity: 1,
            y: 0,
            duration: instant ? 0 : 0.9,
            delay: instant ? 0 : 0.15,
            stagger: instant ? 0 : 0.08,
            ease: 'expo.out',
            clearProps: 'opacity,transform',
          })
        }
        ScrollTrigger.create({
          trigger: el,
          start: 'top 95%',
          onEnter: () => show(),
          onEnterBack: () => show(),
          onRefresh: (s) => s.progress === 1 && show(true),
        })
      })
    }, ul)
    return () => {
      ctx.revert()
      clearTimeout(timer.current)
    }
  }, [])

  useEffect(() => {
    const track = (e) => {
      if (e.pointerType === 'mouse') pointer.current = { x: e.clientX, y: e.clientY }
    }
    const forget = () => {
      pointer.current = null
    }
    window.addEventListener('pointermove', track, { passive: true })
    document.documentElement.addEventListener('mouseleave', forget)
    return () => {
      window.removeEventListener('pointermove', track)
      document.documentElement.removeEventListener('mouseleave', forget)
    }
  }, [])

  useEffect(() => {
    if (!pv.on) return
    let frame = 0
    const sync = () => {
      frame = 0
      const at = pointer.current
      if (!at) return
      let node = document.elementFromPoint(at.x, at.y)
      while (node && node.parentElement !== ul.current) node = node.parentElement
      const i = node ? [...ul.current.children].indexOf(node) : -1
      setPv((p) => {
        if (i === -1 || !items[i].skills) return p.on ? { ...p, on: false } : p
        return p.i === i ? p : { i, on: true }
      })
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(sync)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [pv.on, items])

  const toggle = (i) => {
    const li = ul.current.children[i]
    const next = open === i ? -1 : i
    if (next !== -1) {
      const prev = open !== -1 && open < i ? ul.current.children[open].querySelector('[data-inner]') : null
      const top = li.getBoundingClientRect().top + window.scrollY - (prev ? prev.scrollHeight : 0)
      const y = top - (top > window.scrollY ? 16 : NAV_H + 16)
      scrollToTarget(Math.max(0, y), { offset: 0, duration: 1.2 })
    }
    setOpen(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => ScrollTrigger.refresh(), 950)
  }

  return (
    <>
      <ul ref={ul}>
        {items.map((it, i) => {
          const expandable = !!it.desc
          const isOpen = open === i

          const inner = (
            <div className="container grid grid-cols-[2.25rem_1fr_auto] items-baseline gap-3 py-7 md:grid-cols-[4rem_1fr_13rem_6rem] md:gap-4 md:py-9">
              <span className="row-fade inline-flex size-8 items-center justify-center self-center border-[3px] border-current font-mono text-[13px] font-bold">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="block min-w-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-3">
                <span className="block overflow-hidden pb-[0.12em] pr-[0.12em]">
                  <span className="row-title block text-[clamp(1.75rem,5.6vw,6rem)] font-bold italic leading-[0.92] tracking-[-0.07em]">
                    {it.title}
                  </span>
                </span>
                <span className="mt-2 block font-mono text-[13px] uppercase opacity-60 md:hidden">{it.meta}</span>
              </span>
              <span className="row-fade hidden self-center font-mono text-[13px] uppercase md:block">{it.meta}</span>
              <span className="row-fade flex items-center justify-end gap-3 self-center font-mono text-[13px]">
                {it.year}
                {expandable ? (
                  <Plus open={isOpen} />
                ) : (
                  (it.to || it.href) && (
                    <Arrow className="-translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                  )
                )}
              </span>
            </div>
          )

          let head
          if (expandable) {
            head = (
              <button
                type="button"
                onClick={() => toggle(i)}
                aria-expanded={isOpen}
                aria-controls={`row-panel-${i}`}
                className="fill group block w-full text-left"
              >
                {inner}
              </button>
            )
          } else if (it.to) {
            head = (
              <TLink to={it.to} label={it.label || it.title} className="fill group block">
                {inner}
              </TLink>
            )
          } else if (it.href) {
            head = (
              <a href={it.href} className="fill group block">
                {inner}
              </a>
            )
          } else {
            head = <div className="fill group block">{inner}</div>
          }

          let action = <span className="btn border-black/25 opacity-60">{L.inProgress}</span>
          if (it.href)
            action = (
              <a
                href={it.href}
                target="_blank"
                rel="noreferrer"
                className="btn fill group w-full justify-between md:w-auto md:justify-center"
              >
                {L.visit}
                <Arrow />
              </a>
            )
          else if (it.to)
            action = (
              <TLink
                to={it.to}
                label={it.label || it.title}
                className="btn fill group w-full justify-between md:w-auto md:justify-center"
              >
                {L.open}
                <Arrow dir="e" />
              </TLink>
            )

          return (
            <li
              key={it.title}
              data-open={isOpen}
              className="border-b-[3px] border-black"
              onPointerEnter={(e) => it.skills && e.pointerType === 'mouse' && setPv({ i, on: true })}
              onPointerLeave={() => setPv((p) => ({ ...p, on: false }))}
            >
              {head}
              {expandable && (
                <div
                  id={`row-panel-${i}`}
                  role="region"
                  inert={!isOpen}
                  className={`grid transition-[grid-template-rows] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] ${
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div data-inner className="min-h-0 overflow-hidden">
                    <div className="container grid gap-8 pb-10 pt-6 md:grid-cols-[4rem_1fr_13rem_6rem] md:gap-4 md:pb-14 md:pt-8">
                      <div className="hidden md:block" />
                      <div>
                        <p
                          className="rv max-w-[34rem] text-[clamp(1.15rem,1.8vw,1.7rem)] font-medium leading-[1.14] tracking-[-0.035em]"
                          style={{ '--i': 0 }}
                        >
                          {it.desc}
                        </p>
                        <div className="rv mt-8" style={{ '--i': 2 }}>
                          {action}
                        </div>
                      </div>
                      <ul
                        className="rv grid grid-cols-2 gap-x-4 font-mono text-[13px] uppercase md:mt-1 md:block"
                        style={{ '--i': 1 }}
                      >
                        {(it.skills || []).map((s) => (
                          <li key={s} className="border-t border-black py-2 md:last:border-b">
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <Preview item={items[pv.i]} index={pv.i} on={pv.on && open !== pv.i} />
    </>
  )
}

export default Rows
