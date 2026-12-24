import type { Metadata } from 'next'
import { exampleMetadata } from '../_shared/metadata'
import { Atlas } from './atlas-client'

export const metadata: Metadata = exampleMetadata('atlas', {
  title: '3D magazine and book mockups: React example',
  description:
    "A travel quarterly's issue page with a 3D magazine, a hardback annual, a framed print and a notecard. An example page built with react-3d-mockups.",
})

/**
 * A complete, isolated editorial example built on bitmaps: the artwork
 * is three generated photographs placed as plain images (atlas-art.tsx),
 * and the page picks which one is the cover (atlas-client.tsx).
 */
export default function AtlasExamplePage() {
  return <Atlas />
}
