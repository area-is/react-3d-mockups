import type { Metadata } from 'next'
import { exampleMetadata } from '../_shared/metadata'
import { Ledger } from './ledger-client'

export const metadata: Metadata = exampleMetadata('ledger', {
  title: 'Finance app on 3D devices: React example',
  description:
    'A finance app running on a 3D laptop, phone, watch and two foldables, all sharing one live React state. A complete example page built with react-3d-mockups.',
})

/**
 * A complete, isolated app-landing example whose hero composes three bare
 * devices into a single canvas. The technique is in ledger-scene.tsx (the
 * composition) and ledger-client.tsx (one state, every screen).
 */
export default function LedgerExamplePage() {
  return <Ledger />
}
