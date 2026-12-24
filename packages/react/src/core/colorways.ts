import { Color, SRGBColorSpace } from 'three'
import type { GalaxyVariant } from './devices/galaxy/dimensions'
import type { IPhoneVariant } from './devices/iphone/dimensions'
import type { FoldVariant, IPhoneDuoVariant } from './devices/fold/dimensions'
import type { FlipVariant } from './devices/flip/dimensions'
import type { LaptopVariant } from './devices/laptop/dimensions'
import type { GalaxyTabVariant, IPadVariant } from './devices/tablet/dimensions'
import type { AppleWatchVariant, GalaxyWatchVariant } from './devices/watch/dimensions'
import type { HomeViewVariant } from './devices/homeview/dimensions'
import type { PixelVariant } from './devices/pixel/dimensions'

/**
 * The well-known retail colorways of every device, as pure data. A device's
 * `color` prop takes one of these ids and gets that finish - body and, on the
 * devices with a metal frame, the exact rail that shipped with it. Limited
 * editions and store exclusives beyond the headline palette are left out on
 * purpose - pass custom `color` values for those.
 */
export interface Colorway {
  /** Stable id for the `color` prop (lowercase, no spaces). */
  id: string
  /** Retail marketing name. */
  name: string
  /** Body / back-panel color. */
  color: string
  /**
   * Frame, buttons and camera-ring color, for the devices that have a metal
   * frame. Not a prop - it is the measured retail rail, and it is why a
   * catalog finish is exact where `railColor` can only be plausible.
   */
  frameColor?: string
}

/**
 * The S26 line's six finishes, the same on all three phones: four in every
 * shop, and Silver Shadow and Pink Gold on samsung.com. Sampled from the middle
 * of the back and from the rail in Samsung's own render of each.
 */
const GALAXY_S26_COLORS: Colorway[] = [
  { id: 'black', name: 'Black', color: '#2e3136', frameColor: '#3e4145' },
  { id: 'white', name: 'White', color: '#f4f5f7', frameColor: '#bfc0c5' },
  { id: 'skyblue', name: 'Sky Blue', color: '#cbdbe7', frameColor: '#b2c0cb' },
  { id: 'cobaltviolet', name: 'Cobalt Violet', color: '#4f4f6a', frameColor: '#62667f' },
  { id: 'silvershadow', name: 'Silver Shadow', color: '#adaeb1', frameColor: '#a7a8ac' },
  { id: 'pinkgold', name: 'Pink Gold', color: '#ebdace', frameColor: '#d3c2b8' },
]

export const GALAXY_COLORWAYS: Record<GalaxyVariant, Colorway[]> = {
  s26: GALAXY_S26_COLORS,
  s26plus: GALAXY_S26_COLORS,
  s26ultra: GALAXY_S26_COLORS,
}

/**
 * Ids `GALAXY_COLORWAYS` listed before it had the S26 line's real finishes.
 * No S26 was sold in them - the names are the S25 line's - so nothing lists
 * them any more, but they still resolve to the colors they always gave:
 * dropped outright, `color="navy"` would quietly become the CSS navy and
 * `color="mint"` a grey phone.
 */
export const RETIRED_GALAXY_COLORWAYS: Partial<Record<GalaxyVariant, Colorway[]>> = {
  s26: [
    { id: 'navy', name: 'Navy', color: '#2a3245', frameColor: '#3d4557' },
    { id: 'icyblue', name: 'Icy Blue', color: '#b8cfe0', frameColor: '#a3b9cc' },
    { id: 'mint', name: 'Mint', color: '#bcd8c6', frameColor: '#a5c2af' },
  ],
  s26ultra: [
    { id: 'titaniumsilverblue', name: 'Titanium Silverblue', color: '#a9bdce', frameColor: '#c2ccd7' },
    { id: 'titaniumblack', name: 'Titanium Black', color: '#15171d', frameColor: '#3a3f47' },
    { id: 'titaniumgray', name: 'Titanium Gray', color: '#7c8188', frameColor: '#8f949b' },
    { id: 'titaniumwhitesilver', name: 'Titanium Whitesilver', color: '#dcdee1', frameColor: '#c8ccd2' },
  ],
}

/**
 * The 18 Pro generation's four finishes - Black, Silver, the light-blue
 * Glacier and the wine-dark Burgundy - sampled from the rails on Apple's
 * product-bezel renders and the backs in its launch photography. The rail is the anodized unibody, so it follows
 * the body closely on every one.
 */
const IPHONE_18_PRO_COLORS: Colorway[] = [
  { id: 'black', name: 'Black', color: '#1e1f23', frameColor: '#3a3d43' },
  { id: 'silver', name: 'Silver', color: '#dfe0e2', frameColor: '#c6c8cc' },
  { id: 'glacier', name: 'Glacier', color: '#b7c5d5', frameColor: '#adbacb' },
  { id: 'burgundy', name: 'Burgundy', color: '#552a32', frameColor: '#5e3238' },
]

export const IPHONE_COLORWAYS: Record<IPhoneVariant, Colorway[]> = {
  // Sampled from Apple's store renders: the back in the open, the rail at mid-height.
  '17e': [
    { id: 'black', name: 'Black', color: '#3b3c3d', frameColor: '#4a4b4e' },
    { id: 'white', name: 'White', color: '#f4f4f3', frameColor: '#cfcfce' },
    { id: 'softpink', name: 'Soft Pink', color: '#fdebea', frameColor: '#decdcf' },
  ],
  '17': [
    { id: 'black', name: 'Black', color: '#1a1c20', frameColor: '#3f434b' },
    { id: 'white', name: 'White', color: '#f2f2f4', frameColor: '#d8d8dc' },
    { id: 'lavender', name: 'Lavender', color: '#cfc4e6', frameColor: '#b9aed3' },
    { id: 'mistblue', name: 'Mist Blue', color: '#b7c9dd', frameColor: '#a2b4c8' },
    { id: 'sage', name: 'Sage', color: '#aebfae', frameColor: '#99ab99' },
  ],
  air: [
    { id: 'spaceblack', name: 'Space Black', color: '#232527', frameColor: '#404347' },
    { id: 'cloudwhite', name: 'Cloud White', color: '#f0f0f2', frameColor: '#d9d9dd' },
    { id: 'lightgold', name: 'Light Gold', color: '#e6d9c0', frameColor: '#d1c3a8' },
    { id: 'skyblue', name: 'Sky Blue', color: '#bfd4e6', frameColor: '#a9c0d4' },
  ],
  pro: [
    { id: 'silver', name: 'Silver', color: '#dfe0e2', frameColor: '#c6c8cc' },
    { id: 'cosmicorange', name: 'Cosmic Orange', color: '#c96b34', frameColor: '#b25c2a' },
    { id: 'deepblue', name: 'Deep Blue', color: '#2b3a55', frameColor: '#3d4d6b' },
  ],
  promax: [
    { id: 'silver', name: 'Silver', color: '#dfe0e2', frameColor: '#c6c8cc' },
    { id: 'cosmicorange', name: 'Cosmic Orange', color: '#c96b34', frameColor: '#b25c2a' },
    { id: 'deepblue', name: 'Deep Blue', color: '#2b3a55', frameColor: '#3d4d6b' },
  ],
  '18pro': IPHONE_18_PRO_COLORS,
  '18promax': IPHONE_18_PRO_COLORS,
}

/** The two Pros share four finishes, each with a frame in a metal of its own. */
const PIXEL_11_PRO_COLORS: Colorway[] = [
  { id: 'canyon', name: 'Canyon', color: '#f69e8c', frameColor: '#f7dcc4' },
  { id: 'fog', name: 'Fog', color: '#d7e0da', frameColor: '#e6e6e6' },
  { id: 'obsidian', name: 'Obsidian', color: '#404443', frameColor: '#6d7270' },
  { id: 'olive', name: 'Olive', color: '#969a81', frameColor: '#ebe3d4' },
]

/** Sampled from the back and side renders in the Google Store. */
export const PIXEL_COLORWAYS: Record<PixelVariant, Colorway[]> = {
  '11': [
    { id: 'obsidian', name: 'Obsidian', color: '#3f4442', frameColor: '#6b6c71' },
    { id: 'frost', name: 'Frost', color: '#c0c1d6', frameColor: '#d2d3ea' },
    { id: 'pistachio', name: 'Pistachio', color: '#acaa7a', frameColor: '#c3c093' },
    { id: 'hibiscus', name: 'Hibiscus', color: '#d41a6f', frameColor: '#fa4f9b' },
  ],
  '11pro': PIXEL_11_PRO_COLORS,
  '11proxl': PIXEL_11_PRO_COLORS,
}

/**
 * The iPhone Duo's two finishes. The frame is mirror-polished grade 5
 * titanium, so the rail is a brighter, cooler cut of the back rather than
 * the near-match of an anodized unibody. Eyeballed from Apple's launch
 * imagery pending measured swatches.
 */
export const IPHONE_DUO_COLORWAYS: Record<IPhoneDuoVariant, Colorway[]> = {
  duo: [
    { id: 'nightsky', name: 'Night Sky', color: '#2a323e', frameColor: '#3a4250' },
    { id: 'starwhite', name: 'Star White', color: '#f1f0ec', frameColor: '#d6d5d1' },
  ],
}

export const FOLD_COLORWAYS: Record<FoldVariant, Colorway[]> = {
  fold7: [
    { id: 'blueshadow', name: 'Blue Shadow', color: '#47536b', frameColor: '#5a6579' },
    { id: 'jetblack', name: 'Jet Black', color: '#17181c', frameColor: '#33363c' },
    { id: 'silvershadow', name: 'Silver Shadow', color: '#c9ccce', frameColor: '#b9bcbe' },
    { id: 'mint', name: 'Mint', color: '#cfe0d2', frameColor: '#b4c9b8' },
  ],
  // The 2026 foldable generation's finishes are eyeballed from Samsung's
  // launch imagery rather than measured off four-view renders - replace with
  // measured swatches when those publish. Pistachio and Green Shadow are the
  // samsung.com exclusives.
  fold8: [
    { id: 'lavender', name: 'Lavender', color: '#c9c2d9', frameColor: '#b3abc6' },
    { id: 'cream', name: 'Cream', color: '#ece5d8', frameColor: '#d6cec0' },
    { id: 'graphite', name: 'Graphite', color: '#45474c', frameColor: '#5b5d63' },
    { id: 'pistachio', name: 'Pistachio', color: '#d4dfc0', frameColor: '#bcc9a8' },
  ],
  fold8ultra: [
    { id: 'violetshadow', name: 'Violet Shadow', color: '#5c5670', frameColor: '#6e6883' },
    { id: 'cream', name: 'Cream', color: '#ece5d8', frameColor: '#d6cec0' },
    { id: 'graphite', name: 'Graphite', color: '#45474c', frameColor: '#5b5d63' },
    { id: 'greenshadow', name: 'Green Shadow', color: '#4a5a50', frameColor: '#5d6e63' },
  ],
}

export const FLIP_COLORWAYS: Record<FlipVariant, Colorway[]> = {
  flip7: [
    { id: 'blueshadow', name: 'Blue Shadow', color: '#47536b', frameColor: '#5a6579' },
    { id: 'jetblack', name: 'Jet Black', color: '#17181c', frameColor: '#33363c' },
    { id: 'coralred', name: 'Coral Red', color: '#e5502e', frameColor: '#f06a45' },
    { id: 'mint', name: 'Mint', color: '#cfe0d2', frameColor: '#b4c9b8' },
  ],
  // Eyeballed from launch imagery, as above; Mint is the samsung.com exclusive.
  flip8: [
    { id: 'pink', name: 'Pink', color: '#f2c6d3', frameColor: '#dcb0bf' },
    { id: 'cream', name: 'Cream', color: '#ece5d8', frameColor: '#d6cec0' },
    { id: 'graphite', name: 'Graphite', color: '#45474c', frameColor: '#5b5d63' },
    { id: 'mint', name: 'Mint', color: '#cfe0d2', frameColor: '#b4c9b8' },
  ],
}

const MACBOOK_AIR_COLORS: Colorway[] = [
  { id: 'silver', name: 'Silver', color: '#e3e4e6' },
  { id: 'starlight', name: 'Starlight', color: '#e8e0d4' },
  { id: 'midnight', name: 'Midnight', color: '#2e3642' },
  { id: 'skyblue', name: 'Sky Blue', color: '#aec6d9' },
]

const MACBOOK_PRO_COLORS: Colorway[] = [
  { id: 'spaceblack', name: 'Space Black', color: '#4a484b' },
  { id: 'silver', name: 'Silver', color: '#e3e4e6' },
]

/** The Neo's four finishes, sampled from Apple's bezel renders and launch photography. */
const MACBOOK_NEO_COLORS: Colorway[] = [
  { id: 'silver', name: 'Silver', color: '#e3e4e6' },
  { id: 'blush', name: 'Blush', color: '#e9cfd0' },
  { id: 'citrus', name: 'Citrus', color: '#dedb92' },
  { id: 'indigo', name: 'Indigo', color: '#505b73' },
]

export const LAPTOP_COLORWAYS: Record<LaptopVariant, Colorway[]> = {
  air13: MACBOOK_AIR_COLORS,
  air15: MACBOOK_AIR_COLORS,
  pro14: MACBOOK_PRO_COLORS,
  pro16: MACBOOK_PRO_COLORS,
  neo13: MACBOOK_NEO_COLORS,
  // The same two anodized finishes as the mini-LED Pro, by name and by
  // Apple's product shots of the closed lids.
  proled14: MACBOOK_PRO_COLORS,
  proled16: MACBOOK_PRO_COLORS,
}

const IPAD_PRO_COLORS: Colorway[] = [
  { id: 'spaceblack', name: 'Space Black', color: '#3a383c' },
  { id: 'silver', name: 'Silver', color: '#d6d8da' },
]

const IPAD_AIR_COLORS: Colorway[] = [
  { id: 'spacegray', name: 'Space Gray', color: '#7d7b80' },
  { id: 'starlight', name: 'Starlight', color: '#e7e2de' },
  { id: 'purple', name: 'Purple', color: '#e4deea' },
  { id: 'blue', name: 'Blue', color: '#d9e7e8' },
]

export const IPAD_COLORWAYS: Record<IPadVariant, Colorway[]> = {
  ipadpro13: IPAD_PRO_COLORS,
  ipadpro11: IPAD_PRO_COLORS,
  ipadair13: IPAD_AIR_COLORS,
  ipadair11: IPAD_AIR_COLORS,
  ipad11: [
    { id: 'silver', name: 'Silver', color: '#e9eaec' },
    { id: 'blue', name: 'Blue', color: '#92b3d6' },
    { id: 'pink', name: 'Pink', color: '#f9899c' },
    { id: 'yellow', name: 'Yellow', color: '#fbe778' },
  ],
  // The A20 Pro mini's two finishes: the median of the flat back in Apple's
  // launch renders. Its Midnight is a blue-grey slate, much lighter than the
  // MacBook Air's navy of the same name.
  ipadmini: [
    { id: 'midnight', name: 'Midnight', color: '#5e6368' },
    { id: 'starlight', name: 'Starlight', color: '#eae2d9' },
  ],
}

const GALAXY_TAB_COLORS: Colorway[] = [
  { id: 'gray', name: 'Gray', color: '#63656a' },
  { id: 'silver', name: 'Silver', color: '#d3d4d8' },
]

export const GALAXY_TAB_COLORWAYS: Record<GalaxyTabVariant, Colorway[]> = {
  tabs11: GALAXY_TAB_COLORS,
  // The same Gray and Silver: Samsung's S12+ renders sample #d5d6da on the
  // Silver back against the S11's #d3d4d8.
  tabs12plus: GALAXY_TAB_COLORS,
  tabs11ultra: GALAXY_TAB_COLORS,
  // The S12 Ultra ships in the same Gray and Silver. Launch and review
  // photography shows no visibly different shade, so the pair is shared.
  tabs12ultra: GALAXY_TAB_COLORS,
}

export const APPLE_WATCH_COLORWAYS: Record<AppleWatchVariant, Colorway[]> = {
  series11: [
    { id: 'jetblack', name: 'Jet Black', color: '#1c1d21' },
    { id: 'spacegray', name: 'Space Gray', color: '#7a7d82' },
    { id: 'rosegold', name: 'Rose Gold', color: '#e7c4bb' },
    { id: 'silver', name: 'Silver', color: '#e2e3e5' },
  ],
  // The Series 12's three case materials: four aluminium finishes, two
  // titanium and the new ceramic pair. Eyeballed from Apple's launch imagery.
  series12: [
    { id: 'darkbronze', name: 'Dark Bronze', color: '#5a4636' },
    { id: 'lightgold', name: 'Light Gold', color: '#e6d9c0' },
    { id: 'black', name: 'Black', color: '#1c1d21' },
    { id: 'spacegray', name: 'Space Gray', color: '#7a7d82' },
    { id: 'radiantgold', name: 'Radiant Gold', color: '#d9b986' },
    { id: 'natural', name: 'Natural', color: '#c9c8c3' },
    { id: 'pearlwhite', name: 'Pearl White', color: '#efeeea' },
    { id: 'nightblue', name: 'Night Blue', color: '#232c45' },
  ],
  // The Ultra's two titanium finishes.
  ultra4: [
    { id: 'natural', name: 'Natural', color: '#cdc6bd' },
    { id: 'black', name: 'Black', color: '#2b2c2e' },
  ],
}

export const GALAXY_WATCH_COLORWAYS: Record<GalaxyWatchVariant, Colorway[]> = {
  watch8: [
    { id: 'graphite', name: 'Graphite', color: '#33363c' },
    { id: 'silver', name: 'Silver', color: '#d9dbde' },
  ],
  // The 44 mm Watch 9 ships the same two aluminium finishes.
  watch9: [
    { id: 'graphite', name: 'Graphite', color: '#33363c' },
    { id: 'silver', name: 'Silver', color: '#d9dbde' },
  ],
  watchultra2: [
    { id: 'titaniumsilver', name: 'Titanium Silver', color: '#ccced3' },
    { id: 'titaniumgray', name: 'Titanium Gray', color: '#8b8e94' },
  ],
}

export const STUDIO_DISPLAY_COLORWAYS: Colorway[] = [
  { id: 'silver', name: 'Silver', color: '#c8cbd0' },
]

// The anodised aluminium of the base and the slab, sampled on the lit side of
// each dome in Apple's colour shots. The wall model comes in two of them.
const HOMEVIEW_SILVER: Colorway = { id: 'silver', name: 'Silver', color: '#d9dadc' }
const HOMEVIEW_SPACE_GRAY: Colorway = { id: 'spacegray', name: 'Space Gray', color: '#77767b' }

export const HOMEVIEW_COLORWAYS: Record<HomeViewVariant, Colorway[]> = {
  tabletop: [
    HOMEVIEW_SILVER,
    { id: 'starlight', name: 'Starlight', color: '#ddd3c8' },
    { id: 'rosepink', name: 'Rose Pink', color: '#d9c1be' },
    HOMEVIEW_SPACE_GRAY,
  ],
  wall: [HOMEVIEW_SILVER, HOMEVIEW_SPACE_GRAY],
}

/** Resolve a colorway id against a catalog (undefined when not found). */
export function findColorway(catalog: Colorway[] | undefined, id: string | undefined): Colorway | undefined {
  if (!catalog || !id) return undefined
  return catalog.find((entry) => entry.id === id)
}

/*
 * How a body color implies its metal.
 *
 * Fitted to the 26 measured pairs of retail body and retail rail in the catalog
 * at the time: the rail keeps the body's hue, comes out about a fifth less
 * saturated, and sits a fraction of the way from the body's lightness toward
 * mid grey. That last part is the whole rule - anodised aluminium catches more
 * light than dark glass and less than white glass, so a black phone gets a
 * lighter rail and a white one gets a darker rail, from one expression.
 *
 * The fraction is not symmetric, and the hardware is why: against dark glass
 * the metal is the brightest thing on the device and pulls well clear of it,
 * while against a near-white back it is already close and only has to sit
 * under it. Fitting both directions separately is worth roughly a third of the
 * error of a single constant.
 *
 * These reproduce 21 of the 26 retail rails to within 9/255 per channel, mean
 * 4.5. The five they miss (Cobalt Violet, Titanium Silverblue, Titanium Gray,
 * Cosmic Orange, Coral Red) are the ones whose real rail moves AWAY from mid,
 * which is exactly why the catalog still carries its own `frameColor` and
 * still wins: a named finish stays measured, and this is for the custom colors
 * that have nothing to measure.
 */
const RAIL_SATURATION = 0.78
const RAIL_LIGHTEN = 0.35
const RAIL_DARKEN = 0.25

/**
 * The frame, buttons and camera rings a body color implies - the metal that
 * reads as the same product as the back.
 *
 * ```ts
 * railColor('#2a3245') // '#414a60' - the retail rail measured with that navy is #3d4557
 * ```
 *
 * Takes anything three.js can parse, so a CSS name works as well as a hex.
 */
export function railColor(bodyColor: string): string {
  const hsl = { h: 0, s: 0, l: 0 }
  /*
   * sRGB explicitly, in both directions. three's HSL accessors default to the
   * LINEAR working space when color management is on (r152+), and the
   * constants above were fitted against sRGB values read off retail hardware.
   * Left to the default, a Navy back returned #66718e rather than #414a60 -
   * far too light and too saturated to read as the same product.
   */
  new Color(bodyColor).getHSL(hsl, SRGBColorSpace)
  const toward = hsl.l < 0.5 ? RAIL_LIGHTEN : RAIL_DARKEN
  const rail = new Color().setHSL(
    hsl.h,
    hsl.s * RAIL_SATURATION,
    hsl.l + (0.5 - hsl.l) * toward,
    SRGBColorSpace
  )
  return `#${rail.getHexString()}`
}
