import type { Metadata } from 'next'
import { exampleMetadata } from '../_shared/metadata'
import { Arcade } from './arcade-client'

export const metadata: Metadata = exampleMetadata('arcade', {
  title: 'Live game on a 3D TV: React example',
  description:
    'An indie game launch page: a canvas game runs live on a 3D TV and phone, beside a boxed edition and a vinyl record. An example built with react-3d-mockups.',
})

/**
 * A complete, isolated example whose screens run a frame loop of their
 * own: the game is in moth-game.tsx, the packaging in arcade-art.tsx.
 */
export default function ArcadeExamplePage() {
  return <Arcade />
}
