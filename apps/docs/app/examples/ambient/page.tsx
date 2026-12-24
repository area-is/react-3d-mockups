import type { Metadata } from 'next'
import { exampleMetadata } from '../_shared/metadata'
import { Ambient } from './ambient-client'

export const metadata: Metadata = exampleMetadata('ambient', {
  title: 'Generative art on 3D screens: React example',
  description:
    'Generative art on a 3D Frame TV, Studio Display, tablet and Apple Watch, all redrawing together as you change it. An example page built with react-3d-mockups.',
})

/**
 * A complete, isolated example built on live surfaces: four screens
 * redrawing a generative channel from one clock. The screens are in
 * ambient-art.tsx; the channel, bezel and matte come from ambient-client.tsx.
 */
export default function AmbientExamplePage() {
  return <Ambient />
}
