<template>
  <canvas ref="canvasRef" class="music-visualizer"></canvas>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  life: number
  color: [number, number, number]
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let rafId = 0
let particles: Particle[] = []
let gradientEnabled = true
let particleSpawnPerFrame = 1
let maxParticles = 300
let connectionDistance = 100

function getCssNumber(name: string, fallback: number) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? n : fallback
}

function getPalette(): Array<[number, number, number]> {
  const dark = document.documentElement.classList.contains('dark')
  if (dark) {
    return [
      [50, 220, 255],
      [255, 105, 180],
      [140, 240, 120],
      [255, 200, 80],
      [160, 120, 255],
      [255, 120, 120],
      [0, 200, 170]
    ]
  }
  return [
    [255, 99, 132],
    [255, 159, 64],
    [255, 205, 86],
    [75, 192, 192],
    [54, 162, 235],
    [153, 102, 255],
    [255, 102, 204],
    [0, 200, 170]
  ]
}

function readGradientEnabled() {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--musicviz-gradient-enabled').trim()
  gradientEnabled = v ? v !== 'false' : true
  if (canvasRef.value) canvasRef.value.style.zIndex = '-1'
}

function resizeCanvas() {
  if (!canvasRef.value) return
  const ratio = window.devicePixelRatio || 1
  canvasRef.value.width = Math.floor(window.innerWidth * ratio)
  canvasRef.value.height = Math.floor(window.innerHeight * ratio)
  ctx!.setTransform(ratio, 0, 0, ratio, 0, 0)
}

function spawnParticles(count = particleSpawnPerFrame) {
  const allowed = Math.min(count, Math.max(0, maxParticles - particles.length))
  for (let i = 0; i < allowed; i++) {
    const palette = getPalette()
    const c = palette[Math.floor(Math.random() * palette.length)]
    particles.push({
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

function drawBackground() {
  if (!ctx) return
  const w = window.innerWidth
  const h = window.innerHeight
  ctx.clearRect(0, 0, w, h)
  if (gradientEnabled) {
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

function drawParticles() {
  if (!ctx) return
  for (const p of particles) {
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
  particles = particles.filter(p => p.life > 0)
}

function drawConnections() {
  if (!ctx) return
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i]
      const b = particles[j]
      const dx = a.x - b.x
      const dy = a.y - b.y
      const d = Math.sqrt(dx * dx + dy * dy)
      if (d < connectionDistance) {
        const alpha = 1 - d / connectionDistance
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

function animate() {
  particleSpawnPerFrame = getCssNumber('--musicviz-particles-per-frame', 1)
  maxParticles = getCssNumber('--musicviz-max-particles', 300)
  connectionDistance = getCssNumber('--musicviz-connection-distance', 100)
  readGradientEnabled()
  drawBackground()
  spawnParticles()
  drawParticles()
  drawConnections()
  rafId = requestAnimationFrame(animate)
}

onMounted(() => {
  const canvas = canvasRef.value!
  ctx = canvas.getContext('2d')
  resizeCanvas()
  animate()
  window.addEventListener('resize', resizeCanvas)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(rafId)
  window.removeEventListener('resize', resizeCanvas)
})
</script>

<style scoped>
.music-visualizer {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  z-index: -1;
  pointer-events: none;
}
</style>
