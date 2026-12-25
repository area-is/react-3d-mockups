'use client'

import type { CSSProperties, ReactNode } from 'react'
import { useSurfaceOptional } from 'react-3d-mockups'
import { damier, gyre, halftone, ortho } from 'tabbied/patterns'
import { FONT, Pattern } from './swiss-art'
import { Photo } from './label-art'
import { asset } from '@/lib/base-path.mjs'

/**
 * Three of the device screens carry a real product rather than a poster: a
 * watch face laid out for a round display, a studio's website on the laptop,
 * and a digital newspaper across the Fold's two pages. They are ordinary
 * React components - which is the point of a live DOM screen - and the
 * newspaper's photographs are generated (see `/art/news-*.webp`).
 *
 * No headings or landmarks, in these or any of the screen art: every tag here
 * lands in the host page's DOM. Set as `<h1>`/`<article>`/`<nav>`, the laptop's
 * headline became a second `<h1>` on the home page and the newspaper its main
 * `<article>` - for crawlers and reader modes, which the library's
 * `aria-hidden` on the screen does not reach. The type is all inline-styled,
 * so plain `div`s set identically.
 */

/* ------------------------------------------------------------------ */
/*  Galaxy Watch                                                       */
/* ------------------------------------------------------------------ */

/**
 * A watch face for a round display: activity rings around the rim, the time
 * dead centre, the date above it and three complications below. Everything
 * sits inside the inscribed circle - a 240 px dial has no corners, so nothing
 * is set where a corner would be. Measurements are in `cqw` against the dial.
 */
export function WatchFace() {
  const rings = [
    { r: 44, pct: 0.72, color: '#3ddc84' },
    { r: 39, pct: 0.46, color: '#5ec8ff' },
    { r: 34, pct: 0.88, color: '#ff6b8b' },
  ]
  const stat = (value: string, label: string, color: string) => (
    <div key={label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1 }}>
      <span style={{ fontSize: '6cqw', fontWeight: 700, color, letterSpacing: '-0.02em' }}>{value}</span>
      <span style={{ fontSize: '3.2cqw', fontWeight: 600, letterSpacing: '-0.01em', opacity: 0.6, marginTop: '1.4cqw' }}>{label}</span>
    </div>
  )
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        containerType: 'size',
        position: 'relative',
        background: '#000000',
        color: '#ffffff',
        fontFamily: FONT,
        borderRadius: '50%',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      <style>{`@keyframes watch-ring-in { from { stroke-dashoffset: var(--c); } }`}</style>
      <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', transform: 'rotate(-90deg)' }} aria-hidden>
        {rings.map(({ r, pct, color }) => {
          const c = 2 * Math.PI * r
          return (
            <g key={r}>
              <circle cx={50} cy={50} r={r} fill="none" stroke={color} strokeOpacity={0.2} strokeWidth={3.6} />
              <circle
                cx={50}
                cy={50}
                r={r}
                fill="none"
                stroke={color}
                strokeWidth={3.6}
                strokeLinecap="round"
                strokeDasharray={c}
                strokeDashoffset={c * (1 - pct)}
                style={{ ['--c' as string]: c, animation: 'watch-ring-in 1.4s cubic-bezier(0.2, 0.7, 0.2, 1) both' }}
              />
            </g>
          )
        })}
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        <span style={{ fontSize: '4.4cqw', fontWeight: 600, letterSpacing: '-0.01em', opacity: 0.65 }}>Mon 14</span>
        <span style={{ fontSize: '21cqw', fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.95, marginTop: '1cqw' }}>9:41</span>
        <div style={{ display: 'flex', gap: '6cqw', marginTop: '4.5cqw' }}>
          {stat('72', 'BPM', '#ff6b8b')}
          {stat('6,842', 'STEPS', '#3ddc84')}
          {stat('68°', 'SUNNY', '#5ec8ff')}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  MacBook Air                                                        */
/* ------------------------------------------------------------------ */

const SITE_INK = '#141414'
const SITE_PAPER = '#f4f2ec'
const SITE_ACCENT = '#e1341e'
const SITE_MUTED = '#6b6963'

/**
 * A design studio's website: a strict grid, one typeface set tight, one
 * accent, and the studio's generative pieces doing the work photography
 * would. The hero pattern is live - it reseeds itself - because this is a
 * screen and the page is here to say so.
 */
export function SampleWebsite() {
  const cards: [typeof damier, string, string, string, string, string][] = [
    [damier, 'kunsthalle', 'Kunsthalle Basel', 'Identity system · 2026', '#e6f0ee', '#0f8b8d'],
    [ortho, 'meridian', 'Meridian Transit', 'Wayfinding · 2025', '#f1e6d8', '#ff6a1a'],
    [halftone, 'niggli', 'Verlag Niggli', 'Editorial design · 2025', '#e9e4f2', '#5b3fa0'],
  ]
  const link: CSSProperties = { fontSize: 15, fontWeight: 600, letterSpacing: '-0.01em' }
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        background: SITE_PAPER,
        color: SITE_INK,
        fontFamily: FONT,
        letterSpacing: '-0.015em',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '22px 48px',
          borderBottom: `1px solid ${SITE_INK}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontWeight: 700, fontSize: 19, letterSpacing: '-0.035em' }}>
          <span style={{ width: 14, height: 14, background: SITE_ACCENT, display: 'inline-block' }} />
          Raster Studio
        </div>
        <div style={{ display: 'flex', gap: 34, fontSize: 15, fontWeight: 500 }}>
          <span style={{ borderBottom: `2px solid ${SITE_INK}`, paddingBottom: 2 }}>Work</span>
          <span>Studio</span>
          <span>Journal</span>
          <span>Contact</span>
        </div>
        <span
          style={{
            background: SITE_INK,
            color: SITE_PAPER,
            fontSize: 14,
            fontWeight: 600,
            padding: '9px 16px',
            borderRadius: 999,
          }}
        >
          Start a project →
        </span>
      </div>

      <section style={{ display: 'grid', gridTemplateColumns: '7fr 5fr', gap: 48, padding: '52px 48px 40px' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'baseline', fontSize: 13, fontWeight: 600, letterSpacing: '-0.01em' }}>
            <span style={{ color: SITE_ACCENT }}>01</span>
            <span style={{ color: SITE_MUTED }}>Design studio · Zürich — Lisbon</span>
          </div>
          <div style={{ margin: '22px 0 24px', fontSize: 76, lineHeight: 0.97, fontWeight: 700, letterSpacing: '-0.045em', color: SITE_INK }}>
            Systems that make good work inevitable.
          </div>
          <p style={{ margin: 0, maxWidth: 540, fontSize: 19, lineHeight: 1.45, color: '#3a3833' }}>
            We design identities, interfaces and the grids underneath them, for teams who would rather ship one
            coherent thing than a hundred clever ones.
          </p>
          <div style={{ marginTop: 'auto', display: 'flex', gap: 28, paddingTop: 24 }}>
            <span style={link}>Selected work →</span>
            <span style={{ ...link, color: SITE_MUTED }}>How we work →</span>
          </div>
        </div>
        <div style={{ position: 'relative', borderRadius: 6, overflow: 'hidden', background: SITE_INK, minHeight: 300 }}>
          <div style={{ position: 'absolute', inset: 0 }}>
            <Pattern pattern={gyre} live palette={[SITE_INK, SITE_PAPER, SITE_ACCENT]} grid="6x9" />
          </div>
          <span
            style={{
              position: 'absolute',
              left: 16,
              bottom: 14,
              color: SITE_PAPER,
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: '-0.01em',
              opacity: 0.85,
            }}
          >
            Fig. 01 — Rotation study
          </span>
        </div>
      </section>

      <section style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, padding: '0 48px' }}>
        {cards.map(([pattern, seed, title, meta, ground, accent]) => (
          <div key={seed} style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
            <div style={{ flex: 1, minHeight: 0, borderRadius: 6, overflow: 'hidden', background: ground }}>
              <Pattern pattern={pattern} seed={`raster-${seed}`} palette={[ground, SITE_INK, accent]} grid="4x6" />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 14 }}>
              <strong style={{ fontWeight: 600 }}>{title}</strong>
              <span style={{ color: SITE_MUTED }}>{meta}</span>
            </div>
          </div>
        ))}
      </section>

      <footer style={{ display: 'flex', justifyContent: 'space-between', padding: '22px 48px 24px', fontSize: 13, color: SITE_MUTED }}>
        <span>© 2026 Raster Studio · Zürich — Lisbon</span>
        <span>Instagram · Are.na · Newsletter</span>
      </footer>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  The Meridian, on the foldables                                     */
/* ------------------------------------------------------------------ */

/**
 * Two inks. Each half of the paper is printed in one on a ground of the
 * other, so the spread inverts at the crease.
 */
const DAY = '#ffcb2e'
const NIGHT = '#12163a'

type Half = 'day' | 'night'

const HALVES: Record<Half, { ground: string; ink: string; text: string; quiet: string; rule: string; sky: string }> = {
  day: { ground: DAY, ink: NIGHT, text: NIGHT, quiet: '#4a4433', rule: 'rgba(18, 22, 58, 0.28)', sky: '#f3b50c' },
  night: { ground: NIGHT, ink: DAY, text: '#f3f2fb', quiet: '#b4b8dc', rule: 'rgba(180, 184, 220, 0.3)', sky: '#252c66' },
}

/**
 * The longitude the sun is setting on as this edition goes out, 13:41 UTC in
 * mid-September. It is where the crease falls: the half of the world west of it is in daylight.
 */
const SUNSET = 63.5

interface Story {
  /** Degrees east; west is negative. Its place in the paper follows from this. */
  longitude: number
  time: string
  title: string
  standfirst?: string
  photo?: string
  position?: string
}

const TRAM: Story = {
  longitude: -75,
  time: '9:41 am',
  title: 'Twelve years on, the tram is here',
  standfirst: 'The Green Line carried 41,000 people on its first morning, twice what the city had planned for. Rides are free until October.',
  photo: asset('/art/news-lead.webp'),
  position: '50% 62%',
}

const CYCLING: Story = {
  longitude: 7,
  time: '3:41 pm',
  title: 'Five riders break clear on the Col de Vars',
  standfirst: 'Marchetti leads them over the top with 18\u00a0km left.',
  photo: asset('/art/news-cycling.webp'),
  position: '78% 50%',
}

const TURTLES: Story = {
  longitude: 73,
  time: '7:11 pm',
  title: 'The last rescued turtles make the evening tide',
  standfirst: 'Volunteers on the Konkan coast walked them down at sunset.',
  photo: asset('/art/news-turtle.webp'),
  position: '50% 100%',
}

const QUARTET: Story = {
  longitude: 140,
  time: '10:41 pm',
  title: 'A third encore for the Aldous Quartet',
  standfirst: 'It was meant to be the last concert after thirty years. Nobody has left.',
  photo: asset('/art/news-quartet.webp'),
  // Below the windows: it is late in Tokyo, and the photograph has sun in them.
  position: '50% 54%',
}

const LATE: Story[] = [
  { longitude: 175, time: '1:41 am', title: 'Auckland’s bakers are already in Wednesday' },
  { longitude: -155, time: '3:41 am', title: 'Mauna Kea counts a comet’s second tail' },
]

const meridian = (longitude: number) => `${Math.abs(longitude)}° ${longitude < 0 ? 'W' : 'E'}`

/**
 * Degrees past sunset, -180 to 180. Half the world is always in daylight, so
 * each half of the paper is exactly half of it, and this places a story on one.
 */
const pastSunset = (longitude: number) => ((((longitude - SUNSET + 180) % 360) + 360) % 360) - 180

/** Below this width (CSS px) the paper is a phone's: one column, not two pages. */
const TWO_PAGES = 560
/** Below this height an open display drops the small photographs and the late stories. */
const TALL = 850

/**
 * The Meridian, a newspaper that goes to press once, everywhere at once.
 *
 * Open, the crease is the line the sun is setting on. The left page is the
 * half of the world in daylight and the right page the half in the dark, in
 * the same two inks swapped over, and the masthead breaks across it four
 * letters a side. Below that is the sun's height at every longitude, crossing
 * the horizon at the crease, and the stories run from west to east.
 * Shut, it is one column on the cover display, and night falls part way down.
 */
export function Newspaper() {
  // Off a device (the docs render it flat too) there is no surface: two pages.
  const surface = useSurfaceOptional()
  const pages = (surface?.width ?? Infinity) >= TWO_PAGES
  const tall = (surface?.height ?? Infinity) >= TALL
  const night = [TURTLES, QUARTET, ...(tall ? LATE : [])]
  return (
    <div
      style={{
        // Sizes are in cqw and cqh, against this box.
        containerType: 'size',
        width: '100%',
        height: '100%',
        // Behind the status bar, which has one ink for its whole width.
        background: DAY,
        fontFamily: FONT,
        fontVariantNumeric: 'tabular-nums',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      <div
        style={{
          boxSizing: 'border-box',
          width: '100%',
          height: '100%',
          // The band the system's bar occupies. `0px` off a device.
          paddingTop: 'var(--mockup-safe-area-top, 0px)',
          display: 'grid',
          gridTemplateColumns: pages ? 'minmax(0, 1fr) minmax(0, 1fr)' : 'minmax(0, 1fr)',
          gridTemplateRows: pages ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) auto',
        }}
      >
        {pages ? (
          <>
            <Page half="day">
              <Masthead half="day" />
              <Sun half="day" stories={[TRAM, CYCLING]} />
              <Lead story={TRAM} half="day" />
              <Brief story={CYCLING} half="day" thumb={tall} />
            </Page>
            <Page half="night">
              <Masthead half="night" />
              <Sun half="night" stories={night} />
              <Brief story={TURTLES} half="night" thumb={tall} first />
              <Lead story={QUARTET} half="night" />
              {tall && (
                <div style={{ flex: 'none', display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 18, margin: `0 ${MARGIN}px` }}>
                  {LATE.map((story) => (
                    <Brief key={story.title} story={story} half="night" margin={0} />
                  ))}
                </div>
              )}
            </Page>
          </>
        ) : (
          <>
            <Page half="day">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                <Masthead half="day" pages={false} />
                <Masthead half="night" pages={false} />
              </div>
              <Lead story={TRAM} half="day" />
            </Page>
            <Page half="night">
              <Brief story={TURTLES} half="night" thumb first />
              <Brief story={QUARTET} half="night" />
            </Page>
          </>
        )}
      </div>
    </div>
  )
}

/** Clear space either side of a page's text. */
const MARGIN = 20

function Page({ half, children }: { half: Half; children: ReactNode }) {
  const { ground, text } = HALVES[half]
  return (
    <div style={{ background: ground, color: text, minWidth: 0, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {children}
    </div>
  )
}

/**
 * Half of the name, set hard against the crease: "Meri" and "dian" are the
 * same width to within a few units, so the word straddles it evenly. The
 * article and the date sit in the space over the short letters.
 */
function Masthead({ half, pages = true }: { half: Half; pages?: boolean }) {
  const day = half === 'day'
  // On one page the whole name is on the day's ground, so in one ink.
  const ink = pages ? HALVES[half].ink : NIGHT
  return (
    <div style={{ flex: 'none', display: 'flex', justifyContent: day ? 'flex-end' : 'flex-start', color: ink, whiteSpace: 'nowrap' }}>
      <div style={{ position: 'relative', fontSize: `min(${pages ? 25.1 : 24}cqw, 25cqh)`, fontWeight: 800, lineHeight: 0.92, letterSpacing: '-0.055em', padding: day ? '0 0.015em 0 0' : '0 0 0 0.015em' }}>
        {day ? 'Meri' : 'dian'}
        <div style={{ position: 'absolute', top: '0.5em', left: day ? '5.95em' : '5.7em', fontSize: '0.15em', fontWeight: 650, lineHeight: 1, letterSpacing: '-0.035em' }}>
          {day ? 'The' : 'Tue Sep 15'}
        </div>
      </div>
    </div>
  )
}

/**
 * The sun's height above the horizon at each of a page's 180 degrees, with
 * the page's stories on it: a hump by day, standing on whatever comes
 * next, and by night a trough hung from the same line across the crease.
 */
function Sun({ half, stories }: { half: Half; stories: Story[] }) {
  const { ink, quiet, sky } = HALVES[half]
  const day = half === 'day'
  const height = 'min(8cqh, 64px)'
  // Percent of the way from the horizon to the box's far edge.
  const lift = (along: number) => 94 * Math.sin(Math.PI * along)
  const y = (along: number) => (day ? 100 - lift(along) : lift(along))
  const curve = Array.from({ length: 61 }, (_, i) => `${i * 3} ${y(i / 60).toFixed(2)}`).join('L')
  return (
    <div style={{ flex: 'none', position: 'relative', height, ...(day ? {} : { marginTop: height }) }}>
      <svg viewBox="0 0 180 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
        <path d={`M${curve}`} fill={sky} stroke={ink} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      </svg>
      {stories.map(({ longitude }) => {
        const along = ((pastSunset(longitude) + 180) % 180) / 180
        return (
          <div key={longitude} style={{ position: 'absolute', left: `${along * 100}%`, top: `${y(along)}%`, width: 0, height: 0 }}>
            <div style={{ position: 'absolute', width: 10, height: 10, left: -5, top: -5, borderRadius: '50%', background: ink }} />
            <div style={{ position: 'absolute', left: 0, [day ? 'top' : 'bottom']: 10, transform: 'translateX(-50%)', fontSize: 12, fontWeight: 600, lineHeight: 1, letterSpacing: '-0.01em', color: quiet, whiteSpace: 'nowrap' }}>
              {meridian(longitude)}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/** Where a story is, and what time it is there. */
function Dateline({ story, half }: { story: Story; half: Half }) {
  const { ink, quiet } = HALVES[half]
  return (
    <div style={{ display: 'flex', gap: 8, fontSize: 13, lineHeight: 1, letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>
      <span style={{ fontWeight: 700, color: ink }}>{meridian(story.longitude)}</span>
      <span style={{ color: quiet }}>{story.time}</span>
    </div>
  )
}

/** The page's main story. Its photograph takes whatever height is left over. */
function Lead({ story, half }: { story: Story; half: Half }) {
  return (
    <div style={{ flex: '1 1 0', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: '1 1 0', minHeight: 0 }}>
        <Photo src={story.photo!} position={story.position} />
      </div>
      <div style={{ flex: 'none', padding: `14px ${MARGIN}px 16px` }}>
        <Dateline story={story} half={half} />
        <div style={{ fontWeight: 700, fontSize: half === 'day' ? 34 : 26, lineHeight: 1.04, letterSpacing: '-0.035em', margin: '9px 0 0', textWrap: 'balance' }}>{story.title}</div>
        <div style={{ fontSize: 14, lineHeight: 1.4, letterSpacing: '-0.01em', margin: '8px 0 0', color: HALVES[half].quiet, textWrap: 'pretty' }}>{story.standfirst}</div>
      </div>
    </div>
  )
}

/** A shorter story: a line or two, with a photograph if there is room for one. */
function Brief({
  story,
  half,
  thumb = false,
  first = false,
  margin = MARGIN,
}: {
  story: Story
  half: Half
  thumb?: boolean
  /** Straight under the masthead or a change of ground, which already divides it. */
  first?: boolean
  margin?: number
}) {
  const { rule, quiet } = HALVES[half]
  return (
    <div style={{ flex: 'none', display: 'flex', gap: 14, margin: `0 ${margin}px`, padding: '13px 0 16px', borderTop: first ? undefined : `1px solid ${rule}` }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <Dateline story={story} half={half} />
        <div style={{ fontWeight: 650, fontSize: 19, lineHeight: 1.14, letterSpacing: '-0.025em', marginTop: 7, textWrap: 'balance' }}>{story.title}</div>
        {thumb && story.standfirst && <div style={{ fontSize: 13, lineHeight: 1.4, letterSpacing: '-0.01em', marginTop: 6, color: quiet }}>{story.standfirst}</div>}
      </div>
      {thumb && story.photo && (
        <div style={{ flex: 'none', width: 104, height: 104 }}>
          <Photo src={story.photo} position={story.position} />
        </div>
      )}
    </div>
  )
}
