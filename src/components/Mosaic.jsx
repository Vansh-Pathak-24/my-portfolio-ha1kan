import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const rnd = (a, b) => a + Math.random() * (b - a)
const tier = (v) => (v > 0.75 ? 1 : v > 0.5 ? 0.75 : v > 0.25 ? 0.5 : 0.25)

const Mosaic = ({ opening = true }) => {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const wrap = canvas.parentElement
    const parent = wrap.parentElement
    const ctx = canvas.getContext('2d')
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = matchMedia('(pointer: coarse)').matches
    const reach = 2
    const falloff = coarse ? [1, 0.72, 0.42] : [1, 0.92, 0.66]
    const lift = 36
    const ptr = { x: 0, y: 0, in: false }
    const last = { x: -1, y: -1 }
    let cell = 16
    let cols = 0
    let rows = 0
    let heat = new Float32Array(0)
    let pace = new Float32Array(0)
    let visible = true
    let shown = true
    let lit = false
    let acc = 0
    let amb = 0
    let burst = 0
    let nextBurst = 1200

    const wipe = () => ctx.clearRect(0, 0, cols * cell, rows * cell)
    const show = (on) => {
      if (shown === on) return
      shown = on
      wrap.style.visibility = on ? 'visible' : 'hidden'
    }
    const size = () => {
      const r = parent.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      cell = Math.max(10, Math.min(18, Math.round(r.width / 90)))
      cols = Math.ceil(r.width / cell)
      rows = Math.ceil(r.height / cell)
      canvas.width = cols * cell * dpr
      canvas.height = rows * cell * dpr
      canvas.style.width = `${cols * cell}px`
      canvas.style.height = `${rows * cell}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      heat = new Float32Array(cols * rows)
      pace = Float32Array.from(heat, () => rnd(0.8, 1.25))
      last.x = -1
      lit = false
      show(false)
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(parent)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(parent)

    const light = (x, y, v) => {
      if (x < 0 || y < 0 || x >= cols || y >= rows) return
      const i = y * cols + x
      if (heat[i] < v) heat[i] = v
    }
    const block = (cx, cy, span) => {
      for (let y = cy - span; y <= cy + span; y++) {
        for (let x = cx - span; x <= cx + span; x++) {
          const edge = Math.max(Math.abs(x - cx), Math.abs(y - cy))
          light(x, y, falloff[Math.min(edge, 2)])
        }
      }
    }
    const scatter = (cx, cy, n, spread) => {
      for (let i = 0; i < n; i++) {
        light(cx + Math.round(rnd(-spread, spread)), cy + Math.round(rnd(-spread, spread)), rnd(0.4, 0.95))
      }
    }
    const drag = (cx, cy) => {
      if (cx === last.x && cy === last.y) return
      if (last.x < 0) block(cx, cy, reach)
      else {
        const steps = Math.max(Math.abs(cx - last.x), Math.abs(cy - last.y), 1)
        for (let s = 1; s <= steps; s++) {
          block(
            Math.round(last.x + ((cx - last.x) * s) / steps),
            Math.round(last.y + ((cy - last.y) * s) / steps),
            reach
          )
        }
        if (steps > 1) scatter(cx, cy, 1, reach + 1)
      }
      last.x = cx
      last.y = cy
    }
    const splat = (cx, cy, power = 1) => {
      block(cx, cy, 2)
      scatter(cx, cy, Math.round(14 * power), 5)
    }

    const aim = (x, y) => {
      ptr.x = x
      ptr.y = y
      ptr.in = true
    }
    const hit = (x, y) => {
      if (!visible) return
      const r = canvas.getBoundingClientRect()
      if (y < r.top || y > r.bottom) return
      splat(Math.floor((x - r.left) / cell), Math.floor((y - r.top) / cell))
    }
    const track = (e) => {
      if (e.pointerType === 'touch') return
      aim(e.clientX, e.clientY)
    }
    const press = (e) => {
      if (e.pointerType === 'touch') return
      aim(e.clientX, e.clientY)
      hit(e.clientX, e.clientY)
    }
    const leave = () => {
      ptr.in = false
      last.x = -1
    }
    const touch = { x: 0, y: 0, moved: false }
    const touchStart = (e) => {
      const t = e.touches[0]
      touch.x = t.clientX
      touch.y = t.clientY
      touch.moved = false
      aim(t.clientX, t.clientY - lift)
    }
    const touchMove = (e) => {
      const t = e.touches[0]
      if (Math.hypot(t.clientX - touch.x, t.clientY - touch.y) > 10) touch.moved = true
      aim(t.clientX, t.clientY - lift)
    }
    const touchEnd = () => {
      if (!touch.moved) hit(touch.x, touch.y)
      leave()
    }
    const intro = () => splat(Math.floor(cols * 0.72), Math.floor(rows * 0.42), 1.4)
    let t1
    const onLoaded = () => (t1 = setTimeout(intro, 500))
    if (!calm && opening) {
      if (window.__loaded) t1 = setTimeout(intro, 300)
      else window.addEventListener('loaded', onLoaded, { once: true })
    }

    const tick = (_t, raw) => {
      if (!visible) return
      acc += raw
      if (coarse && !ptr.in && acc < 32) return
      const dt = Math.min(acc, 50)
      acc = 0

      let at = null
      if (ptr.in) {
        const r = canvas.getBoundingClientRect()
        at = [(ptr.x - r.left) / cell, (ptr.y - r.top) / cell]
      } else if (coarse && !calm) {
        nextBurst -= dt
        if (nextBurst <= 0) {
          nextBurst = rnd(2500, 4500)
          burst = 2200
          amb = rnd(0, 6.28)
          last.x = -1
        }
        if (burst > 0) {
          burst -= dt
          amb += (dt / 1000) * 0.8
          at = [cols * (0.5 + 0.38 * Math.sin(amb * 0.9)), rows * (0.5 + 0.3 * Math.sin(amb * 1.45 + 1.3))]
        }
      }
      if (at) drag(Math.floor(at[0]), Math.floor(at[1]))
      else last.x = -1

      let on = false
      for (let i = 0; i < heat.length; i++) {
        if (heat[i] > 0) {
          heat[i] = Math.max(0, heat[i] - (dt * pace[i]) / 1400)
          if (heat[i] > 0) on = true
        }
      }
      if (!on) {
        if (lit) {
          wipe()
          show(false)
          lit = false
        }
        return
      }
      lit = true
      show(true)
      wipe()
      ctx.fillStyle = '#fff'
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const v = heat[y * cols + x]
          if (v <= 0) continue
          const side = Math.max(2, Math.round(cell * tier(v)))
          const gap = (cell - side) >> 1
          ctx.fillRect(x * cell + gap, y * cell + gap, side, side)
        }
      }
    }

    window.addEventListener('pointermove', track, { passive: true })
    window.addEventListener('pointerdown', press, { passive: true })
    window.addEventListener('touchstart', touchStart, { passive: true })
    window.addEventListener('touchmove', touchMove, { passive: true })
    window.addEventListener('touchend', touchEnd, { passive: true })
    window.addEventListener('touchcancel', leave, { passive: true })
    document.documentElement.addEventListener('mouseleave', leave)
    gsap.ticker.add(tick)
    return () => {
      clearTimeout(t1)
      window.removeEventListener('pointermove', track)
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('touchstart', touchStart)
      window.removeEventListener('touchmove', touchMove)
      window.removeEventListener('touchend', touchEnd)
      window.removeEventListener('touchcancel', leave)
      window.removeEventListener('loaded', onLoaded)
      document.documentElement.removeEventListener('mouseleave', leave)
      gsap.ticker.remove(tick)
      ro.disconnect()
      io.disconnect()
    }
  }, [opening])

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden mix-blend-difference">
      <canvas ref={ref} className="absolute left-0 top-0 block" />
    </div>
  )
}

export default Mosaic
