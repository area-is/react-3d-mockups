import { MeshPhysicalMaterial, type Scene, type WebGLRenderer } from 'three'

/**
 * A `MeshPhysicalMaterial` whose `envMapIntensity` works under a
 * `scene.environment`.
 *
 * three applies a material's `envMapIntensity` only to that material's OWN
 * `envMap`. A material lit by `scene.environment`, which is how the studio
 * (and any drei `<Environment>`) lights everything, takes
 * `scene.environmentIntensity` instead and the material's number is ignored,
 * silently: 0.2, 1 and 1.8 render the same pixel. Every per-part reflection
 * level in the models was set that way and none of them did anything, so a
 * lens bore, a tyre and a chrome bumper all took the studio at full strength.
 *
 * So the material claims the scene's environment as its own just before it is
 * drawn. It resolves to the same filtered map and the same program, so
 * nothing is uploaded or compiled twice; and it follows the scene, so a
 * caller's own `<Environment>`, its rotation and its intensity still apply.
 */
export class StudioPhysicalMaterial extends MeshPhysicalMaterial {
  /** `envMapIntensity` as it was set, before the scene's own intensity. */
  private declared = 1
  private applied = 1

  override onBeforeRender(_renderer: WebGLRenderer, scene: Scene): void {
    // Anything other than what this wrote last time was set by the caller.
    if (this.envMapIntensity !== this.applied) this.declared = this.envMapIntensity
    this.applied = this.envMapIntensity = this.declared * (scene.environmentIntensity ?? 1)
    this.envMap = scene.environment
    if (scene.environmentRotation) this.envMapRotation.copy(scene.environmentRotation)
  }
}
