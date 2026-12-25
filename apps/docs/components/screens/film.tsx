'use client'

import type { CSSProperties } from 'react'
import { usePrefersReducedMotion } from 'react-3d-mockups'
import { asset } from '@/lib/base-path.mjs'
import { SERIF } from './label-art'
import { FONT, RESEED_MS, useClockTick } from './swiss-art'

interface Shot {
  src: string
  /** Which part of the photograph the wide frame keeps, as an `object-position`. */
  frame: string
  /** How long it is held, in ticks of the clock the other live screens turn over on. */
  ticks: number
  /** What is said over it. */
  line?: string
}

/** The trailer, cut together from photographs the site already has. */
const SHOTS: readonly Shot[] = [
  { src: asset('/art/harbour.webp'), frame: '50% 84%', ticks: 2 },
  { src: asset('/art/coffee.webp'), frame: '50% 64%', ticks: 1, line: 'Coffee first. Then the weather.' },
  { src: asset('/art/island.webp'), frame: '50% 38%', ticks: 2, line: 'Nobody ends up out here by accident.' },
  { src: asset('/art/market.webp'), frame: '50% 60%', ticks: 1, line: 'Oranges mean the boat got in.' },
  { src: asset('/art/news-turtle.webp'), frame: '50% 10%', ticks: 1, line: 'And some mornings,' },
  { src: asset('/art/news-turtle.webp'), frame: '50% 88%', ticks: 1, line: 'you have company.' },
]

const TICKS = SHOTS.reduce((sum, { ticks }) => sum + ticks, 0)
/** The tick each shot starts on. */
const STARTS = SHOTS.map((_, i) => SHOTS.slice(0, i).reduce((sum, { ticks }) => sum + ticks, 0))

/** Where the film is: the tick, the shot on screen, and which showing this is. */
function useFilm() {
  const still = usePrefersReducedMotion()
  const clock = useClockTick()
  const tick = clock % TICKS
  return { still, clock, tick, showing: Math.floor(clock / TICKS), shot: STARTS.findLastIndex((start) => start <= tick) }
}

const FILL: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%' }

/**
 * The picture: a hard cut between shots, and a slow push in on each.
 *
 * Every shot stays mounted, so its photograph is decoded before it is cut to.
 */
function Picture({ shot, showing, still }: { shot: number; showing: number; still: boolean }) {
  return (
    <>
      <style>{'@keyframes film-push { from { transform: scale(1); } to { transform: scale(1.06); } }'}</style>
      {SHOTS.map(({ src, frame, ticks }, i) => (
        <img
          // A new key on each showing, so the push starts over with the film.
          key={`${i}-${i === shot ? showing : ''}`}
          src={src}
          alt=""
          draggable={false}
          style={{
            ...FILL,
            objectFit: 'cover',
            objectPosition: frame,
            visibility: i === shot ? 'visible' : 'hidden',
            animation: i === shot && !still ? `film-push ${ticks * RESEED_MS}ms linear both` : undefined,
          }}
        />
      ))}
    </>
  )
}

/** The film's name, set on the open water of its first shot. */
function Title({ show }: { show: boolean }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: '68.5cqw',
        bottom: '2.6cqw',
        fontFamily: SERIF,
        fontSize: '11cqw',
        fontWeight: 500,
        letterSpacing: '-0.035em',
        lineHeight: 0.84,
        color: '#fff4e2',
        visibility: show ? 'visible' : 'hidden',
      }}
    >
      Slack
      <br />
      Water
    </div>
  )
}

/** Half the loudness of the soundtrack at each of its samples, 0 to 1: a swell under every cut. */
const SOUND = Array.from({ length: 221 }, (_, i) => {
  const at = (i / 220) * TICKS
  const since = at - STARTS.filter((start) => start <= at).at(-1)!
  const swell = 0.28 + 0.72 * Math.exp(-since * 1.5)
  const grain = 0.62 + 0.38 * Math.sin(i * 2.4) * Math.sin(i * 0.73 + 1)
  return Math.min(1, swell * grain) * Math.min(1, i / 6, (220 - i) / 10)
})
const WAVE = `M${SOUND.map((v, i) => `${i} ${(50 - v * 46).toFixed(1)}`).join('L')}L${SOUND.map((v, i) => `${i} ${(50 + v * 46).toFixed(1)}`)
  .reverse()
  .join('L')}Z`

const EDGE = 1.6
/** How wide a tick of the film is on the timeline, in `cqw`. */
const TICK_WIDTH = (100 - EDGE * 2) / TICKS

/**
 * The film in the edit.
 *
 * The picture is a widescreen frame, 2.39 to 1, the full width of the
 * display. What a 16:9 screen has left under it is the timeline: each shot as
 * long as it is held, with the soundtrack below, and the playhead crossing a
 * cut as the picture does.
 */
export function SampleFilmEdit() {
  const { still, clock, tick, showing, shot } = useFilm()
  return (
    <div style={{ width: '100%', height: '100%', containerType: 'size' }}>
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', background: '#100f0e', color: '#f3ece1', fontFamily: FONT, userSelect: 'none' }}>
        <div style={{ position: 'relative', flex: 'none', width: '100%', aspectRatio: 2.39, overflow: 'hidden' }}>
          <Picture shot={shot} showing={showing} still={still} />
          <Title show={shot === 0} />
        </div>
        <div style={{ position: 'relative', flex: 1, minHeight: 0, margin: `0 ${EDGE}cqw`, display: 'flex', flexDirection: 'column' }}>
          <div style={{ position: 'relative', flex: 'none', height: '3cqw', fontSize: '1.25cqw', fontWeight: 500, color: '#a39a8d' }}>
            {[0, 5, 10, 15, 20].map((s) => (
              <span key={s} style={{ position: 'absolute', left: `${((s * 1000) / RESEED_MS) * TICK_WIDTH}cqw`, top: '1cqw', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
                {`0:${String(s).padStart(2, '0')}`}
              </span>
            ))}
          </div>
          <div style={{ flex: 'none', display: 'flex', height: '6.4cqw' }}>
            {SHOTS.map(({ src, frame, ticks }, i) => (
              <div key={frame + src} style={{ flex: `${ticks} 1 0`, minWidth: 0, padding: '0 0.12cqw' }}>
                <div style={{ display: 'flex', height: '100%', borderRadius: '0.5cqw', overflow: 'hidden', opacity: i === shot ? 1 : 0.62 }}>
                  {Array.from({ length: ticks }, (_, at) => (
                    <img key={at} src={src} alt="" draggable={false} style={{ flex: '1 1 0', minWidth: 0, height: '100%', objectFit: 'cover', objectPosition: frame }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{ flex: 1, minHeight: 0, margin: '0.5cqw 0.12cqw 1.3cqw', borderRadius: '0.5cqw', background: '#2b2013', overflow: 'hidden' }}>
            <svg viewBox="0 0 220 100" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: '100%' }} aria-hidden>
              <path d={WAVE} fill="#f2a344" />
            </svg>
          </div>
          <style>{`@keyframes film-run { to { transform: translateX(${TICK_WIDTH}cqw); } }`}</style>
          <div
            key={clock}
            style={{
              position: 'absolute',
              top: '1.9cqw',
              bottom: '0.7cqw',
              left: `${(tick + (still ? 0.5 : 0)) * TICK_WIDTH}cqw`,
              width: '0.24cqw',
              marginLeft: '-0.12cqw',
              borderRadius: '0.12cqw',
              background: '#fff',
              animation: still ? undefined : `film-run ${RESEED_MS}ms linear both`,
            }}
          >
            <span style={{ position: 'absolute', left: '50%', top: 0, width: '1.2cqw', height: '1.2cqw', borderRadius: '50%', background: '#fff', transform: 'translate(-50%, -30%)' }} />
          </div>
        </div>
      </div>
    </div>
  )
}

/** The film, finished and on television: the same cut, full screen and subtitled. */
export function SampleFilm() {
  const { still, showing, shot } = useFilm()
  const line = SHOTS[shot].line
  return (
    <div style={{ width: '100%', height: '100%', containerType: 'size', fontFamily: FONT, userSelect: 'none' }}>
      <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#000' }}>
        <Picture shot={shot} showing={showing} still={still} />
        <Title show={shot === 0} />
        {line ? (
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: '6cqh', textAlign: 'center' }}>
            <span style={{ display: 'inline-block', padding: '0.7cqw 1.3cqw', borderRadius: '0.6cqw', background: 'rgba(0, 0, 0, 0.72)', color: '#fff', fontSize: '2.9cqw', fontWeight: 500, letterSpacing: '-0.015em', lineHeight: 1.2 }}>
              {line}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  )
}
