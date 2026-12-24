import type { Metadata } from 'next'
import { exampleMetadata } from '../_shared/metadata'
import { Fleet } from './fleet-client'

export const metadata: Metadata = exampleMetadata('fleet', {
  title: '3D van and truck livery: React example',
  description:
    'One livery on a 3D semi trailer, a van, a shipping box and a tracking app, with the wrap and colours switched live. An example page built with react-3d-mockups.',
})

/**
 * A complete, isolated B2B example built around the vehicle wraps. The
 * livery is one component (fleet-art.tsx) and the page's two controls
 * change every vehicle at once (fleet-client.tsx).
 */
export default function FleetExamplePage() {
  return <Fleet />
}
