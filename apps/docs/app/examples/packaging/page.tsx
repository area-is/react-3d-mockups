import type { Metadata } from 'next'
import { exampleMetadata } from '../_shared/metadata'
import { Packaging } from './packaging-client'

export const metadata: Metadata = exampleMetadata('packaging', {
  title: '3D box and packaging configurator in React',
  description:
    'Set a mailer box, folding carton or rigid box to the millimetre, choose the board and print, and see it in 3D. An example page built with react-3d-mockups.',
})

/**
 * A complete, isolated configurator built on the custom-size objects. The
 * spec that drives the geometry is in packaging-data.ts; the three models
 * it can become are in packaging-scenes.tsx.
 */
export default function PackagingExamplePage() {
  return <Packaging />
}
