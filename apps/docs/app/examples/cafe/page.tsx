import type { Metadata } from 'next'
import { exampleMetadata } from '../_shared/metadata'
import { Cafe } from './cafe-client'

export const metadata: Metadata = exampleMetadata('cafe', {
  title: '3D storefront and packaging: React example',
  description:
    'A coffee shop with a 3D storefront, pavement sign, oat-milk carton and loyalty card, repainted and opened from the page. An example built with react-3d-mockups.',
})

/**
 * A complete, isolated local-business example. The storefront's ten live
 * surfaces are dressed in cafe-scenes.tsx; the page's two controls reach
 * into them from cafe-client.tsx.
 */
export default function CafeExamplePage() {
  return <Cafe />
}
