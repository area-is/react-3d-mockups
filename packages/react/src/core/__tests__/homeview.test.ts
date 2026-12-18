import { describe, expect, it } from 'vitest'
import { mockupInfo } from '../metrics'
import { deviceLifecycle } from '../lifecycle'
import { HOMEVIEW_COLORWAYS } from '../colorways'
import {
  HOMEVIEW_BASE,
  HOMEVIEW_DISPLAY,
  HOMEVIEW_FRAMING,
  HOMEVIEW_HINGE,
  HOMEVIEW_MM_PER_UNIT,
  HOMEVIEW_STAGE_OFFSET,
  homeViewTilt,
} from '../devices/homeview/dimensions'

/**
 * Apple HomeView (October 2026), checked against what Apple published: the
 * sizes on its tech-specs page, the panel's pixels and density, and the
 * finishes each model comes in. What Apple does not publish - the hinge, the
 * base, the corners - is measured off the same page's drawings, and these
 * tests hold the model to the published envelope those measurements have to
 * fit inside.
 */

const mm = (units: number) => units * HOMEVIEW_MM_PER_UNIT
const rad = (deg: number) => (deg * Math.PI) / 180
const { body, display } = HOMEVIEW_DISPLAY
const slab = mm(body.height)
const thick = mm(body.depth)
const pivot = { height: mm(HOMEVIEW_HINGE.height), reach: mm(HOMEVIEW_HINGE.reach), up: mm(HOMEVIEW_HINGE.fromBottom) }
const baseRadius = mm(HOMEVIEW_BASE.radius)

/** The tabletop's height and depth at a tilt, from the slab's corners about the pivot. */
function envelope(tiltDeg: number) {
  const t = rad(tiltDeg)
  // The front-top corner is the highest point; the front-bottom one the
  // furthest forward; the base's back the furthest back.
  const height = pivot.height + (slab - pivot.up) * Math.cos(t) + thick * Math.sin(t)
  const front = pivot.reach + pivot.up * Math.sin(t) + thick * Math.cos(t)
  return { height, depth: front + baseRadius }
}

describe('HomeView', () => {
  it('has Apple’s published face and the wall model’s depth', () => {
    expect(mm(body.width)).toBeCloseTo(145.5, 1)
    expect(mm(body.height)).toBeCloseTo(145.5, 1)
    expect(thick).toBeCloseTo(9.8, 1)
  })

  it('renders the 1088 × 1088, 220 ppi panel square, on a 2x point grid', () => {
    expect(mm(display.width)).toBeCloseTo((1088 / 220) * 25.4, 1)
    expect(display.width).toBe(display.height)
    expect(mockupInfo('homeView').primary.px).toEqual({ width: 544, height: 544 })
    expect(mockupInfo('homeView', { variant: 'wall' }).primary.px).toEqual({ width: 544, height: 544 })
    // Apple's 7-inch class, 6.98" measured.
    expect(Math.hypot(mm(display.width), mm(display.height)) / 25.4).toBeCloseTo(6.99, 1)
  })

  it('frames the panel in a ~10 mm border, inside the glass, inside the slab', () => {
    expect(mm(body.width - display.width) / 2).toBeCloseTo(10, 0)
    expect(HOMEVIEW_DISPLAY.glass.width).toBeLessThan(body.width)
    expect(display.width).toBeLessThan(HOMEVIEW_DISPLAY.glass.width)
    // The camera sits in the top border, clear of the panel.
    const { camera } = HOMEVIEW_DISPLAY
    expect(camera.y - camera.radius).toBeGreaterThan(display.height / 2)
    expect(camera.y + camera.radius).toBeLessThan(body.height / 2)
  })

  it('stands 173.2 mm tall and 96.0 mm deep upright, Apple’s maximum and minimum', () => {
    const upright = envelope(0)
    expect(upright.height).toBeCloseTo(173.2, 1)
    expect(upright.depth).toBeCloseTo(96.0, 1)
  })

  it('tilts back to within a few mm of Apple’s 136.7 mm low, 130.2 mm deep pose', () => {
    const tilted = envelope(HOMEVIEW_HINGE.maxTilt)
    // Sharp corners here; the real slab's rounded edges take off another
    // millimetre or so.
    expect(Math.abs(tilted.height - 136.7)).toBeLessThan(2)
    expect(Math.abs(tilted.depth - 130.2)).toBeLessThan(3)
  })

  it('clamps the tilt to the hinge’s range', () => {
    expect(homeViewTilt(undefined)).toBe(HOMEVIEW_HINGE.defaultTilt)
    expect(homeViewTilt(-10)).toBe(0)
    expect(homeViewTilt(90)).toBe(HOMEVIEW_HINGE.maxTilt)
    expect(homeViewTilt(Number.NaN)).toBe(HOMEVIEW_HINGE.defaultTilt)
  })

  it('keeps the tilted slab clear of the dome', () => {
    const t = rad(HOMEVIEW_HINGE.maxTilt)
    const { wallHeight, domeHeight } = HOMEVIEW_BASE
    // Walk up the slab's back face from the pivot and check it stays ahead
    // of the dome's surface at every height.
    for (let s = 0; s <= slab - pivot.up; s += 1) {
      const z = pivot.reach - s * Math.sin(t)
      const y = pivot.height + s * Math.cos(t)
      const rise = (y - mm(wallHeight)) / mm(domeHeight)
      // Above the apex there is nothing to meet.
      if (rise >= 1) continue
      const dome = rise <= 0 ? baseRadius : baseRadius * Math.sqrt(1 - rise * rise)
      expect(z - dome).toBeGreaterThan(1)
    }
  })

  it('grounds the tabletop on its foot and the wall slab under its edge', () => {
    expect(HOMEVIEW_FRAMING.extent({ variant: 'tabletop' })).toBeCloseTo(
      HOMEVIEW_HINGE.height - HOMEVIEW_STAGE_OFFSET.tabletop.y,
      6
    )
    // Centred on its upright height: as far below the origin as the top is above.
    expect(mm(HOMEVIEW_FRAMING.extent({ variant: 'tabletop' }))).toBeCloseTo(173.2 / 2, 1)
    expect(HOMEVIEW_FRAMING.extent({ variant: 'wall' })).toBeCloseTo(body.height / 2, 6)
    expect(HOMEVIEW_FRAMING.extent({})).toBe(HOMEVIEW_FRAMING.extent({ variant: 'tabletop' }))
  })

  it('comes in four finishes on the table and two on the wall', () => {
    expect(HOMEVIEW_COLORWAYS.tabletop.map((c) => c.name)).toEqual(['Silver', 'Starlight', 'Rose Pink', 'Space Gray'])
    expect(HOMEVIEW_COLORWAYS.wall.map((c) => c.name)).toEqual(['Silver', 'Space Gray'])
  })

  it('is two lines, so neither model supersedes the other', () => {
    expect(deviceLifecycle('homeView', 'tabletop').status).toBe('current')
    expect(deviceLifecycle('homeView', 'wall').status).toBe('current')
  })
})
