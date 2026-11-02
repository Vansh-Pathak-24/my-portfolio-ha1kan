import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const LENS = 44
const INNER = LENS - 6
const SCALE = 1.5
const TEXT = [
  'color',
  'fontFamily',
  'fontSize',
  'fontWeight',
  'fontStyle',
  'letterSpacing',
  'lineHeight',
  'textTransform',
]

const backdrop = (el) => {
  for (let n = el; n; n = n.parentElement) {
    const c = getComputedStyle(n).backgroundColor
    const parts = c.match(/rgba?\(([^)]+)\)/)?.[1].split(',')
    if (parts && (parts.length < 4 || parseFloat(parts[3]) > 0)) return c
  }
  return '#fff'
}

const dark = (c) => {
  const [R, G, B] = c.match(/[\d.]+/g).map(Number)
  return 0.299 * R + 0.587 * G + 0.114 * B < 110
}

const Cursor = () => {
  const pos = useRef(null)
  const dot = useRef(null)
  const lens = useRef(null)
  const holder = useRef(null)

  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches) return
    document.documentElement.classList.add('has-cursor')

    const x = gsap.quickTo(pos.current, 'x', { duration: 0.18, ease: 'power3' })
    const y = gsap.quickTo(pos.current, 'y', { duration: 0.18, ease: 'power3' })
    let shown = false
    let hot = null
    let lit = false
    let ink = null

    const move = (e) => {
      if (!shown) {
        shown = true
        gsap.set(pos.current, { x: e.clientX, y: e.clientY })
        gsap.to(pos.current, { opacity: 1, duration: 0.2, overwrite: 'auto' })
      }
      x(e.clientX)
      y(e.clientY)
    }

    const leave = () => {
      shown = false
      gsap.to(pos.current, { opacity: 0, duration: 0.2, overwrite: 'auto' })
    }

    const spin = () => {
      if (!hot) return
      const r = hot.getBoundingClientRect()
      const px = gsap.getProperty(pos.current, 'x') - r.left
      const py = gsap.getProperty(pos.current, 'y') - r.top
      holder.current.style.transform = `translate(${INNER / 2 - px * SCALE}px, ${INNER / 2 - py * SCALE}px) scale(${SCALE})`
    }

    const build = (t) => {
      const r = t.getBoundingClientRect()
      const ctx = getComputedStyle(t.parentElement)
      TEXT.forEach((k) => (holder.current.style[k] = ctx[k]))
      holder.current.style.width = `${r.width}px`
      holder.current.style.height = `${r.height}px`
      lens.current.style.backgroundColor = backdrop(t.parentElement)
      const copy = t.cloneNode(true)
      copy.removeAttribute('id')
      copy.removeAttribute('href')
      copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'))
      copy.style.margin = '0'
      copy.style.width = '100%'
      copy.style.height = '100%'
      holder.current.replaceChildren(copy)
      requestAnimationFrame(() => copy.classList.add('is-hot'))
      spin()
    }

    const arm = (t) => {
      build(t)
      gsap.ticker.add(spin)
      if (lit) return
      lit = true
      gsap.to(lens.current, { opacity: 1, duration: 0.2, delay: 0.12, overwrite: 'auto' })
    }

    const disarm = () => {
      lit = false
      gsap.ticker.remove(spin)
      gsap.to(lens.current, {
        opacity: 0,
        duration: 0.12,
        overwrite: 'auto',
        onComplete: () => !lit && holder.current.replaceChildren(),
      })
    }

    let last = null
    const apply = (target) => {
      last = target
      const t = target.closest?.('a,button') || null
      const tone = dark(backdrop(t ? t.parentElement : target)) ? '#fff' : '#000'
      if (t === hot && tone === ink) return
      const same = t === hot
      hot = t
      ink = tone
      gsap.to(dot.current, {
        width: t ? LENS : 10,
        height: t ? LENS : 10,
        borderColor: t ? '#fff' : tone,
        backgroundColor: t ? 'rgba(0,0,0,0)' : tone,
        duration: 0.35,
        ease: 'expo.out',
      })
      if (same) return
      if (t) arm(t)
      else disarm()
    }
    const over = (e) => apply(e.target)
    const click = () => {
      hot = null
      requestAnimationFrame(() => (last && last.isConnected ? apply(last) : disarm()))
    }

    const side = (e) => {
      const el = e.target.closest?.('.fill')
      if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--o', e.clientY < r.top + r.height / 2 ? '0%' : '100%')
    }

    window.addEventListener('mousemove', move, { passive: true })
    window.addEventListener('mouseover', over)
    window.addEventListener('click', click)
    document.documentElement.addEventListener('mouseleave', leave)
    document.addEventListener('pointerover', side)
    document.addEventListener('pointerout', side)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseover', over)
      window.removeEventListener('click', click)
      document.documentElement.removeEventListener('mouseleave', leave)
      document.removeEventListener('pointerover', side)
      document.removeEventListener('pointerout', side)
      gsap.ticker.remove(spin)
    }
  }, [])

  return (
    <div ref={pos} className="pointer-events-none fixed left-0 top-0 z-[300] opacity-0">
      <div
        ref={dot}
        className="relative h-[10px] w-[10px] -translate-x-1/2 -translate-y-1/2 overflow-hidden border-[3px]"
        style={{ borderColor: '#000', backgroundColor: '#000' }}
      >
        <div
          ref={lens}
          aria-hidden="true"
          style={{ width: INNER, height: INNER }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden opacity-0"
        >
          <div ref={holder} className="absolute left-0 top-0 origin-top-left" />
        </div>
      </div>
    </div>
  )
}

export default Cursor
