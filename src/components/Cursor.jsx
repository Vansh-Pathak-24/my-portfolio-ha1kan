import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const Cursor = () => {
  const pos = useRef(null)
  const dot = useRef(null)

  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches) return
    document.documentElement.classList.add('has-cursor')

    const x = gsap.quickTo(pos.current, 'x', { duration: 0.18, ease: 'power3' })
    const y = gsap.quickTo(pos.current, 'y', { duration: 0.18, ease: 'power3' })
    let shown = false
    let mode = ''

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

    let last = null
    const apply = (target) => {
      last = target
      const t = target.closest?.('a,button')
      const key = t ? 'link' : ''
      if (key === mode) return
      mode = key
      gsap.to(dot.current, {
        width: t ? 36 : 10,
        height: t ? 36 : 10,
        backgroundColor: t ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)',
        duration: 0.35,
        ease: 'expo.out',
      })
    }
    const over = (e) => apply(e.target)
    const click = () => {
      mode = ''
      requestAnimationFrame(() => last && apply(last))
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
    }
  }, [])

  return (
    <div ref={pos} className="pointer-events-none fixed left-0 top-0 z-[300] opacity-0">
      <div
        ref={dot}
        className="relative h-[10px] w-[10px] -translate-x-1/2 -translate-y-1/2 border-[3px] border-black bg-black shadow-[0_0_0_2px_#fff]"
      />
    </div>
  )
}

export default Cursor
