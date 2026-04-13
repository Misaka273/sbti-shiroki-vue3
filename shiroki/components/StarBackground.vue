<template>
  <canvas ref="canvasRef" class="star-background"></canvas>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'

const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let rafId = 0
let stars: Array<{
  x: number
  y: number
  radius: number
  alpha: number
  delta: number
  color: [number, number, number]
  speed: number
}> = []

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

const starCount = 200

function initStars(width: number, height: number) {
  const palette = getPalette()
  stars = Array.from({ length: starCount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: 0.5 + Math.random() * 2,
    alpha: 0.1 + Math.random() * 0.8,
    delta: 0.005 + Math.random() * 0.015,
    color: palette[Math.floor(Math.random() * palette.length)],
    speed: 0.3 + Math.random() * 0.7
  }))
}

function draw() {
  if (!ctx || !canvasRef.value) return
  const canvas = canvasRef.value
  const width = (canvas.width = window.innerWidth)
  const height = (canvas.height = window.innerHeight)
  ctx.clearRect(0, 0, width, height)

  for (const s of stars) {
    s.alpha += s.delta
    if (s.alpha > 0.9 || s.alpha < 0.1) s.delta = -s.delta
    s.y -= s.speed
    if (s.y < -s.radius * 4) s.y = height + s.radius * 4

    const [r, g, b] = s.color
    const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.radius * 4)
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${s.alpha})`)
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2)
    ctx.fill()
  }
}

function animate() {
  draw()
  rafId = requestAnimationFrame(animate)
}

function handleResize() {
  if (!canvasRef.value) return
  initStars(window.innerWidth, window.innerHeight)
}

onMounted(() => {
  const canvas = canvasRef.value!
  ctx = canvas.getContext('2d')
  initStars(window.innerWidth, window.innerHeight)
  animate()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(rafId)
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.star-background {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  z-index: -2;
  pointer-events: none;
  background: radial-gradient(ellipse at bottom, transparent 0%, transparent 100%);
}
</style>
