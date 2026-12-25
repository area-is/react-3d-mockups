import { extend } from '@react-three/fiber'
import { StudioPhysicalMaterial } from './core/geometry/studio-material'

/**
 * `<meshPhysicalMaterial>` for a part that sets `envMapIntensity`, which the
 * stock material ignores here (see `StudioPhysicalMaterial`). Same props.
 * A part that leaves `envMapIntensity` alone has no use for it.
 */
export const StudioMaterial = extend(StudioPhysicalMaterial)
