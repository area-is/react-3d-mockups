/**
 * Apple HomeView (announced 13 October 2026, on sale 13 November): a 7"
 * square Liquid Retina touchscreen, 1088x1088 at 220 ppi, in a 145.5 mm
 * square aluminium slab. It comes two ways:
 *
 * - **tabletop** - the slab on a polished stainless-steel hinge over a domed
 *   aluminium speaker base. 145.5 mm wide, 136.7-173.2 mm tall and
 *   96.0-130.2 mm deep as the display tilts, 952 g.
 * - **wall** - the same slab alone, 145.5 x 145.5 x 9.8 mm, 286 g, for a wall
 *   mount sold separately.
 *
 * Apple publishes the outside sizes and the panel. Everything else is measured
 * off two things of Apple's own:
 *
 * - **Its tech-specs drawings**, which share one scale, 3.106 px/mm: the face
 *   is 452 px across for the published 145.5 mm. They give the face - the
 *   glass, the panel, the camera and microphones - and what is on the wall
 *   model's back.
 * - **Its AR model**, the one behind "View in your space" on the product
 *   page: real geometry in millimetres, posed 19.9° back. It gives what a flat
 *   drawing cannot: the hinge and where the display turns on it, the dome, and
 *   both grilles. Turning its display about its own pivot gives 173.2 x 95.9 mm
 *   upright and 136.8 x 130.1 mm at 60°, Apple's published extremes at both
 *   ends, which is what makes it trustworthy.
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
   * published depth).
   *
   * The drawing's face corner measures 27.5 mm at the 45° point.
   * `roundedRectShape`'s quadratic corner reaches 0.854 of its radius there,
   * offset by the bevel, so the radius is 32.0 mm.
   *
   * The bevel is the rounding of the slab's edges, front and back: 1.3 mm in
   * the AR model. It is what the tilted display's published size depends on.
   * With square edges the slab would stand 0.5 mm taller and 1 mm deeper at
   * full tilt than Apple says it does.
   */
  body: {
    width: mm(145.5),
    height: mm(145.5),
    depth: mm(9.8),
    radius: mm(32.0),
    bevel: mm(1.3),
  },
  /**
   * The cover glass: concentric with the slab, inside a 1.9 mm rim of
   * aluminium - the edge's rounding and a sliver of flat beside it. It paints
   * the black border round the panel. The drawing's glass corner is 25.3 mm
   * at 45°, against 25.6 here.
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
   * The rear microphone, the fourth of Apple's "four-microphone design": a
   * pinhole on the back, 15 mm below the top edge in the side view. The
   * drawing does not show the back straight on, so it is centred, like the
   * camera it sits behind.
   */
  rearMic: { fromTop: mm(15), radius: mm(0.35) },
  /**
   * The display's speaker grille: three rows of holes on a 2 mm hex pitch,
   * along the whole bottom edge and on up both bottom corners until the slab
   * is `rise` above its bottom. The AR model's perforated strip is 5.9 mm
   * wide down the middle of the 9.8 mm edge, with holes about 1.3 mm across,
   * and the side view shows it stop 8.3 mm up.
   *
   * `rows` are the rows' offsets across the edge: a hex grid's rows are
   * 0.866 of its pitch apart.
   */
  speaker: {
    rows: [mm(-1.73), 0, mm(1.73)],
    pitch: mm(2),
    radius: mm(0.65),
    rise: mm(8.3),
  },
} as const

/**
 * The back of the wall model. Apple lists "USB-C connectors" there, and its
 * side view brackets two heights for them: 65.8 mm and 78.7 mm below the top
 * edge. Nothing Apple publishes shows the back straight on, so the two are
 * drawn centred, one above the other, as the receptacle the base has.
 */
export const HOMEVIEW_WALL = {
  usbC: {
    ys: [mm(145.5 / 2 - 65.8), mm(145.5 / 2 - 78.7)],
    width: mm(8.25),
    height: mm(2.4),
  },
} as const

/**
 * The tabletop model's speaker base: an 84 mm aluminium cylinder rising 48 mm
 * into a dome. The dome is a half-ellipsoid with a 43.7 mm rise, so the apex
 * is at 91.7 mm. That ellipse fits the AR model's profile to within 0.5 mm
 * all the way up, and 84 mm is what leaves the published 96.0 mm depth with
 * the display upright.
 *
 * Origin: the base's axis at the desk.
 */
export const HOMEVIEW_BASE = {
  radius: mm(42),
  /** Height of the cylinder wall, where the dome springs. */
  wallHeight: mm(48),
  /** The dome's rise above `wallHeight`. */
  domeHeight: mm(43.7),
  /** Rounding of the wall's bottom edge, down onto the foot. */
  edge: mm(3),
  /** The dark ring it stands on: 75 mm across, 1.8 mm tall. */
  foot: { radius: mm(37.5), height: mm(1.8) },
  /**
   * The speaker grille: a perforated band all round the wall, from 3.6 mm to
   * 27.2 mm up (the down-firing woofer and passive radiators are behind it).
   * Thirteen rows of holes on a hex grid, counted in Apple's photos, which
   * makes the pitch 2.1 mm; the holes are 1.3 mm across.
   *
   * The band is given in rows rather than by its pitch so that it always
   * holds whole holes.
   */
  mesh: { bottom: mm(3.6), top: mm(27.2), rows: 13, hole: mm(0.65) },
  /**
   * The USB-C port on the back, where the cable leaves: a receptacle
   * 8.25 x 2.4 mm, flush with the wall, at the middle of the grille's band.
   * It takes the place of a hole in the middle row.
   */
  usbC: { y: mm(15.4), width: mm(8.25), height: mm(2.4) },
} as const

/**
 * The base grille's hex grid, laid out so the band holds whole holes: `rows`
 * rows up it, and an even number of holes round the wall. Even, because that
 * puts one hole of the middle row dead centre at the back, and that is the
 * hole the USB-C port takes the place of.
 */
export const HOMEVIEW_GRILLE = (() => {
  const { mesh, radius } = HOMEVIEW_BASE
  const row = (mesh.top - mesh.bottom) / mesh.rows
  const circumference = 2 * Math.PI * radius
  // A hex grid's rows are 0.866 of its pitch apart.
  const count = 2 * Math.round(circumference / (row / (Math.sqrt(3) / 2)) / 2)
  return {
    /** Height of one row. */
    row,
    /** Holes round the wall, in each row. */
    count,
    /** Distance between neighbouring holes in a row. */
    pitch: circumference / count,
  }
})()

/**
 * The stainless-steel hinge: one polished 19.8 mm sleeve, fixed square to the
 * display's back and running into the dome. The display turns about a point
 * on the sleeve's axis, just where it enters the dome, so the sleeve leans
 * back with the display.
 */
export const HOMEVIEW_HINGE = {
  radius: mm(19.8 / 2),
  /** The pivot's height above the desk. */
  height: mm(70.5),
  /** The pivot's distance behind the slab's back face, along the sleeve. */
  standoff: mm(7.9),
  /**
   * How far the sleeve runs on past the pivot, inside the dome. Apple's goes
   * 8.6 mm and then tapers, all of it hidden. This one stays a plain cylinder,
   * so it runs deeper: its end has to stay buried at every tilt.
   */
  sink: mm(12),
  /**
   * The pivot's distance ahead of the base's axis: the published 96.0 mm
   * minimum depth, less the base's radius, the slab and the standoff. That
   * leaves 2.2 mm between the base and the upright display.
   */
  reach: mm(36.3),
  /**
   * Where the sleeve meets the slab: centred, 42.8 mm above its bottom edge.
   * The upright display then stands 70.5 + 102.7 = 173.2 mm, as published.
   */
  fromBottom: mm(42.8),
  /**
   * Tilt range in degrees back from upright. Apple publishes no angle, but it
   * does publish the size at the far end, and 60° is the tilt that gives it:
   * 136.7 mm tall and 130.0 mm deep here, against 136.7 and 130.2. By then
   * the display's top edge has swung 6 mm past the back of the base.
   */
  maxTilt: 60,
  /** The default tilt: a natural desk pose, and the one Apple's AR model is in. */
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
 * device. The tabletop is centred on its upright height, 173.2 mm, and on its
 * upright depth, from the base's back to the face, so it does not move as it
 * tilts. The wall slab is centred as it is.
 */
export const HOMEVIEW_STAGE_OFFSET: Record<HomeViewVariant, { y: number; z: number }> = {
  tabletop: {
    y: HOMEVIEW_HINGE.height - mm(173.2) / 2,
    // The base's back is reach + radius behind the pivot; the upright face is
    // the standoff and the slab's depth in front of it.
    z: (HOMEVIEW_HINGE.reach + HOMEVIEW_BASE.radius - HOMEVIEW_HINGE.standoff - HOMEVIEW_DISPLAY.body.depth) / 2,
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
