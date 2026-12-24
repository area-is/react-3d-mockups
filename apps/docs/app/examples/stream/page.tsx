import type { Metadata } from 'next'
import { exampleMetadata } from '../_shared/metadata'
import { Stream } from './stream-client'

export const metadata: Metadata = exampleMetadata('stream', {
  title: 'Streaming app on a 3D TV: React example',
  description:
    'A streaming service on a 3D 65-inch TV, a Galaxy Z Fold, a Z Flip and an iPad, all following the title you pick. An example page built with react-3d-mockups.',
})

/**
 * A complete, isolated entertainment example: one featured title, four
 * screens. The screens are in stream-art.tsx and the state that drives
 * them in stream-client.tsx.
 */
export default function StreamExamplePage() {
  return <Stream />
}
