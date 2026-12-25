'use client'

import type { CSSProperties } from 'react'
import { asset } from '@/lib/base-path.mjs'
import { Halftone, type HalftonePicture } from './halftone'
import { FONT, useClockTick } from './swiss-art'

/** Dots across each of the page's columns, left to right. */
const SCREENS = [2, 3, 5, 8, 13, 21]
/** How many ticks of the carousel's clock a project stays up: about five seconds. */
const TICKS_PER_PROJECT = 2

interface Project {
  client: string
  work: string
  ground: string
  text: string
  picture: HalftonePicture
}

/** The studio's clients are the other brands on this site's mockups. */
const PROJECTS: Project[] = [
  {
    client: 'Aperture Festival',
    work: 'Identity and campaign',
    ground: '#ffbcd2',
    text: '#38081a',
    picture: { src: asset('/art/performer.webp'), x: 0.68, y: 1.33, width: 0.72, mirrored: true, ink: '#f03a1f' },
  },
  {
    client: 'Northshore',
    work: 'Van livery',
    ground: '#d3ee9c',
    text: '#07301f',
    picture: { src: asset('/art/sample-monstera.webp'), x: 0.65, y: 0.56, width: 0.68, ink: '#0b8a4b' },
  },
  {
    client: 'Halden',
    work: 'Product launch',
    ground: '#bfd8ff',
    text: '#0b1246',
    picture: { src: asset('/art/halden-headphones.webp'), x: 0.67, y: 0.62, width: 0.62, ink: '#2b45f5' },
  },
  {
    client: 'Crumb & Co.',
    work: 'Shopfront and menus',
    ground: '#ffd9a0',
    text: '#3d1408',
    picture: { src: asset('/art/sample-croissant.webp'), x: 0.69, y: 0.46, width: 0.67, ink: '#e8500e' },
  },
  {
    client: 'Alcântara FC',
    work: 'Season campaign',
    ground: '#f4422c',
    text: '#fff3ea',
    picture: { src: asset('/art/player.webp'), x: 0.72, y: 1.37, width: 1, ink: '#4a0716' },
  },
  {
    client: 'Marigold & Moss',
    work: 'Packaging',
    ground: '#dccbff',
    text: '#220c47',
    picture: { src: asset('/art/marigold-bloom.webp'), x: 0.71, y: 0.62, width: 0.64, ink: '#7a2bea' },
  },
]

/**
 * Raster Studio's home page: one picture printed six ways.
 *
 * A raster is a grid and also a halftone screen, and here it is both. The
 * page is six columns, and the photograph runs across all of them through a
 * finer screen in each, from two dots a column to twenty-one. That is the
 * studio's claim, drawn: it holds up at any size.
 *
 * The index along the foot stands on the same six columns. The page moves
 * through it by itself, and every dot grows or shrinks into the next picture.
 */
export function SampleWebsite() {
  const current = Math.floor(useClockTick() / TICKS_PER_PROJECT) % PROJECTS.length
  const { ground, text, picture } = PROJECTS[current]!
  const small: CSSProperties = { fontSize: '1.3cqw', fontWeight: 500, letterSpacing: '-0.012em', lineHeight: 1.3 }
  const columns: CSSProperties = { display: 'grid', gridTemplateColumns: `repeat(${SCREENS.length}, minmax(0, 1fr))` }
  return (
    <div style={{ width: '100%', height: '100%', containerType: 'size' }}>
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: ground,
          color: text,
          transition: 'background-color 900ms ease, color 900ms ease',
          fontFamily: FONT,
          overflow: 'hidden',
          userSelect: 'none',
        }}
      >
        <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
          <div style={{ position: 'absolute', inset: 0 }}>
            <Halftone picture={picture} screens={SCREENS} />
          </div>
          {/* On the left, clear of the camera housing in the middle and of the picture. */}
          <div style={{ ...columns, position: 'relative', padding: '1.7cqw 0', alignItems: 'baseline' }}>
            <span style={{ paddingLeft: '1.6cqw', fontSize: '2.3cqw', fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1 }}>
              Raster Studio
            </span>
            <span style={{ ...small, paddingLeft: '1.6cqw', fontWeight: 650 }}>Work</span>
            <span style={{ ...small, paddingLeft: '1.6cqw', fontWeight: 650 }}>Contact</span>
          </div>
          <div
            style={{
              position: 'absolute',
              left: '1.3cqw',
              bottom: '2.4cqw',
              fontSize: '8.6cqw',
              fontWeight: 800,
              letterSpacing: '-0.06em',
              lineHeight: 0.86,
            }}
          >
            It holds up
            <br />
            at any size
          </div>
        </div>
        <div style={columns}>
          {PROJECTS.map(({ client, work }, i) => (
            <div key={client} style={{ position: 'relative', padding: '1.1cqw 0.8cqw 1.9cqw 1.6cqw', borderTop: '1px solid currentColor' }}>
              <span
                style={{
                  position: 'absolute',
                  inset: '0 0 auto 0',
                  height: '0.55cqw',
                  background: 'currentColor',
                  transformOrigin: 'left',
                  transform: `scaleX(${i === current ? 1 : 0})`,
                  transition: 'transform 600ms cubic-bezier(0.2, 0.7, 0.2, 1)',
                }}
              />
              <div style={{ ...small, fontSize: '1.6cqw', fontWeight: 700, letterSpacing: '-0.025em' }}>{client}</div>
              <div style={small}>{work}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
