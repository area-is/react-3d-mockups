/**
 * The light on a live surface. None of this shows in a type error: a mask that
 * stopped writing depth would leave a screen opaque, and an `envMapIntensity`
 * three ignores looks like a tuned material until someone measures it.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  Euler,
  MeshPhysicalMaterial,
  Scene,
  ShaderMaterial,
  Texture,
  type WebGLProgramParametersWithUniforms,
  type WebGLRenderer,
} from 'three'
import {
  createSurfaceMaterial,
  DISPLAY_GLASS,
  FACE_ON_SHADE,
  SHADE_FLOOR,
  surfaceShade,
  type SurfaceFinish,
} from '../screen/finish'
import { StudioPhysicalMaterial } from '../geometry/studio-material'
import { drawLightformer, STUDIO_LIGHTFORMERS } from '../stage/lights'

describe('surfaceShade', () => {
  it('draws a print square to the camera at its own colour, less a little headroom', () => {
    expect(surfaceShade(1)).toBeCloseTo(FACE_ON_SHADE)
    // The two halves of the curve meet there.
    expect(surfaceShade(0.9999)).toBeCloseTo(surfaceShade(1.0001), 3)
  })

  it('gets brighter with the light, and never clips or goes dark', () => {
    let last = 0
    for (let lit = 0; lit <= 4; lit += 0.05) {
      const shade = surfaceShade(lit)
      expect(shade).toBeGreaterThanOrEqual(last)
      expect(shade).toBeGreaterThanOrEqual(SHADE_FLOOR)
      expect(shade).toBeLessThan(1)
      last = shade
    }
  })

  it('separates the faces of a box under the studio rig', () => {
    // Relative to face-on: the lid, a side, the front, and the underside.
    const [lid, side, front, under] = [2.7, 1.33, 1, 0.45].map(surfaceShade)
    expect(lid!).toBeGreaterThan(side!)
    expect(side!).toBeGreaterThan(front!)
    expect(front! - under!).toBeGreaterThan(0.1)
  })
})

/** The shader as three hands it over, with the two chunks the finish hooks. */
function compile(material: MeshPhysicalMaterial) {
  const shader = { fragmentShader: '#include <opaque_fragment>\n#include <dithering_fragment>' } as WebGLProgramParametersWithUniforms
  material.onBeforeCompile(shader, null as unknown as WebGLRenderer)
  return shader.fragmentShader
}

describe('createSurfaceMaterial', () => {
  const LIT: SurfaceFinish[] = ['glass', 'antiglare', 'gloss', 'satin', 'matte']

  it.each([...LIT, 'none'] as const)('%s cuts the hole: opaque to three, so it writes depth and alpha', (finish) => {
    const material = createSurfaceMaterial(finish)
    expect(material.transparent).toBe(false)
    expect(material.depthWrite).toBe(true)
    material.dispose()
  })

  it("'none' only clears", () => {
    const material = createSurfaceMaterial('none') as ShaderMaterial
    expect(material).toBeInstanceOf(ShaderMaterial)
    expect(material.fragmentShader).toContain('vec4(0.0, 0.0, 0.0, 0.0)')
  })

  it('draws only the reflection, and shades prints but never displays', () => {
    for (const finish of LIT) {
      const shader = compile(createSurfaceMaterial(finish) as MeshPhysicalMaterial)
      expect(shader).toContain('outgoingLight = reflectedLight.indirectSpecular')
      expect(shader).toContain('gl_FragColor.a = 1.0 - surfaceShade')
      const display = finish === 'glass' || finish === 'antiglare'
      expect(shader.includes('float surfaceShade = 1.0;')).toBe(display)
    }
  })

  it('compiles one program for displays and one for prints', () => {
    const keys = LIT.map((finish) => createSurfaceMaterial(finish).customProgramCacheKey())
    expect(new Set(keys).size).toBe(2)
  })

  it('reflects the same off a display as off the glass around it', () => {
    const glass = createSurfaceMaterial('glass') as MeshPhysicalMaterial
    expect(glass.roughness).toBe(DISPLAY_GLASS.roughness)
    expect(glass.specularIntensity).toBe(DISPLAY_GLASS.specularIntensity)
  })
})

describe('StudioPhysicalMaterial', () => {
  const draw = (material: StudioPhysicalMaterial, scene: Scene) =>
    material.onBeforeRender(null as unknown as WebGLRenderer, scene)

  it('makes envMapIntensity work, by wearing the studio as its own map', () => {
    const scene = new Scene()
    scene.environment = new Texture()
    scene.environmentRotation = new Euler(0, 1, 0)
    scene.environmentIntensity = 0.5
    const material = new StudioPhysicalMaterial({ envMapIntensity: 0.6 })
    draw(material, scene)
    expect(material.envMap).toBe(scene.environment)
    expect(material.envMapRotation.y).toBeCloseTo(1)
    expect(material.envMapIntensity).toBeCloseTo(0.3)
    // A second frame does not dim it again, and a new setting is picked up.
    draw(material, scene)
    expect(material.envMapIntensity).toBeCloseTo(0.3)
    material.envMapIntensity = 1
    draw(material, scene)
    expect(material.envMapIntensity).toBeCloseTo(0.5)
  })
})

describe('the models', () => {
  // A plain material takes `envMapIntensity` without complaint and ignores it.
  it('only set envMapIntensity on a <StudioMaterial>', () => {
    const src = fileURLToPath(new URL('../../', import.meta.url))
    const offenders = readdirSync(src, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.tsx'))
      .flatMap((file) =>
        [...readFileSync(join(src, file), 'utf8').matchAll(/<mesh(?:Physical|Standard)Material\b[^>]*envMapIntensity/g)].map(() => file)
      )
    expect(offenders).toEqual([])
  })
})

describe('drawLightformer', () => {
  it('fades every former out to black at its edge, keeping its light', () => {
    for (const lf of STUDIO_LIGHTFORMERS) {
      const { scale, map } = drawLightformer(lf)
      const { data, width: n } = map!.image as { data: Uint16Array; width: number }
      const one = 0x3c00 // 1.0 as a half float
      // The corner is black; the middle is at full strength.
      expect(data[0]).toBeLessThan(one / 2)
      expect(data[((n / 2) * n + n / 2) * 4]).toBe(one)
      expect(scale[0]).toBeCloseTo(lf.scale[0] + lf.feather!)
    }
  })

  it('leaves a former with no feather alone', () => {
    expect(drawLightformer({ form: 'rect', intensity: 1, position: [0, 0, 0], scale: [2, 1, 1] })).toEqual({ scale: [2, 1, 1] })
  })
})
