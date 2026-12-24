import type { Metadata } from 'next'
import { exampleMetadata } from '../_shared/metadata'
import { Stationery } from './stationery-client'

export const metadata: Metadata = exampleMetadata('stationery', {
  title: '3D wedding invitations: React example',
  description:
    'Type two names and a date, and a 3D invitation, reply card, welcome sign and table plan typeset themselves. An example page built with react-3d-mockups.',
})

/**
 * A complete, isolated example built on text input: the words typed into
 * the form are the artwork. The pieces are in stationery-art.tsx and the
 * form that drives them in stationery-client.tsx.
 */
export default function StationeryExamplePage() {
  return <Stationery />
}
