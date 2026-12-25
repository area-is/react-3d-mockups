/**
 * The procedural light studio shared by every binding: two direct lights plus
 * a tiny rig of area lights rendered once into an environment map. No HDR
 * downloads - works offline.
 */

import { DataTexture, DataUtils, HalfFloatType, LinearFilter, RGBAFormat } from 'three'

export const STAGE_AMBIENT_LIGHT = { intensity: 0.4 } as const

export const STAGE_KEY_LIGHT = {
  position: [6, 8, 6] as [number, number, number],
  intensity: 0.6,
} as const

/** Resolution of the environment map the studio rig is rendered into. */
export const STUDIO_ENV_RESOLUTION = 512

export interface StudioLightformer {
  form: 'rect' | 'circle'
  intensity: number
  position: [number, number, number]
  scale: [number, number, number]
  /** Rotation around the X axis (drei `rotation-x`). */
  rotationX?: number
  /** Rotation around the Y axis. */
  rotationY?: number
  /**
   * Width in world units of the soft edge, centred on the edge `scale` gives,
   * so a former keeps its size and its light when this changes. A real softbox
   * fades towards its rim; cut off hard, one reflects in a sheet of glass as a
   * pasted-on rectangle. It is the side strips a turned screen shows.
   */
  feather?: number
}

/** A tiny procedural light studio, rendered once into an env map. */
export const STUDIO_LIGHTFORMERS: readonly StudioLightformer[] = [
  { form: 'rect', intensity: 5, position: [0, 6, -9], scale: [12, 12, 1], feather: 4 },
  { form: 'rect', intensity: 2.4, rotationY: Math.PI / 2, position: [-6, 1, 0], scale: [16, 1.4, 1], feather: 1.2 },
  { form: 'rect', intensity: 2.4, rotationY: -Math.PI / 2, position: [6, 1, 0], scale: [16, 1.4, 1], feather: 1.2 },
  { form: 'rect', intensity: 1.4, position: [0, 3, 9], scale: [12, 2, 1], feather: 1.6 },
  { form: 'circle', intensity: 1.8, rotationX: Math.PI / 2, position: [0, 9, 0], scale: [6, 6, 1], feather: 3 },
]

/** Texels across a softbox map. The falloff is smooth, so this need not be fine. */
const SOFTBOX_TEXELS = 128

/** A former as it is drawn: grown by its soft edge, with the map that fades it. */
export interface DrawnLightformer {
  scale: [number, number, number]
  map?: DataTexture
}

/** The scale and brightness map to draw a former with, for its `feather`. */
export function drawLightformer({ form, scale, feather = 0 }: StudioLightformer): DrawnLightformer {
  if (feather <= 0) return { scale }
  const [w, h] = [scale[0] + feather, scale[1] + feather]
  const n = SOFTBOX_TEXELS
  // Half floats: eight bits of a former this bright would band in a black panel.
  const data = new Uint16Array(n * n * 4)
  const one = DataUtils.toHalfFloat(1)
  const ramp = (inside: number) => {
    const t = Math.min(Math.max(inside / feather, 0), 1)
    return t * t * (3 - 2 * t)
  }
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      // From the middle, in world units.
      const dx = Math.abs((x + 0.5) / n - 0.5) * w
      const dy = Math.abs((y + 0.5) / n - 0.5) * h
      const level = form === 'circle' ? ramp(w / 2 - Math.hypot(dx, dy)) : ramp(w / 2 - dx) * ramp(h / 2 - dy)
      const value = DataUtils.toHalfFloat(level)
      data.set([value, value, value, one], (y * n + x) * 4)
    }
  }
  const map = new DataTexture(data, n, n, RGBAFormat, HalfFloatType)
  map.minFilter = map.magFilter = LinearFilter
  map.needsUpdate = true
  return { scale: [w, h, scale[2]], map }
}
