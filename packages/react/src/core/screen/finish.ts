import { DoubleSide, MeshPhysicalMaterial, ShaderMaterial, type Material } from 'three'

/**
 * How a live surface takes the studio's light.
 *
 * A surface is DOM under a transparent canvas, so no light reaches it: a
 * phone's glass reflected the studio round the display and stopped dead at
 * its edge, and every side of a printed box was the same brightness whichever
 * way it faced. The hole the canvas cuts over a surface (its depth mask) is
 * drawn by one of these instead of by a plain clear, so the same pixels that
 * reveal the DOM also carry the light falling on it.
 *
 * - `'glass'`: a lit display behind coated glass. Reflections only: the
 *   panel makes its own light, so nothing on it is ever shaded.
 * - `'antiglare'`: a lit display behind etched glass, which spreads the same
 *   reflection into a haze.
 * - `'gloss'`: laminate or over-laminated vinyl. Shaded, with clear highlights.
 * - `'satin'`: coated board, a book jacket, billboard vinyl. Shaded, soft sheen.
 * - `'matte'`: uncoated paper, kraft, card. Shaded, next to no sheen.
 * - `'none'`: no light at all; the content's own colours, exactly.
 */
export type SurfaceFinish = 'glass' | 'antiglare' | 'gloss' | 'satin' | 'matte' | 'none'

/**
 * Coated display glass, for the mask and for the black border round it: one
 * sheet of glass has one reflection, so the two must not be tuned apart.
 * `specularIntensity` scales the 4% a bare pane reflects down to 1.4%, where
 * the coatings on current phones and monitors sit (1 to 2%).
 */
export const DISPLAY_GLASS = { metalness: 0, roughness: 0.08, specularIntensity: 0.35 } as const

/**
 * The print finishes reflect less than bare gloss would. The rig's back light
 * is far brighter than a room, for the sake of metal edges, and at a grazing
 * angle a true 4% of it greys the ink on a box lid until it cannot be read.
 */
const FINISHES = {
  glass: { ...DISPLAY_GLASS, shaded: false },
  antiglare: { metalness: 0, roughness: 0.42, specularIntensity: 0.35, shaded: false },
  gloss: { metalness: 0, roughness: 0.14, specularIntensity: 0.7, shaded: true },
  satin: { metalness: 0, roughness: 0.4, specularIntensity: 0.22, shaded: true },
  matte: { metalness: 0, roughness: 0.85, specularIntensity: 0.1, shaded: true },
} as const

/**
 * What the studio rig puts on a white face turned square to the default
 * camera, as linear diffuse radiance. Measured by rendering one, not derived:
 * the sides measure 0.62 to 0.71, the top 1.25 and the underside 0.21.
 */
export const FACE_ON_RADIANCE = 0.46

/** How bright a printed face square to the camera is drawn, of its CSS colour. */
export const FACE_ON_SHADE = 0.97

/**
 * How strongly the light on a print shows. A true response is 1/2.2, sRGB's
 * own exponent, since the browser multiplies encoded values. The rig is dark
 * from below, though, and at that strength a cream box tipped a little
 * towards the camera turned grey. This is what a fill card does in a studio:
 * the faces still separate, and the print keeps its colour.
 */
const SHADE_CONTRAST = 0.3

/** However dark a caller's own scene is, a print never drops below this. */
export const SHADE_FLOOR = 0.5

/**
 * The brightness a printed face is drawn at, as a fraction of its CSS colour,
 * for the light falling on it relative to face-on. Mirrored in `SHADE_GLSL`.
 *
 * Above face-on there is only the last few percent to spend, so it rolls off
 * the way film does: the lid of a box is still brighter than its front, and
 * white never clips to one flat value.
 */
export function surfaceShade(lit: number): number {
  const shade =
    lit < 1
      ? FACE_ON_SHADE * Math.pow(Math.max(lit, 0), SHADE_CONTRAST)
      : 1 - (1 - FACE_ON_SHADE) * Math.exp(1.2 * (1 - lit))
  return Math.max(shade, SHADE_FLOOR)
}

const f = (n: number) => n.toFixed(4)
const SHADE_GLSL = `
  float lit = dot(totalDiffuse, vec3(0.2126, 0.7152, 0.0722)) / ${f(FACE_ON_RADIANCE)};
  float surfaceShade = max(${f(SHADE_FLOOR)}, lit < 1.0
    ? ${f(FACE_ON_SHADE)} * pow(max(lit, 0.0), ${f(SHADE_CONTRAST)})
    : 1.0 - ${f(1 - FACE_ON_SHADE)} * exp(1.2 * (1.0 - lit)));`

/** Clears the canvas to transparent wherever the mask is the nearest surface. */
const CLEAR_FRAGMENT = /* glsl */ `
  void main() {
    gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
  }
`

/**
 * The material a surface's depth mask is drawn with.
 *
 * Opaque to three, so it writes depth and its pixels replace what is there,
 * alpha included - which is what cuts the hole. The canvas is premultiplied:
 * rgb is the reflection, added over the DOM, and alpha is how much of the DOM
 * to take away, `1 - shade`. A highlight also takes its own brightness away,
 * so it screens over the content rather than adding to it, and never clips.
 *
 * Only the softboxes are reflected. The key light is a direction with no size,
 * so in glass this smooth it came back as a burnt-out white dot in the middle
 * of a laptop's display; it still counts towards the shading of a print.
 */
export function createSurfaceMaterial(finish: SurfaceFinish): Material {
  if (finish === 'none') return new ShaderMaterial({ side: DoubleSide, fragmentShader: CLEAR_FRAGMENT })
  const { shaded, ...optics } = FINISHES[finish]
  const material = new MeshPhysicalMaterial({
    ...optics,
    // White, so the diffuse term is the light arriving; it is read for the
    // shade and never drawn. Black on a display, which has no use for it.
    color: shaded ? '#ffffff' : '#000000',
    side: DoubleSide,
    // A slow gradient reaches the page as two, rgb and alpha, rounded apart;
    // where one steps before the other the face shows faint stripes. Both are
    // dithered: rgb by three, alpha below.
    dithering: true,
  })
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <opaque_fragment>',
        `${shaded ? SHADE_GLSL : 'float surfaceShade = 1.0;'}
  outgoingLight = reflectedLight.indirectSpecular;
  #include <opaque_fragment>`
      )
      .replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
  float highlight = clamp(max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)), 0.0, 1.0);
  gl_FragColor.a = 1.0 - surfaceShade * (1.0 - highlight) + (rand(gl_FragCoord.yx) - 0.5) / 255.0;`
      )
  }
  material.customProgramCacheKey = () => `react-3d-mockups-surface-${shaded ? 'print' : 'display'}`
  return material
}
