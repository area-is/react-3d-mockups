import type { Metadata } from 'next'
import { exampleMetadata } from '../_shared/metadata'
import { PrintShop } from './print-shop-client'

export const metadata: Metadata = exampleMetadata('print-shop', {
  title: '3D poster configurator: React example',
  description:
    'A print shop whose controls redraw a poster inside a 3D frame as you change the design, inks, size and frame. An example page built with react-3d-mockups.',
})

/**
 * A complete, isolated product-configurator example: a fictional print shop
 * where the page's own controls - design, ink set, size, frame, mat, seed -
 * rewrite the sheet inside a 3D poster frame as they are clicked. The
 * point is that the surface is live DOM: see print-shop-art.tsx for the
 * artwork and print-shop-client.tsx for the state that drives every scene.
 */
export default function PrintShopExamplePage() {
  return <PrintShop />
}
