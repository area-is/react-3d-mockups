import { describe, expect, it } from 'vitest'
import { mockupInfo } from '../metrics'
import { deviceLifecycle } from '../lifecycle'
import { HOMEVIEW_COLORWAYS } from '../colorways'
import {
  HOMEVIEW_BASE,
  HOMEVIEW_DISPLAY,
  HOMEVIEW_FRAMING,
  HOMEVIEW_GRILLE,
  HOMEVIEW_HINGE,
  HOMEVIEW_MM_PER_UNIT,
  HOMEVIEW_STAGE_OFFSET,
  HOMEVIEW_WALL,
  homeViewTilt,
} from '../devices/homeview/dimensions'

/**
 * Apple HomeView (October 2026), checked against what Apple published: the
 * sizes on its tech-specs page at both ends of the tilt, the panel's pixels
 * and density, the hardware it lists and the finishes each model comes in.
 * What Apple does not publish - the hinge, the base, the grilles - is measured
 * off its drawings and its AR model, and these tests hold the model to the
 * published envelope those measurements have to fit inside.
 */

const mm = (units: number) => units * HOMEVIEW_MM_PER_UNIT
const rad = (deg: number) => (deg * Math.PI) / 180
const { body, display } = HOMEVIEW_DISPLAY
const slab = mm(body.height)
const thick = mm(body.depth)
const edge = mm(body.bevel)
const hinge = {
  height: mm(HOMEVIEW_HINGE.height),
  reach: mm(HOMEVIEW_HINGE.reach),
  up: mm(HOMEVIEW_HINGE.fromBottom),
  standoff: mm(HOMEVIEW_HINGE.standoff),
  sink: mm(HOMEVIEW_HINGE.sink),
  radius: mm(HOMEVIEW_HINGE.radius),
}
const base = {
  radius: mm(HOMEVIEW_BASE.radius),
  wall: mm(HOMEVIEW_BASE.wallHeight),
  dome: mm(HOMEVIEW_BASE.domeHeight),
}

/**
 * A point of the display, given up its slab from the pivot and out from the
 * pivot toward its face, to where the tilt puts it: height above the desk and
 * distance ahead of the base's axis.
 */
function turned(tiltDeg: number, up: number, out: number) {
  const t = rad(tiltDeg)
  return {
    y: hinge.height + up * Math.cos(t) + out * Math.sin(t),
    z: hinge.reach - up * Math.sin(t) + out * Math.cos(t),
  }
}

/**
 * The tabletop's height and depth at a tilt. The slab's edges are rounded, so
 * its outline is the four edge roundings' centres grown by their radius, not
 * its sharp corners.
 */
function envelope(tiltDeg: number) {
  const centres = [hinge.up * -1 + edge, slab - hinge.up - edge].flatMap((up) =>
    [hinge.standoff + edge, hinge.standoff + thick - edge].map((out) => turned(tiltDeg, up, out))
  )
  const height = Math.max(...centres.map((c) => c.y)) + edge
  const front = Math.max(...centres.map((c) => c.z)) + edge
  const slabBack = Math.min(...centres.map((c) => c.z)) - edge
  return { height, depth: front - Math.min(-base.radius, slabBack), slabBack }
}

/** How far a point is outside the base's wall and dome, near enough: negative inside. */
function outsideBase(y: number, z: number, x = 0) {
  const r = Math.hypot(x, z)
  if (y <= base.wall) return r - base.radius
  return (Math.hypot(r / base.radius, (y - base.wall) / base.dome) - 1) * Math.min(base.radius, base.dome)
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
    expect(mockupInfo('homeView').primary.px).toEqual({
      width: 544,
      height: 544,
    })
    expect(mockupInfo('homeView', { variant: 'wall' }).primary.px).toEqual({
      width: 544,
      height: 544,
    })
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

  it('tilts back to Apple’s 136.7 mm low, 130.2 mm deep pose', () => {
    const tilted = envelope(HOMEVIEW_HINGE.maxTilt)
    expect(Math.abs(tilted.height - 136.7)).toBeLessThan(0.3)
    expect(Math.abs(tilted.depth - 130.2)).toBeLessThan(0.3)
    // By then the display's top edge is the rearmost thing, past the base's back.
    expect(tilted.slabBack).toBeLessThan(-base.radius - 5)
    // No other stop fits the published pair as well.
    const miss = (tilt: number) => Math.hypot(envelope(tilt).height - 136.7, envelope(tilt).depth - 130.2)
    for (const other of [57, 58, 59, 61, 62, 63]) expect(miss(other)).toBeGreaterThan(miss(HOMEVIEW_HINGE.maxTilt))
  })

  it('clamps the tilt to the hinge’s range', () => {
    expect(HOMEVIEW_HINGE.maxTilt).toBe(60)
    expect(homeViewTilt(undefined)).toBe(HOMEVIEW_HINGE.defaultTilt)
    expect(homeViewTilt(-10)).toBe(0)
    expect(homeViewTilt(90)).toBe(HOMEVIEW_HINGE.maxTilt)
    expect(homeViewTilt(Number.NaN)).toBe(HOMEVIEW_HINGE.defaultTilt)
  })

  it('keeps the slab clear of the base at every tilt', () => {
    for (let tilt = 0; tilt <= HOMEVIEW_HINGE.maxTilt; tilt++) {
      // Walk the slab's back face from its bottom edge to its top.
      for (let up = -hinge.up; up <= slab - hinge.up; up += 1) {
        const { y, z } = turned(tilt, up, hinge.standoff)
        expect(outsideBase(y, z)).toBeGreaterThan(1.5)
      }
    }
  })

  it('turns on a steel sleeve that runs from the slab’s back into the dome', () => {
    // The pivot is on the sleeve's axis, where it enters the dome.
    expect(Math.abs(outsideBase(hinge.height, hinge.reach))).toBeLessThan(1)
    // The sleeve meets the slab inside its outline.
    expect(hinge.up - hinge.radius).toBeGreaterThan(mm(body.radius))
    for (let tilt = 0; tilt <= HOMEVIEW_HINGE.maxTilt; tilt++) {
      // Its far end stays buried, all the way round its rim.
      for (let a = 0; a < 360; a += 15) {
        const { y, z } = turned(tilt, hinge.radius * Math.cos(rad(a)), -hinge.sink)
        expect(outsideBase(y, z, hinge.radius * Math.sin(rad(a)))).toBeLessThan(-1)
      }
    }
  })

  it('perforates the base in thirteen whole rows, with the USB-C port in the middle one', () => {
    const { mesh, usbC } = HOMEVIEW_BASE
    const { row, count, pitch } = HOMEVIEW_GRILLE
    expect(mesh.rows).toBe(13)
    expect(row * mesh.rows).toBeCloseTo(mesh.top - mesh.bottom, 9)
    // A whole, even number of holes round the wall, about 2.1 mm apart.
    expect(Number.isInteger(count)).toBe(true)
    expect(count % 2).toBe(0)
    expect(mm(pitch)).toBeGreaterThan(2.0)
    expect(mm(pitch)).toBeLessThan(2.2)
    // Holes that do not run into their neighbours, along a row or across rows.
    expect(mesh.hole * 2).toBeLessThan(pitch)
    expect(mesh.hole).toBeLessThan(row / 2)
    // The port sits on the middle row and fits between the rows either side.
    expect(mesh.rows % 2).toBe(1)
    expect(usbC.y).toBeCloseTo((mesh.top + mesh.bottom) / 2, 6)
    expect(usbC.height / 2).toBeLessThan(row * 1.5 - mesh.hole)
  })

  it('runs the display’s speaker grille along the bottom edge and up its corners', () => {
    const { speaker } = HOMEVIEW_DISPLAY
    // Three rows, symmetric about the middle of the edge, on its flat.
    expect(speaker.rows).toHaveLength(3)
    expect(speaker.rows[0]).toBeCloseTo(-speaker.rows[2], 9)
    expect(speaker.rows[1]).toBe(0)
    expect(speaker.rows[2] + speaker.radius).toBeLessThan(body.depth / 2 - body.bevel)
    // A hex grid: rows 0.866 of the pitch apart, holes clear of each other.
    expect(speaker.rows[2] / speaker.pitch).toBeCloseTo(Math.sqrt(3) / 2, 2)
    expect(speaker.radius * 2).toBeLessThan(speaker.pitch)
    // It stops part of the way up the corner, short of the side's microphone.
    expect(mm(speaker.rise)).toBeGreaterThan(5)
    expect(speaker.rise).toBeLessThan(body.radius)
  })

  it('has Apple’s fourth microphone on the back and the wall model’s connectors', () => {
    const { rearMic } = HOMEVIEW_DISPLAY
    // Below the top edge, well above where the hinge's sleeve meets the back.
    expect(mm(rearMic.fromTop)).toBeCloseTo(15, 1)
    expect(slab - mm(rearMic.fromTop)).toBeGreaterThan(hinge.up + hinge.radius)
    // Two receptacles, one above the other about the slab's middle.
    const { usbC } = HOMEVIEW_WALL
    expect(usbC.ys).toHaveLength(2)
    expect(usbC.ys[0] - usbC.ys[1]).toBeGreaterThan(usbC.height * 2)
    expect(Math.abs(mm(usbC.ys[0] + usbC.ys[1]) / 2)).toBeLessThan(1)
    expect(usbC.width).toBeLessThan(body.width)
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
    // And on its upright depth: the face as far ahead as the base's back is behind.
    const pivot = mm(HOMEVIEW_STAGE_OFFSET.tabletop.z)
    expect(pivot + hinge.standoff + thick).toBeCloseTo(-(pivot - hinge.reach - base.radius), 6)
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
