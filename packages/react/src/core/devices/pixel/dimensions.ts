/**
 * Google Pixel phone dimensions - the Pixel 11 line (announced August 2026):
 * Pixel 11, Pixel 11 Pro and Pixel 11 Pro XL.
 *
 * Body sizes are Google's published ones: 152.8 x 72.0 x 8.6 mm,
 * 152.7 x 71.9 x 8.4 mm and 162.7 x 76.5 x 8.5 mm. The panels are their
 * published pixels at their published density (1080 x 2424 at 422 ppi,
 * 1280 x 2856 at 495, 1344 x 2992 at 486), centred: the bezel is the same
 * width on all four sides, as in Google's renders.
 *
 * Everything else is measured off the front, back and side renders in the
 * Google Store, whose silhouettes scale to the published heights (0.153 mm/px
 * for the 11, 0.162 for the Pros). The check on that scale is the panel, which
 * it was not fitted to: the 11's measures 65.05 x 145.94 mm there against
 * 65.00 x 145.90 from its density.
 *
 * The three share the Galaxy line's world scale, so a Pixel stands beside a
 * Galaxy or a Fold at its true relative size.
 *
 * Pure, renderer-agnostic data.
 */

import type { Orientation } from '../../orientation'
import type { MockupFraming, MockupMetrics } from '../../regions'

/** Millimetres per world unit - the scale the Galaxy phones use. */
export const PIXEL_MM_PER_UNIT = 36.66

/** Millimetres to world units, so the specs read in the renders' numbers. */
const mm = (value: number) => value / PIXEL_MM_PER_UNIT

/** One camera behind the bar's glass, in front-view coordinates. */
export interface PixelLens {
  x: number
  y: number
  /** The lens barrel's radius: the faint ring visible through the black glass. */
  r: number
  /** The front element, as a fraction of the barrel. */
  pupil: number
  /**
   * A folded telephoto's rectangular window in place of the round barrel (the
   * Pixel 11's 5x): its outer size and the opening inside it.
   */
  window?: { width: number; height: number; openWidth: number; openHeight: number }
}

export interface PixelPhoneSpec {
  /**
   * The metal's finish, frame and camera bar alike, and with it the G: the 11
   * is satin with a G a shade darker than its back, the Pros are polished with
   * a G in the frame's own metal.
   */
  trim: 'satin' | 'polished'
  /** Aluminium frame and chassis. `radius` is the corner radius, `bevel` the edge rounding. */
  body: { width: number; height: number; depth: number; radius: number; bevel: number }
  /** Front cover glass, black round the display. */
  glass: { width: number; height: number; radius: number }
  /** Active display area. Content you pass as children is mapped onto this rect. */
  display: { width: number; height: number; radius: number }
  /** Front camera punch hole: radius, and distance from the display's top edge to its centre. */
  punchHole: { radius: number; offsetY: number }
  /** Default CSS px width of the portrait virtual display (the device's logical dp width). */
  resolution: number
  /** Side keys on the right edge (front view), top to bottom: power, then volume. */
  buttons: { y: number; length: number }[]
  /** Shared side-key profile: protrusion beyond the rail and z thickness of the pill. */
  buttonProfile: { protrusion: number; thickness: number }
  /**
   * The camera bar: a stadium of metal standing off the back, its face one
   * sheet of black glass edge to edge, with the cameras and the round
   * HiLight behind it.
   */
  cameraBar: {
    y: number
    width: number
    height: number
    /** How far the bar stands off the back. */
    raise: number
    /** Width of the metal rim round the glass. */
    rim: number
    lenses: PixelLens[]
    /** The HiLight: a frosted white disc at the end of the bar. */
    light: { x: number; y: number; r: number }
    /** The temperature / flicker sensor, a faint small window. */
    sensor: { x: number; y: number; r: number }
    mic: { x: number; y: number; r: number }
  }
  /** Bottom edge: the USB-C port and the two slots either side of it. */
  bottomEdge: {
    usb: { x: number; width: number; height: number }
    slots: { x: number; width: number; height: number }[]
  }
  /** Antenna seams on the side rails: y positions, mirrored onto both edges. */
  antennaLines: number[]
  /** The G on the back (centered at x = 0). */
  logo: { y: number; width: number; height: number }
}

/** What a Pixel is drawn from: the published sizes, and the renders' measurements from its top-left corner. */
interface PixelDrawing {
  trim: PixelPhoneSpec['trim']
  size: [width: number, height: number, depth: number]
  /** Panel, from its pixels and density. */
  panel: [width: number, height: number]
  /** Corner of the silhouette and of the panel, as the equivalent circular radius. */
  corner: { body: number; panel: number }
  /** Punch hole: diameter, and its centre below the panel's top edge. */
  hole: { d: number; y: number }
  resolution: number
  /** Key centres and lengths, from the top edge. */
  keys: { y: number; length: number }[]
  /** The camera bar, seen from behind: x from the left edge, y from the top. */
  bar: {
    y: number
    width: number
    height: number
    raise: number
    lenses: { x: number; r: number; pupil: number; window?: [number, number, number, number] }[]
    light: { x: number; r: number }
    sensor: { x: number; y: number; r: number }
    mic: { x: number; y: number }
  }
  /** Antenna seams, from the top edge. */
  seams: number[]
  /** The G, always on the body's centre. */
  logo: [width: number, height: number]
}

/**
 * `roundedRectShape`'s quadratic corner reaches 0.854 of its radius at 45°,
 * and the body's is offset by the bevel. The renders are measured at that
 * point, so the nominal radius is the one that lands there.
 */
const quadratic = (atFortyFive: number, bevel = 0) => (atFortyFive - bevel) / 0.854 + bevel

function pixelSpec(drawing: PixelDrawing): PixelPhoneSpec {
  const { panel, corner, hole, keys, bar, logo } = drawing
  const [width, height, depth] = drawing.size
  // Behind to in front: the back's left edge is the front's right one.
  const x = (fromLeftOfBack: number) => mm(width / 2 - fromLeftOfBack)
  const y = (fromTop: number) => mm(height / 2 - fromTop)
  const bevel = 0.8
  // The glass reaches to 1.4 mm from the edge on all three.
  const rail = 1.4
  return {
    trim: drawing.trim,
    body: {
      width: mm(width),
      height: mm(height),
      depth: mm(depth),
      radius: mm(quadratic(corner.body, bevel)),
      bevel: mm(bevel),
    },
    glass: {
      width: mm(width - rail * 2),
      height: mm(height - rail * 2),
      radius: mm(quadratic(corner.body - rail)),
    },
    // Clipped with CSS `border-radius`, which is circular: no correction.
    display: { width: mm(panel[0]), height: mm(panel[1]), radius: mm(corner.panel) },
    punchHole: { radius: mm(hole.d / 2), offsetY: mm(hole.y) },
    resolution: drawing.resolution,
    buttons: keys.map((key) => ({ y: y(key.y), length: mm(key.length) })),
    buttonProfile: { protrusion: mm(0.45), thickness: mm(3) },
    cameraBar: {
      y: y(bar.y),
      width: mm(bar.width),
      height: mm(bar.height),
      raise: mm(bar.raise),
      rim: mm(0.95),
      lenses: bar.lenses.map((lens) => ({
        x: x(lens.x),
        y: y(bar.y),
        r: mm(lens.r),
        pupil: lens.pupil,
        ...(lens.window && {
          window: {
            width: mm(lens.window[0]),
            height: mm(lens.window[1]),
            openWidth: mm(lens.window[2]),
            openHeight: mm(lens.window[3]),
          },
        }),
      })),
      light: { x: x(bar.light.x), y: y(bar.y), r: mm(bar.light.r) },
      sensor: { x: x(bar.sensor.x), y: y(bar.sensor.y), r: mm(bar.sensor.r) },
      mic: { x: x(bar.mic.x), y: y(bar.mic.y), r: mm(0.35) },
    },
    bottomEdge: {
      usb: { x: 0, width: mm(9.2), height: mm(3.2) },
      slots: [
        { x: mm(-16.5), width: mm(12.5), height: mm(1.5) },
        { x: mm(16.5), width: mm(12.5), height: mm(1.5) },
      ],
    },
    antennaLines: drawing.seams.map(y),
    logo: { y: 0, width: mm(logo[0]), height: mm(logo[1]) },
  }
}

/**
 * Pixel 11 - 6.3" 1080 x 2424 at 422 ppi. The bar holds the ultra-wide, the
 * main camera and the folded 5x behind a rectangular window. Its rim is matte
 * aluminium in the frame's colour, and it stands 1.9 mm off the back. Logical
 * resolution 411 x 923 dp (420 dpi).
 */
const PIXEL_11 = pixelSpec({
  trim: 'satin',
  size: [72.0, 152.8, 8.6],
  panel: [65.0, 145.9],
  corner: { body: 12.0, panel: 9.1 },
  hole: { d: 4.6, y: 5.1 },
  resolution: 411,
  keys: [
    { y: 48.6, length: 12.2 },
    { y: 72.1, length: 21.0 },
  ],
  bar: {
    y: 25.15,
    width: 65.4,
    height: 24.0,
    raise: 1.9,
    lenses: [
      { x: 15.0, r: 3.75, pupil: 0.39 },
      { x: 30.4, r: 3.95, pupil: 0.59 },
      { x: 43.65, r: 3.95, pupil: 0.45, window: [5.9, 7.9, 3.4, 5.4] },
    ],
    light: { x: 57.6, r: 3.2 },
    sensor: { x: 50.6, y: 25.1, r: 0.9 },
    mic: { x: 22.3, y: 31.7 },
  },
  seams: [25.0, 137.3],
  logo: [13.6, 13.9],
})

/**
 * Pixel 11 Pro - 6.3" 1280 x 2856 at 495 ppi in the 11's footprint to a tenth
 * of a millimetre. A polished frame, and a much taller bar: 4 mm off the back,
 * with a large round main camera between the ultra-wide and the 5x. Logical
 * resolution 427 x 953 dp (480 dpi).
 */
const PIXEL_11_PRO = pixelSpec({
  trim: 'polished',
  size: [71.9, 152.7, 8.4],
  panel: [65.68, 146.55],
  corner: { body: 12.2, panel: 9.4 },
  hole: { d: 4.4, y: 5.1 },
  resolution: 427,
  keys: [
    { y: 48.8, length: 12.2 },
    { y: 72.3, length: 21.3 },
  ],
  bar: {
    y: 25.9,
    width: 65.3,
    height: 24.0,
    raise: 4.0,
    lenses: [
      { x: 13.5, r: 3.5, pupil: 0.5 },
      { x: 29.1, r: 6.3, pupil: 0.46 },
      { x: 43.7, r: 4.5, pupil: 0.66 },
    ],
    light: { x: 57.0, r: 3.15 },
    sensor: { x: 51.05, y: 18.5, r: 0.9 },
    mic: { x: 20.0, y: 33.2 },
  },
  seams: [25.8, 137.3],
  logo: [13.6, 13.9],
})

/**
 * Pixel 11 Pro XL - 6.8" 1344 x 2992 at 486 ppi. The Pro at the larger size,
 * with the same cameras spread along a wider bar. Logical resolution
 * 448 x 997 dp (480 dpi).
 */
const PIXEL_11_PRO_XL = pixelSpec({
  trim: 'polished',
  size: [76.5, 162.7, 8.5],
  panel: [70.24, 156.37],
  corner: { body: 12.2, panel: 9.4 },
  hole: { d: 4.4, y: 5.05 },
  resolution: 448,
  keys: [
    { y: 52.4, length: 12.2 },
    { y: 76.0, length: 21.4 },
  ],
  bar: {
    y: 25.85,
    width: 69.5,
    height: 24.5,
    raise: 4.0,
    lenses: [
      { x: 15.25, r: 3.5, pupil: 0.5 },
      { x: 30.8, r: 6.3, pupil: 0.46 },
      { x: 45.5, r: 4.5, pupil: 0.66 },
    ],
    light: { x: 61.4, r: 3.2 },
    sensor: { x: 54.5, y: 26.0, r: 0.6 },
    mic: { x: 22.3, y: 33.6 },
  },
  seams: [25.7, 147.0],
  logo: [14.1, 14.4],
})

export const PIXEL_VARIANTS: Record<'11' | '11pro' | '11proxl', PixelPhoneSpec> = {
  '11': PIXEL_11,
  '11pro': PIXEL_11_PRO,
  '11proxl': PIXEL_11_PRO_XL,
}

export type PixelVariant = keyof typeof PIXEL_VARIANTS

/** The variant every binding defaults to. */
export const PIXEL_DEFAULT_VARIANT: PixelVariant = '11'

/** Live geometry of the display, in the current orientation. */
export const PIXEL_METRICS = {
  mmPerUnit: PIXEL_MM_PER_UNIT,
  regions: ({ variant, orientation }) => {
    const { display, resolution } = PIXEL_VARIANTS[variant ?? PIXEL_DEFAULT_VARIANT]
    const landscape = orientation === 'landscape'
    return {
      screen: {
        width: landscape ? display.height : display.width,
        height: landscape ? display.width : display.height,
        radius: display.radius,
        resolution: Math.round(resolution * (landscape ? display.height / display.width : 1)),
      },
    }
  },
} as const satisfies MockupMetrics<{ variant?: PixelVariant; orientation?: Orientation }>

/** Grounded on the bottom edge of the body (its side edge in landscape). */
export const PIXEL_FRAMING = {
  contactGap: 0.05,
  extent: ({ variant, orientation }) => {
    const body = PIXEL_VARIANTS[variant ?? PIXEL_DEFAULT_VARIANT].body
    return (orientation === 'landscape' ? body.width : body.height) / 2
  },
} as const satisfies MockupFraming<{ variant?: PixelVariant; orientation?: Orientation }>
