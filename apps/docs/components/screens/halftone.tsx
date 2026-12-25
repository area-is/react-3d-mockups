'use client'

import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from 'react-3d-mockups'

/** A cut-out photograph, and where it lies in the frame. All in fractions of the frame's width and height. */
export interface HalftonePicture {
  src: string
  /** Centre of the photograph. */
  x: number
  y: number
  /** Width of the photograph. */
  width: number
  /** Printed left to right reversed. */
  mirrored?: boolean
  /** The ink, as `#rrggbb`. */
  ink: string
}

interface Dot {
  x: number
  y: number
  pitch: number
}

interface Print {
  /** Coverage of each dot's cell, 0-1, in the order of the dots. */
  tones: Float32Array
  ink: number[]
}

/** Texels the photograph is read at for each dot of the finest column. */
const OVERSAMPLE = 2
/** The least ink the subject gets, so its highlights still hold a silhouette. */
const HIGHLIGHT = 0.16
const MORPH_MS = 900

const rgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16))

/** Every dot of the frame: columns of one width, each on a square grid of its own. */
function layDots(width: number, height: number, screens: readonly number[]): Dot[] {
  const dots: Dot[] = []
  const column = width / screens.length
  screens.forEach((across, c) => {
    const pitch = column / across
    for (let row = 0; row * pitch < height; row++) {
      for (let i = 0; i < across; i++) dots.push({ x: c * column + (i + 0.5) * pitch, y: (row + 0.5) * pitch, pitch })
    }
  })
  return dots
}

/** How much ink each dot needs to print `picture`: darkness, stretched to the photograph's own range. */
function readTones(image: HTMLImageElement, picture: HalftonePicture, dots: Dot[], width: number, height: number) {
  const scale = OVERSAMPLE / Math.min(...dots.map((dot) => dot.pitch))
  const w = Math.ceil(width * scale)
  const h = Math.ceil(height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const context = canvas.getContext('2d', { willReadFrequently: true })
  const tones = new Float32Array(dots.length)
  if (!context) return tones
  const iw = picture.width * w
  const ih = (iw * image.naturalHeight) / image.naturalWidth
  context.imageSmoothingQuality = 'high'
  context.translate(picture.x * w, picture.y * h)
  context.scale(picture.mirrored ? -1 : 1, 1)
  context.drawImage(image, -iw / 2, -ih / 2, iw, ih)
  const { data } = context.getImageData(0, 0, w, h)

  const light = new Float32Array(w * h)
  const opaque: number[] = []
  for (let i = 0; i < light.length; i++) {
    const at = i * 4
    light[i] = (0.299 * data[at]! + 0.587 * data[at + 1]! + 0.114 * data[at + 2]!) / 255
    if (data[at + 3]! > 200) opaque.push(light[i]!)
  }
  opaque.sort((a, b) => a - b)
  const black = opaque[Math.floor(opaque.length * 0.04)] ?? 0
  const white = opaque[Math.floor(opaque.length * 0.97)] ?? 1

  dots.forEach((dot, d) => {
    const reach = (dot.pitch * scale) / 2
    let sum = 0
    let count = 0
    for (let y = Math.floor(dot.y * scale - reach); y < dot.y * scale + reach; y++) {
      for (let x = Math.floor(dot.x * scale - reach); x < dot.x * scale + reach; x++) {
        count++
        if (x < 0 || y < 0 || x >= w || y >= h) continue
        const i = y * w + x
        const dark = 1 - Math.min(Math.max((light[i]! - black) / (white - black || 1), 0), 1)
        sum += (data[i * 4 + 3]! / 255) * (HIGHLIGHT + (1 - HIGHLIGHT) * dark)
      }
    }
    tones[d] = sum / count
  })
  return tones
}

/**
 * A photograph printed as a halftone, in columns whose screens differ:
 * `screens` is how many dots cross each one, left to right.
 *
 * It is drawn from the photograph in the browser, so changing `picture` does
 * not swap one image for another: every dot swells or shrinks to the size the
 * new photograph needs there. Each photograph is fetched when it is first
 * shown.
 */
export function Halftone({ picture, screens }: { picture: HalftonePicture; screens: readonly number[] }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const shown = useRef<Print | null>(null)
  const still = usePrefersReducedMotion()

  useEffect(() => {
    const element = canvas.current
    const context = element?.getContext('2d')
    if (!element || !context) return
    let frame = 0
    let dropped = false
    const image = new Image()

    const print = (animate: boolean) => {
      // Layout sizes: the transform that puts the screen in the scene does not reach these.
      const width = element.clientWidth
      const height = element.clientHeight
      if (!width || !height) return
      const density = Math.max(1.5, window.devicePixelRatio)
      element.width = Math.round(width * density)
      element.height = Math.round(height * density)
      context.setTransform(density, 0, 0, density, 0, 0)

      const dots = layDots(width, height, screens)
      const to: Print = { tones: readTones(image, picture, dots, width, height), ink: rgb(picture.ink) }
      const last = shown.current
      const from: Print = last?.tones.length === dots.length ? last : { tones: new Float32Array(dots.length), ink: to.ink }
      const now: Print = { tones: new Float32Array(dots.length), ink: to.ink }
      shown.current = now

      const draw = (t: number) => {
        const mix = t * t * (3 - 2 * t)
        now.ink = to.ink.map((v, i) => from.ink[i]! + (v - from.ink[i]!) * mix)
        context.clearRect(0, 0, width, height)
        context.fillStyle = `rgb(${now.ink.map(Math.round).join(' ')})`
        context.beginPath()
        dots.forEach((dot, i) => {
          const tone = (now.tones[i] = from.tones[i]! + (to.tones[i]! - from.tones[i]!) * mix)
          if (tone < 0.012) return
          const radius = 0.6 * dot.pitch * Math.sqrt(tone)
          context.moveTo(dot.x + radius, dot.y)
          context.arc(dot.x, dot.y, radius, 0, 2 * Math.PI)
        })
        context.fill()
      }

      cancelAnimationFrame(frame)
      if (!animate) return draw(1)
      const start = performance.now()
      const step = (time: number) => {
        const t = Math.min(Math.max((time - start) / MORPH_MS, 0), 1)
        draw(t)
        if (t < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }

    const resized = new ResizeObserver(() => shown.current && print(false))
    image.src = picture.src
    image
      .decode()
      .then(() => {
        if (dropped) return
        print(!still)
        resized.observe(element)
      })
      // No photograph, no dots: the page around it still stands.
      .catch(() => {})
    return () => {
      dropped = true
      cancelAnimationFrame(frame)
      resized.disconnect()
    }
  }, [picture, screens, still])

  return <canvas ref={canvas} aria-hidden style={{ display: 'block', width: '100%', height: '100%' }} />
}
