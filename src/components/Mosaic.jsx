import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const rnd = (a, b) => a + Math.random() * (b - a)
const tier = (v) => (v > 0.75 ? 1 : v > 0.5 ? 0.75 : v > 0.25 ? 0.5 : 0.25)

const Mosaic = () => {
  const ref = useRef(null)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current
    const wrap = canvas.parentElement
    const parent = wrap.parentElement
    const ctx = canvas.getContext('2d', { alpha: false })
    const coarse = matchMedia('(pointer: coarse)').matches
    const ptr = { x: 0, y: 0, in: false }
    const last = { x: -1, y: -1 }
    let cell = 16
    let dpr = 1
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
    let nextBurst = 1500

    const paint = () => {
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, cols * cell, rows * cell)
    }
    const size = () => {
      const r = parent.getBoundingClientRect()
      cell = Math.max(10, Math.min(18, Math.round(r.width / 90)))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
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
      paint()
    }
    const show = (on) => {
      if (shown === on) return
      shown = on
      wrap.style.visibility = on ? 'visible' : 'hidden'
    }
    size()
    show(false)
    const ro = new ResizeObserver(size)
    ro.observe(parent)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(parent)

    const light = (x, y, v) => {
      if (x < 0 || y < 0 || x >= cols || y >= rows) return
      const i = y * cols + x
      if (heat[i] < v) heat[i] = v
    }
    const block = (cx, cy, reach) => {
      for (let y = cy - reach; y <= cy + reach; y++) {
        for (let x = cx - reach; x <= cx + reach; x++) {
          const edge = Math.max(Math.abs(x - cx), Math.abs(y - cy))
          light(x, y, edge === 0 ? 1 : edge === 1 ? 0.92 : 0.66)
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
      if (last.x < 0) block(cx, cy, 1)
      else {
        const steps = Math.max(Math.abs(cx - last.x), Math.abs(cy - last.y), 1)
        for (let s = 1; s <= steps; s++) {
          block(Math.round(last.x + ((cx - last.x) * s) / steps), Math.round(last.y + ((cy - last.y) * s) / steps), 1)
        }
        if (steps > 1) scatter(cx, cy, 1, 2)
      }
      last.x = cx
      last.y = cy
    }
    const splat = (cx, cy, power = 1) => {
      block(cx, cy, 2)
      scatter(cx, cy, Math.round(14 * power), 5)
    }

    const move = (e) => {
      if (coarse) return
      ptr.x = e.clientX
      ptr.y = e.clientY
      ptr.in = true
    }
    const down = (e) => {
      if (!visible) return
      const r = canvas.getBoundingClientRect()
      if (e.clientY < r.top || e.clientY > r.bottom) return
      splat(Math.floor((e.clientX - r.left) / cell), Math.floor((e.clientY - r.top) / cell))
    }
    const leave = () => {
      ptr.in = false
      last.x = -1
    }
    const intro = () => splat(Math.floor(cols * 0.72), Math.floor(rows * 0.42), 1.4)
    let t1
    const onLoaded = () => (t1 = setTimeout(intro, 500))
    if (window.__loaded) t1 = setTimeout(intro, 300)
    else window.addEventListener('loaded', onLoaded, { once: true })

    const tick = (_t, raw) => {
      if (!visible) return
      acc += raw
      if (coarse && acc < 32) return
      const dt = Math.min(acc, 50)
      acc = 0

      let at = null
      if (coarse) {
        nextBurst -= dt
        if (nextBurst <= 0) {
          nextBurst = rnd(4500, 7500)
          burst = 2400
          amb += 1.7
        }
        if (burst > 0) {
          burst -= dt
          amb += dt / 1000
          at = [cols * (0.5 + 0.4 * Math.sin(amb * 0.8)), rows * (0.55 + 0.3 * Math.sin(amb * 1.3 + 1))]
        }
      } else if (ptr.in) {
        const r = canvas.getBoundingClientRect()
        at = [(ptr.x - r.left) / cell, (ptr.y - r.top) / cell]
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
      if (!on && !lit) return
      if (!on) {
        paint()
        show(false)
        lit = false
        return
      }
      lit = true
      show(true)
      paint()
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

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down, { passive: true })
    document.documentElement.addEventListener('mouseleave', leave)
    gsap.ticker.add(tick)
    return () => {
      clearTimeout(t1)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      document.documentElement.removeEventListener('mouseleave', leave)
      window.removeEventListener('loaded', onLoaded)
      gsap.ticker.remove(tick)
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden mix-blend-difference">
      <canvas ref={ref} className="absolute left-0 top-0 block" />
    </div>
  )
}

export default Mosaic
