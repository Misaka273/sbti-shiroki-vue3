type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  life: number
  color: [number, number, number]
}

export class MusicVisualizer {
  private container: HTMLElement | null = null
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private particles: Particle[] = []
  private raf = 0
  private gradientEnabled = true
  private particleSpawnPerFrame = 1
  private maxParticles = 300
  private connectionDistance = 100
  private paletteLight: Array<[number, number, number]> = [
    [255, 99, 132],
    [255, 159, 64],
    [255, 205, 86],
    [75, 192, 192],
    [54, 162, 235],
    [153, 102, 255],
    [255, 102, 204],
    [0, 200, 170]
  ]
  private paletteDark: Array<[number, number, number]> = [
    [50, 220, 255],
    [255, 105, 180],
    [140, 240, 120],
    [255, 200, 80],
    [160, 120, 255],
    [255, 120, 120],
    [0, 200, 170]
  ]

  constructor() {
    this.canvas = document.createElement('canvas')
    const c = this.canvas.getContext('2d') as CanvasRenderingContext2D
    this.ctx = c
    this.canvas.style.position = 'fixed'
    this.canvas.style.top = '0'
    this.canvas.style.left = '0'
    this.canvas.style.width = '100%'
    this.canvas.style.height = '100vh'
    this.canvas.style.pointerEvents = 'none'
    this.canvas.style.zIndex = '-1'
    window.addEventListener('resize', this.resizeCanvas)
    this.resizeCanvas()
    this.updateGradientEnabled()
    this.animate = this.animate.bind(this)
    this.drawBackground = this.drawBackground.bind(this)
  }

  private updateGradientEnabled() {
    const v = getComputedStyle(document.documentElement).getPropertyValue('--musicviz-gradient-enabled').trim()
    this.gradientEnabled = v ? v !== 'false' : true
    this.canvas.style.zIndex = '-1'
  }

  private resizeCanvas = () => {
    const ratio = window.devicePixelRatio || 1
    this.canvas.width = Math.floor(window.innerWidth * ratio)
    this.canvas.height = Math.floor(window.innerHeight * ratio)
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  }

  private spawnParticles(count = this.particleSpawnPerFrame) {
    const allowed = Math.min(count, Math.max(0, this.maxParticles - this.particles.length))
    for (let i = 0; i < allowed; i++) {
      const palette = document.documentElement.classList.contains('dark') ? this.paletteDark : this.paletteLight
      const c = palette[Math.floor(Math.random() * palette.length)]
      this.particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        size: 1 + Math.random() * 2,
        life: 1,
        color: c
      })
    }
  }

  private drawBackground() {
    const w = window.innerWidth
    const h = window.innerHeight
    const ctx = this.ctx
    ctx.clearRect(0, 0, w, h)
    if (this.gradientEnabled) {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      const dark = document.documentElement.classList.contains('dark')
      if (dark) {
        g.addColorStop(0, 'rgba(10, 10, 25, 1)')
        g.addColorStop(1, 'rgba(2, 2, 10, 1)')
      } else {
        g.addColorStop(0, 'rgba(240, 245, 255, 1)')
        g.addColorStop(1, 'rgba(220, 230, 255, 1)')
      }
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
    }
    ctx.strokeStyle = document.documentElement.classList.contains('dark') ? 'rgba(120, 130, 160, 0.15)' : 'rgba(80, 100, 160, 0.15)'
    ctx.lineWidth = 1
    for (let x = 0; x < w; x += 50) {
      ctx.beginPath()
      ctx.moveTo(x + 0.5, 0)
      ctx.lineTo(x + 0.5, h)
      ctx.stroke()
    }
    for (let y = 0; y < h; y += 50) {
      ctx.beginPath()
      ctx.moveTo(0, y + 0.5)
      ctx.lineTo(w, y + 0.5)
      ctx.stroke()
    }
  }

  private drawParticles() {
    const ctx = this.ctx
    for (const p of this.particles) {
      p.x += p.vx
      p.y += p.vy
      p.vx *= 0.99
      p.vy *= 0.99
      p.life -= 0.01
      const [r, g, b] = p.color
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.85)`
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()
    }
    this.particles = this.particles.filter(p => p.life > 0)
  }

  private drawConnections() {
    const ctx = this.ctx
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const a = this.particles[i]
        const b = this.particles[j]
        const dx = a.x - b.x
        const dy = a.y - b.y
        const d = Math.sqrt(dx * dx + dy * dy)
        if (d < this.connectionDistance) {
          const alpha = 1 - d / this.connectionDistance
          const ra = (a.color[0] + b.color[0]) / 2
          const ga = (a.color[1] + b.color[1]) / 2
          const ba = (a.color[2] + b.color[2]) / 2
          ctx.strokeStyle = `rgba(${ra}, ${ga}, ${ba}, ${alpha})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
        }
      }
    }
  }

  private animate() {
    const rootStyle = getComputedStyle(document.documentElement)
    const pf = Number(rootStyle.getPropertyValue('--musicviz-particles-per-frame').trim())
    const mp = Number(rootStyle.getPropertyValue('--musicviz-max-particles').trim())
    const cd = Number(rootStyle.getPropertyValue('--musicviz-connection-distance').trim())
    if (Number.isFinite(pf) && pf > 0) this.particleSpawnPerFrame = pf
    if (Number.isFinite(mp) && mp > 0) this.maxParticles = mp
    if (Number.isFinite(cd) && cd > 0) this.connectionDistance = cd
    this.updateGradientEnabled()
    this.drawBackground()
    this.spawnParticles()
    this.drawParticles()
    this.drawConnections()
    this.raf = requestAnimationFrame(this.animate)
  }

  mount(container?: HTMLElement) {
    this.container = container || document.body
    this.container.appendChild(this.canvas)
    this.raf = requestAnimationFrame(this.animate)
  }

  unmount() {
    cancelAnimationFrame(this.raf)
    window.removeEventListener('resize', this.resizeCanvas)
    if (this.canvas.parentElement) this.canvas.parentElement.removeChild(this.canvas)
    this.particles = []
  }
}

export function createMusicVisualizer() {
  const mv = new MusicVisualizer()
  mv.mount()
  return mv
}
