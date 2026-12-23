'use client'

import { useEffect, useRef } from 'react'

import { cn } from '@/utilities/ui'

import { markIntroSeen, RIDER_TEXTURE } from './intro'
import { FRAGMENT_SHADER, VERTEX_SHADER } from './shaders'

type Point = { x: number; y: number }

const DRAWING = { width: 400, height: 560 }
/** Where the light waits: just in front of and above the helmet. */
const REST: Point = { x: 350, y: -10 }
/** On touch screens, scrolling carries the light along these points: visor, chin, then shoulder and patch. */
const SCROLL_PATH: Point[] = [REST, { x: 395, y: 170 }, { x: 250, y: 330 }, { x: 60, y: 360 }]
const INTRO_MS = 2200

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(type)
    if (!program || !shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  if (!program) return null
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

/**
 * The skeleton rider, lit by the pointer, or by scroll and taps on touch screens.
 * Draws only while the light is moving. Holds a still, lit frame under reduced motion.
 */
export function Rider({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas?.getContext('webgl')
    if (!canvas || !gl || !gl.getExtension('OES_standard_derivatives')) return
    const program = createProgram(gl)
    if (!program) return

    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const corner = gl.getAttribLocation(program, 'a')
    gl.enableVertexAttribArray(corner)
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
    const lightUniform = gl.getUniformLocation(program, 'L')
    const strengthUniform = gl.getUniformLocation(program, 'on')
    const texture = gl.createTexture()

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const touch = window.matchMedia('(hover: none)').matches
    const listeners = new AbortController()
    const { signal } = listeners

    let light: Point = { ...REST }
    let target: Point = { ...REST }
    let strength = 1
    let ready = false
    let frame = 0
    let introStart: number | null = null
    let introPlaying = false

    // The headline shares the rider's light (see `.rider-lit-text` in globals.css).
    const litText = still ? null : document.querySelector<HTMLElement>('[data-rider-lights]')

    const lightText = () => {
      if (!litText) return
      const rider = canvas.getBoundingClientRect()
      const text = litText.getBoundingClientRect()
      const x = rider.left + (1 - light.x / DRAWING.width) * rider.width - text.left
      const y = rider.top + (light.y / DRAWING.height) * rider.height - text.top
      litText.style.setProperty('--light-x', `${x.toFixed(1)}px`)
      litText.style.setProperty('--light-y', `${y.toFixed(1)}px`)
      litText.style.setProperty('--light-on', strength.toFixed(3))
    }

    const draw = () => {
      if (!ready) return
      lightText()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.round(canvas.clientWidth * ratio)
      const height = Math.round(canvas.clientHeight * ratio)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      gl.viewport(0, 0, width, height)
      gl.uniform2f(lightUniform, light.x, light.y)
      gl.uniform1f(strengthUniform, strength)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const tick = (now: number) => {
      frame = 0
      if (introPlaying) {
        // A passing headlight: in from behind the rider, across the visor, then it settles.
        introStart ??= now
        const k = Math.min((now - introStart) / INTRO_MS, 1)
        const eased = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2
        light = {
          x: -330 + (REST.x + 330) * eased,
          y: 230 + (REST.y - 230) * eased - 60 * Math.sin(Math.PI * eased),
        }
        strength = Math.min(k * 4, 1)
        if (k === 1) introPlaying = false
      } else {
        light.x += (target.x - light.x) * 0.11
        light.y += (target.y - light.y) * 0.11
      }
      draw()
      const settled = Math.abs(target.x - light.x) + Math.abs(target.y - light.y) < 0.3
      if (introPlaying || !settled) schedule()
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const moveTo = (point: Point) => {
      target = { ...point }
      introPlaying = false
      strength = 1
      schedule()
    }

    const aim = (event: MouseEvent) => {
      const box = canvas.getBoundingClientRect()
      if (box.bottom <= 0) return
      moveTo({
        x: (1 - (event.clientX - box.left) / box.width) * DRAWING.width,
        y: ((event.clientY - box.top) / box.height) * DRAWING.height,
      })
    }

    if (!still && touch) {
      canvas.addEventListener('click', aim, { signal })
      window.addEventListener(
        'scroll',
        () => {
          if (canvas.getBoundingClientRect().bottom <= 0) return
          const last = SCROLL_PATH.length - 1
          const progress = Math.min(Math.max(window.scrollY / (window.innerHeight * 0.75), 0), 1)
          const leg = Math.min(Math.floor(progress * last), last - 1)
          const from = SCROLL_PATH[leg]
          const to = SCROLL_PATH[leg + 1]
          const along = progress * last - leg
          moveTo({ x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along })
        },
        { passive: true, signal },
      )
    } else if (!still) {
      window.addEventListener('pointermove', aim, { signal })
      document.documentElement.addEventListener('pointerleave', () => moveTo(REST), { signal })
    }

    const resize = new ResizeObserver(draw)
    resize.observe(canvas)

    const image = new Image()
    image.onload = () => {
      if (signal.aborted) return
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      ready = true
      if (still) {
        draw()
      } else {
        introPlaying = true
        schedule()
      }
    }
    image.src = RIDER_TEXTURE

    return () => {
      listeners.abort()
      resize.disconnect()
      cancelAnimationFrame(frame)
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      onAnimationEnd={markIntroSeen}
      role="img"
      aria-label="Ink drawing of a skeleton rider in a white motorcycle helmet"
      className={cn('block aspect-[400/560]', className)}
    />
  )
}
