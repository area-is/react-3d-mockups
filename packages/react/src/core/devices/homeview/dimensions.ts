/**
 * Apple HomeView (announced 13 October 2026, on sale 13 November): a 7"
 * square Liquid Retina touchscreen, 1088x1088 at 220 ppi, in a 145.5 mm
 * square aluminium slab. It comes two ways:
 *
 * - **tabletop** - the slab on a polished stainless-steel hinge arm over a
 *   domed aluminium speaker base. 145.5 mm wide, 136.7-173.2 mm tall and
 *   96.0-130.2 mm deep as the display tilts, 952 g.
 * - **wall** - the same slab alone, 145.5 x 145.5 x 9.8 mm, 286 g, for a wall
 *   mount sold separately.
 *
 * Apple publishes the outside sizes and the panel. Everything else is measured
 * off its tech-specs drawings, which share one scale, 3.106 px/mm: the face is
 * 452 px across for the published 145.5 mm. That scale also gives the slab's
 * length in the side view (145.8 mm) and the base's diameter in both the
 * front and side views (83.5 mm), which is what makes it trustworthy:
 *
 * - The front view is the display upright: the face projects square, and the
 *   whole stands 172.9 mm, Apple's 173.2 maximum. The face's bottom edge is
 *   27.7 mm above the desk.
 * - The side view is tilted 24.5° back. The hinge arm's centre stands 71.6 mm
 *   up in it, and the display pivots where the arm meets its back: that point
 *   is 86 mm ahead of the base's back in both views, which a pivot anywhere
 *   else would not be.
 *
 * Normalized to 50 mm per world unit, so the face is 2.91 units square.
 * The scene's origin is the hinge's pivot. `HOMEVIEW_STAGE_OFFSET` moves the
 * whole thing so the stage centres it.
 *
 * Pure, renderer-agnostic data.
 */

import type { MockupFraming, MockupMetrics } from '../../regions'

/** Millimetres per world unit - the HomeView scale. */
export const HOMEVIEW_MM_PER_UNIT = 50

/** Millimetres to world units, so the spec reads in the drawing's numbers. */
const mm = (value: number) => value / HOMEVIEW_MM_PER_UNIT

/**
 * The display slab both models share, in its own frame: centred on the
 * origin, the face toward +z.
 */
export const HOMEVIEW_DISPLAY = {
  /**
   * The aluminium slab: 145.5 mm square, 9.8 mm thick (the wall model's
   * published depth, and 9.7 mm across the tabletop's tilted slab in the
   * side view).
   *
   * The drawing's face corner measures 27.5 mm at the 45° point.
   * `roundedRectShape`'s quadratic corner reaches 0.854 of its radius there,
   * offset by the bevel, so the radius is 31.9 mm. The bevel is the 1.9 mm rim
   * of aluminium the front view shows round the glass.
   */
  body: { width: mm(145.5), height: mm(145.5), depth: mm(9.8), radius: mm(31.9), bevel: mm(1.9) },
  /**
   * The cover glass: it covers the flat face inside the bevel, concentric
   * with the slab. It paints the black border round the panel. The drawing's
   * glass corner is 25.3 mm at 45°, against 25.6 here.
   */
  glass: { width: mm(141.7), height: mm(141.7), radius: mm(30.0) },
  /**
   * The panel: 1088 px at 220 ppi is 125.6 mm square, centred. The drawing
   * measures 125.0 mm with a 10.3 mm border on every side. Its corners are
   * 17.6 mm at 45°, so 17.6 mm circular: the screen is clipped with CSS
   * `border-radius`, which is circular.
   */
  display: { width: mm(125.6), height: mm(125.6), radius: mm(17.6) },
  /**
   * Default CSS px width of the screen. Apple has published no point grid
   * for HomeView; 544 is the 1088 px panel at 2x, the scale of every other
   * Retina display Apple makes at 220 ppi or more.
   */
  resolution: 544,
  /** The 12 MP Center Stage camera: 3.2 mm across, centred, 4.8 mm below the top edge. */
  camera: { y: mm(145.5 / 2 - 4.8), radius: mm(1.6) },
  /** The front microphone: a pinhole 6.9 mm left of the camera, on its line. */
  frontMic: { x: mm(-6.9), radius: mm(0.35) },
  /**
   * The left and right microphones: a pinhole centred on each side edge,
   * halfway up (72.7 mm from the top in the wall model's side view).
   */
  sideMic: { radius: mm(0.35) },
  /**
   * The display's speaker ports: a three-column hex grid of holes on each
   * bottom corner's curved edge. Seen from the side, the grid fills the last
   * 7 mm of the slab's height, which on a 31.9 mm corner is the arc from
   * `from` to `to` degrees round from the side (0) to the bottom edge (90).
   * The columns are 1.85 mm apart across the 9.8 mm edge.
   */
  speaker: { from: 51, to: 85, columns: [mm(-1.85), 0, mm(1.85)], pitch: mm(1.3), radius: mm(0.4) },
} as const

/**
 * The tabletop model's speaker base: a 83.5 mm aluminium cylinder rising
 * 50 mm into a dome. The dome is a half-ellipsoid with a 41.3 mm rise, so the
 * apex is at 91.3 mm. Measured off the side view, where the profile fits a
 * 41.75 x 41.3 mm ellipse to within 0.6 mm all the way up.
 *
 * Origin: the base's axis at the desk.
 */
export const HOMEVIEW_BASE = {
  radius: mm(41.75),
  /** Height of the cylinder wall, where the dome springs. */
  wallHeight: mm(50),
  /** The dome's rise above `wallHeight`. */
  domeHeight: mm(41.3),
  /**
   * Rounding of the wall's bottom edge, down onto the foot: the side view's
   * outline is 79.2 mm across 0.6 mm above the foot and full width 2.9 mm up.
   */
  edge: mm(3),
  /** The dark ring it stands on: 75 mm across, 1.8 mm tall. */
  foot: { radius: mm(37.5), height: mm(1.8) },
  /**
   * The speaker grille: a perforated band all round the wall, from 5 mm to
   * 26.5 mm up (the down-firing woofer and passive radiators are behind it).
   * Holes on a hex pitch of 1.6 mm, 1.1 mm across.
   */
  mesh: { bottom: mm(5), top: mm(26.5), pitch: mm(1.6), hole: mm(0.55) },
  /**
   * The USB-C port on the back, where Apple's photography has the cable
   * leave: a stadium 8.4 x 2.6 mm, centred 12 mm up.
   */
  usbC: { y: mm(12), width: mm(8.4), height: mm(2.6) },
} as const

/**
 * The stainless-steel hinge: a 17.7 mm arm running forward out of the dome
 * to the display's back, where the display pivots.
 */
export const HOMEVIEW_HINGE = {
  radius: mm(17.7 / 2),
  /** The pivot's height above the desk. */
  height: mm(71.6),
  /**
   * The pivot's distance ahead of the base's axis: 86.2 mm from the base's
   * back, the published 96.0 mm minimum depth less the slab. That leaves
   * 2.7 mm between the base and the upright display.
   */
  reach: mm(44.45),
  /**
   * Where the pivot is on the slab: on its back face, centred, 43.9 mm above
   * its bottom edge. The upright display then stands 71.6 + 101.6 = 173.2 mm,
   * as published.
   */
  fromBottom: mm(43.9),
  /**
   * Tilt range in degrees back from upright. Apple publishes none. At 55° the
   * slab's back comes within 3 mm of the dome, and the whole stands 137 mm
   * tall against Apple's 136.7 minimum.
   */
  maxTilt: 55,
  /**
   * The default tilt: a natural desk pose, between Apple's upright front view
   * and the 24.5° its side view draws.
   */
  defaultTilt: 20,
} as const

/** The tilt a `tilt` prop resolves to: degrees back from upright, clamped to the hinge's range. */
export function homeViewTilt(tilt: number | undefined): number {
  if (tilt === undefined || !Number.isFinite(tilt)) return HOMEVIEW_HINGE.defaultTilt
  return Math.max(0, Math.min(HOMEVIEW_HINGE.maxTilt, tilt))
}

export interface HomeViewSpec {
  /** The model's name as Apple sells it. */
  name: string
  /** Whether it stands on the speaker base and hinge, or is the slab alone. */
  base: boolean
}

export const HOMEVIEW_VARIANTS = {
  tabletop: { name: 'HomeView', base: true },
  wall: { name: 'HomeView (Wall Mounted)', base: false },
} as const satisfies Record<string, HomeViewSpec>

export type HomeViewVariant = keyof typeof HOMEVIEW_VARIANTS

/** The variant `<HomeView>` renders without one. */
export const HOMEVIEW_DEFAULT_VARIANT: HomeViewVariant = 'tabletop'

/**
 * Where the pivot sits on the stage, in world units, so the stage centres the
 * device. The tabletop is centred on its upright height, 173.2 mm, so it does
 * not move as it tilts, and its depth from the base's back to the upright
 * face. The wall slab is centred as it is.
 */
export const HOMEVIEW_STAGE_OFFSET: Record<HomeViewVariant, { y: number; z: number }> = {
  tabletop: {
    y: HOMEVIEW_HINGE.height - mm(173.2) / 2,
    // From the base's back, reach + radius behind the pivot, to the upright
    // face, the slab's depth in front of it.
    z: (HOMEVIEW_HINGE.reach + HOMEVIEW_BASE.radius - HOMEVIEW_DISPLAY.body.depth) / 2,
  },
  wall: { y: 0, z: 0 },
}

/** Live geometry of the display. One square panel, one pose, on both models. */
export const HOMEVIEW_METRICS = {
  mmPerUnit: HOMEVIEW_MM_PER_UNIT,
  regions: () => ({
    screen: {
      width: HOMEVIEW_DISPLAY.display.width,
      height: HOMEVIEW_DISPLAY.display.height,
      radius: HOMEVIEW_DISPLAY.display.radius,
      resolution: HOMEVIEW_DISPLAY.resolution,
    },
  }),
} as const satisfies MockupMetrics<{ variant?: HomeViewVariant }>

/**
 * The tabletop stands on the desk: its ground line is the base's foot. The
 * wall slab is shown on its own and grounds under its bottom edge.
 */
export const HOMEVIEW_FRAMING = {
  camera: { position: [0, 0.35, 7.4], fov: 40 },
  floatIntensity: 0.5,
  extent: ({ variant }) => {
    if (HOMEVIEW_VARIANTS[variant ?? HOMEVIEW_DEFAULT_VARIANT].base) {
      return HOMEVIEW_HINGE.height - HOMEVIEW_STAGE_OFFSET.tabletop.y
    }
    return HOMEVIEW_DISPLAY.body.height / 2
  },
} as const satisfies MockupFraming<{ variant?: HomeViewVariant }>
