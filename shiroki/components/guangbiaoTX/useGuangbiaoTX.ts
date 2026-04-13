let container: HTMLElement | null = null
let lastX = 0
let lastY = 0
let direction = 1
const distToDraw = 50
const fsize = [10, 12, 14, 16, 18]
const colorsLight = ['#ff6b6b', '#3b82f6', '#00e5ff', '#ff69b4', '#a78bfa']
const colorsDark = ['#50dcff', '#ff69b4', '#8cf078', '#ffc850', '#a78bfa', '#00c8aa']
let lastColor: string | null = null
let lastSize: number | null = null
const activeStars: Array<{ el: HTMLElement; ox: number; oy: number; x: number; y: number; vx: number; vy: number; ax: number; ay: number; rot: number; vrot: number; life: number; }> = []
let ticking = false
let windPhase = 0
let prevTime = 0

function ensureContainer() {
  if (container) return
  const el = document.createElement('div')
  el.id = 'guangbiao-container'
  document.body.appendChild(el)
  container = el
}

function pick<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function pickDistinct<T>(arr: T[], exclude: T | null) {
  if (arr.length === 0) return undefined as unknown as T
  if (arr.length === 1) return arr[0]
  let v = pick(arr)
  if (exclude !== null && v === exclude) {
    const i = (arr.indexOf(v) + 1) % arr.length
    v = arr[i]
  }
  return v
}

function currentColors() {
  return document.documentElement.classList.contains('dark') ? colorsDark : colorsLight
}

export function useGuangbiaoTX() {
  ensureContainer()
  const radios = document.querySelectorAll<HTMLInputElement>('input[name="trailside"]')
  radios.forEach(r => {
    r.addEventListener('change', () => {
      const v = Number(r.value)
      direction = Number.isFinite(v) && (v === 1 || v === -1) ? v : 1
    })
  })

  window.addEventListener('mousemove', e => {
    if (!container) return
    const dx = e.clientX - lastX
    const dy = e.clientY - lastY
    const d = Math.sqrt(dx * dx + dy * dy)
    if (d < distToDraw) return
    lastX = e.clientX
    lastY = e.clientY
    const star = document.createElement('span')
    star.className = 'star'
    const color = pickDistinct(currentColors(), lastColor)
    const size = pickDistinct(fsize, lastSize)
    lastColor = color
    lastSize = size
    star.style.left = `${e.clientX}px`
    star.style.top = `${e.clientY}px`
    star.style.color = color
    star.style.fontSize = `${size}px`
    star.style.opacity = '1'
    star.style.transform = 'translate3d(0,0,0) rotate(0deg)'
    container.appendChild(star)
    const baseV = 0.08
    const vx = dx * baseV + (Math.random() - 0.5) * 1
    const vy = dy * baseV + direction * (0.5 + Math.random() * 1.2)
    const ax = (Math.random() - 0.5) * 0.01
    const ay = direction * 0.02
    const vrot = (Math.random() - 0.5) * 0.5
    activeStars.push({ el: star, ox: e.clientX, oy: e.clientY, x: 0, y: 0, vx, vy, ax, ay, rot: 0, vrot, life: 1 })
    if (!ticking) {
      ticking = true
      requestAnimationFrame(tick)
    }
  })
}

function tick(time: number) {
  if (!prevTime) prevTime = time
  const dt = Math.min((time - prevTime) / 1000, 0.05)
  prevTime = time
  windPhase += dt * 0.6
  const windX = Math.sin(windPhase) * 0.06
  const w = window.innerWidth
  const h = window.innerHeight
  for (let i = activeStars.length - 1; i >= 0; i--) {
    const s = activeStars[i]
    const gust = (Math.random() - 0.5) * 0.02
    s.vx += s.ax + windX + gust
    s.vy += s.ay
    s.vx *= 0.985
    s.vy *= 0.99
    s.x += s.vx
    s.y += s.vy
    s.rot += s.vrot
    s.vrot *= 0.995
    s.life -= dt * 0.25
    const tx = `translate3d(${s.x}px, ${s.y}px, 0) rotate(${s.rot}deg)`
    s.el.style.transform = tx
    s.el.style.opacity = String(Math.max(0, s.life))
    const absX = s.ox + s.x
    const absY = s.oy + s.y
    if (s.life <= 0 || absY > h + 40 || absX < -40 || absX > w + 40) {
      s.el.remove()
      activeStars.splice(i, 1)
    }
  }
  if (activeStars.length > 0) {
    requestAnimationFrame(tick)
  } else {
    ticking = false
  }
}
