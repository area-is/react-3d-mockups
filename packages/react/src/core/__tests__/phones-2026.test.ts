import { describe, expect, it } from 'vitest'
import { findColorway, GALAXY_COLORWAYS, IPHONE_COLORWAYS, PIXEL_COLORWAYS, RETIRED_GALAXY_COLORWAYS } from '../colorways'
import { GALAXY_MM_PER_UNIT, GALAXY_VARIANTS } from '../devices/galaxy/dimensions'
import { IPHONE_MM_PER_UNIT, IPHONE_VARIANTS } from '../devices/iphone/dimensions'
import { PIXEL_MM_PER_UNIT, PIXEL_VARIANTS, type PixelVariant } from '../devices/pixel/dimensions'
import { deviceLifecycle } from '../lifecycle'
import { mockupInfo } from '../metrics'
import { statusBarLayout } from '../screen/status-bar'

/**
 * The phones of 2026 that came after the September lineup test: the Galaxy S26+,
 * the iPhone 17e and the Pixel 11 line, each checked against what its maker
 * published - body, panel and pixel density - rather than against its spec.
 */

/** Inches across a modelled rect, from its millimetres. */
const diagonal = (mm: { width: number; height: number }) => Math.hypot(mm.width, mm.height) / 25.4

describe('Galaxy S26+', () => {
  const mm = (units: number) => units * GALAXY_MM_PER_UNIT
  const { s26, s26plus } = GALAXY_VARIANTS

  it('has the published body and the 6.7-inch panel at 384 dp', () => {
    expect(mm(s26plus.body.width)).toBeCloseTo(75.8, 1)
    expect(mm(s26plus.body.height)).toBeCloseTo(158.4, 1)
    expect(mm(s26plus.body.depth)).toBeCloseTo(7.3, 1)
    const screen = mockupInfo('galaxy', { variant: 's26plus' }).primary
    expect(screen.px).toEqual({ width: 384, height: 832 })
    expect(diagonal(screen.mm)).toBeCloseTo(6.7, 1)
  })

  it('keeps the S26 camera the same distance from its top corner', () => {
    const corner = (spec: typeof s26, x: number, y: number) => [spec.body.width / 2 - x, spec.body.height / 2 - y]
    const pairs = [
      [s26.rearCamera.island!, s26plus.rearCamera.island!],
      [s26.rearCamera.flash, s26plus.rearCamera.flash],
      ...s26.rearCamera.rings.map((ring, i) => [
        { x: s26.rearCamera.ringsX, y: ring.y },
        { x: s26plus.rearCamera.ringsX, y: s26plus.rearCamera.rings[i]!.y },
      ]),
    ] as const
    for (const [a, b] of pairs) {
      corner(s26plus, b!.x, b!.y).forEach((v, i) => expect(v).toBeCloseTo(corner(s26, a!.x, a!.y)[i]!, 3))
    }
  })

  it('stands in a line of its own', () => {
    expect(deviceLifecycle('galaxy', 's26').status).toBe('current')
    expect(deviceLifecycle('galaxy', 's26plus').status).toBe('current')
  })
})

describe('the S26 finishes', () => {
  it('are the six Samsung sells, on all three phones', () => {
    for (const variant of ['s26', 's26plus', 's26ultra'] as const) {
      expect(GALAXY_COLORWAYS[variant].map((c) => c.name)).toEqual([
        'Black',
        'White',
        'Sky Blue',
        'Cobalt Violet',
        'Silver Shadow',
        'Pink Gold',
      ])
    }
  })

  it('leave the retired ids resolving, out of every list', () => {
    expect(findColorway(RETIRED_GALAXY_COLORWAYS.s26, 'navy')?.color).toBe('#2a3245')
    expect(findColorway(RETIRED_GALAXY_COLORWAYS.s26ultra, 'titaniumgray')?.color).toBe('#7c8188')
    for (const [variant, retired] of Object.entries(RETIRED_GALAXY_COLORWAYS)) {
      for (const { id } of retired) {
        expect(findColorway(GALAXY_COLORWAYS[variant as keyof typeof GALAXY_COLORWAYS], id)).toBeUndefined()
      }
    }
  })
})

describe('iPhone 17e', () => {
  const mm = (units: number) => units * IPHONE_MM_PER_UNIT
  const spec = IPHONE_VARIANTS['17e']

  it("has the drawing's body and the 6.1-inch 390 pt panel", () => {
    expect(mm(spec.body.width)).toBeCloseTo(71.52, 2)
    expect(mm(spec.body.height)).toBeCloseTo(146.71, 2)
    expect(mm(spec.body.depth)).toBeCloseTo(7.8, 2)
    const screen = mockupInfo('iphone', { variant: '17e' }).primary
    // 1170x2532 at 3x.
    expect(screen.px).toEqual({ width: 390, height: 844 })
    expect(diagonal(screen.mm)).toBeCloseTo(6.1, 1)
  })

  it('hangs a notch from the top edge, where the rest float an island', () => {
    const { island } = spec
    expect(island.offsetY).toBeCloseTo(island.height / 2, 6)
    for (const [variant, other] of Object.entries(IPHONE_VARIANTS)) {
      if (variant === '17e') expect(other.island.notch).toBeDefined()
      else {
        expect(other.island.notch).toBeUndefined()
        expect(other.island.offsetY).toBeGreaterThan(other.island.height / 2)
      }
    }
  })

  it('clears 47 pt for the status bar, not the depth of the notch', () => {
    const px = (units: number) => (units * spec.resolution) / spec.display.width
    const { bandHeight } = statusBarLayout({
      platform: 'ios',
      formFactor: 'phone',
      width: spec.resolution,
      cutout: { halfWidth: px(spec.island.width) / 2, centerY: px(spec.island.notch!.safeArea / 2), offsetX: 0 },
    })
    expect(bandHeight).toBeCloseTo(47, 1)
    expect(bandHeight).toBeGreaterThan(px(spec.island.height))
  })

  it('has one camera on the bare back, and no Camera Control', () => {
    expect(spec.rearCamera.lenses).toHaveLength(1)
    expect(spec.rearCamera.frame).toBeUndefined()
    expect(spec.buttons.some((b) => b.flush)).toBe(false)
    expect(IPHONE_COLORWAYS['17e'].map((c) => c.name)).toEqual(['Black', 'White', 'Soft Pink'])
  })
})

describe('Pixel 11, 11 Pro and 11 Pro XL', () => {
  const mm = (units: number) => units * PIXEL_MM_PER_UNIT

  /** Google's tech-specs page: body in mm, panel in inches, pixels and ppi. */
  const PUBLISHED: Record<PixelVariant, { body: number[]; inches: number; panel: [number, number]; ppi: number }> = {
    '11': { body: [72.0, 152.8, 8.6], inches: 6.3, panel: [1080, 2424], ppi: 422 },
    '11pro': { body: [71.9, 152.7, 8.4], inches: 6.3, panel: [1280, 2856], ppi: 495 },
    '11proxl': { body: [76.5, 162.7, 8.5], inches: 6.8, panel: [1344, 2992], ppi: 486 },
  }

  it.each(Object.entries(PUBLISHED) as [PixelVariant, (typeof PUBLISHED)[PixelVariant]][])(
    '%s has the published body and panel',
    (variant, { body, inches, panel, ppi }) => {
      const spec = PIXEL_VARIANTS[variant]
      expect(mm(spec.body.width)).toBeCloseTo(body[0]!, 2)
      expect(mm(spec.body.height)).toBeCloseTo(body[1]!, 2)
      expect(mm(spec.body.depth)).toBeCloseTo(body[2]!, 2)
      const screen = mockupInfo('pixel', { variant }).primary
      // The XL is 6.75 inches from its rounded density, which Google rounds up.
      expect(Math.abs(diagonal(screen.mm) - inches)).toBeLessThan(0.06)
      expect(screen.mm.width).toBeCloseTo((panel[0] / ppi) * 25.4, 0)
      expect(screen.mm.height).toBeCloseTo((panel[1] / ppi) * 25.4, 0)
      expect(screen.px.width / screen.px.height).toBeCloseTo(panel[0] / panel[1], 2)
    }
  )

  it.each(Object.keys(PIXEL_VARIANTS) as PixelVariant[])('%s keeps every camera inside the bar, in one row', (variant) => {
    const { body, cameraBar: bar, display, glass } = PIXEL_VARIANTS[variant]
    const reach = bar.width / 2 - bar.rim
    for (const { x, r } of [...bar.lenses, bar.light]) expect(Math.abs(x) + r).toBeLessThan(reach)
    expect(bar.lenses.every((lens) => lens.y === bar.y)).toBe(true)
    // From behind the cameras run left to right, so in front view right to left.
    const xs = [...bar.lenses.map((lens) => lens.x), bar.light.x]
    expect([...xs].sort((a, b) => b - a)).toEqual(xs)
    expect(bar.width).toBeLessThan(body.width)
    expect(display.width).toBeLessThan(glass.width)
    expect(glass.width).toBeLessThan(body.width)
  })

  it('raises the bar twice as far on the Pros', () => {
    expect(mm(PIXEL_VARIANTS['11'].cameraBar.raise)).toBeCloseTo(1.9, 1)
    expect(mm(PIXEL_VARIANTS['11pro'].cameraBar.raise)).toBeCloseTo(4, 1)
    expect(mm(PIXEL_VARIANTS['11proxl'].cameraBar.raise)).toBeCloseTo(4, 1)
  })

  it('comes in four finishes each', () => {
    expect(PIXEL_COLORWAYS['11'].map((c) => c.id)).toEqual(['obsidian', 'frost', 'pistachio', 'hibiscus'])
    expect(PIXEL_COLORWAYS['11pro'].map((c) => c.id)).toEqual(['canyon', 'fog', 'obsidian', 'olive'])
  })
})
