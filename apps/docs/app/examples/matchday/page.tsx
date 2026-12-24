import type { Metadata } from 'next'
import { exampleMetadata } from '../_shared/metadata'
import { Matchday } from './matchday-client'

export const metadata: Metadata = exampleMetadata('matchday', {
  title: '3D bus wrap and TV broadcast: React example',
  description:
    "A football club's match day: a fully wrapped 3D team coach, a live broadcast on a TV and watch, and a season card. An example page built with react-3d-mockups.",
})

/**
 * A complete, isolated example with running state: a match clock the page
 * owns, shown on two devices at once. Objects are dressed in
 * matchday-art.tsx; the clock lives in matchday-client.tsx.
 */
export default function MatchdayExamplePage() {
  return <Matchday />
}
