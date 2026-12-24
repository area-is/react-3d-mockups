/**
 * Pictures of the example pages, two of each, written as WebP to
 * public/examples/:
 *
 *   <slug>.webp        the first screen, for the header's Examples menu
 *   <slug>-page.webp   the whole page, for the home page's Examples section,
 *                      which shows the first screen and scrolls down the rest
 *
 * Twelve names in a menu - Ledger, Atlas, Fleet - say little about what each
 * one shows; a glimpse of the page says it at once. Both shots are the example
 * as a visitor lands on it, 1280 wide.
 *
 *   npm run example-thumbs                  regenerate all twelve
 *   npm run example-thumbs -- --only=cafe   substring filter on the slug
 *   npm run example-thumbs -- --jobs=1      one page at a time (default 3)
 *
 * Expects the docs dev server on PORT (default 3000); pass --base to override.
 */
import { chromium } from 'playwright'
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { BASE_PATH } from '../lib/base-path.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const OUT = join(here, '..', 'public', 'examples')

/** Kept in step with components/site-examples.ts, which a node script cannot import. */
const SLUGS = [
  'ledger',
  'stream',
  'arcade',
  'ambient',
  'print-shop',
  'packaging',
  'stationery',
  'atlas',
  'campaign',
  'cafe',
  'fleet',
  'matchday',
]

const args = process.argv.slice(2)
const ONLY = args.find((a) => a.startsWith('--only='))?.slice(7)
const BASE =
  args.find((a) => a.startsWith('--base='))?.slice(7) ?? `http://localhost:${process.env.PORT ?? 3000}${BASE_PATH}`

const JOBS = Math.max(1, Number(args.find((a) => a.startsWith('--jobs='))?.slice(7) ?? 3))

/** The window a visitor lands in, and the shape both pictures are framed to. */
const VIEWPORT = { width: 1280, height: 800 }
/** Width of the whole-page still: twice its column on the home page. */
const PAGE_WIDTH = 640

mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})

/**
 * Hold until every scene near the viewport has built and every picture on the
 * page and its mockups has loaded. A scene shows a placeholder until it is
 * there, which is the first signal; its art is requested only once its screens
 * mount, so the pictures are asked about after a beat, not before. The rest of
 * the wait is for the shadows to settle under SwiftShader.
 */
async function settle(page, ms) {
  await page.waitForFunction(() => !document.querySelector('.ex-loading, .cp-loading, .ps-loading'), null, {
    timeout: 90_000,
  })
  await page.waitForTimeout(ms)
  await page.waitForFunction(() => [...document.images].every((img) => img.complete), null, { timeout: 90_000 })
  await page.waitForTimeout(1500)
}

/**
 * Make the window as tall as the page. One shot of everything at once, not a
 * scroll stitched together: the mockups float and the patterns redraw, so two
 * slices of one object would not meet. And not Playwright's `fullPage`, which
 * leaves the scenes below the fold unmounted. A taller window can lengthen the
 * page a little - stages are a share of its height, up to a cap - hence the loop.
 */
async function openUp(page) {
  let height = VIEWPORT.height
  for (let i = 0; i < 5; i++) {
    const wanted = await page.evaluate(() => document.querySelector('main').getBoundingClientRect().height)
    if (Math.abs(wanted - height) < 1) break
    height = Math.ceil(wanted)
    await page.setViewportSize({ width: VIEWPORT.width, height })
    await page.waitForTimeout(400)
  }
}

const failures = []

async function shoot(slug) {
  const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1 })
  const page = await context.newPage()
  try {
    await page.goto(`${BASE}/examples/${slug}`, { waitUntil: 'load', timeout: 180_000 })
    // `nextjs-portal` is the dev server's badge, which would otherwise sit in
    // the corner of every thumbnail generated against `npm run dev`.
    await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' })
    await settle(page, 6000)
    const first = await page.screenshot({ timeout: 60_000 })
    // Three times the size the menu shows them at (see `.nav-menu-thumb`), so
    // they stay sharp on a high-density screen.
    const thumb = await sharp(first)
      .resize(192, 120)
      .webp({ quality: 72, effort: 6 })
      .toFile(join(OUT, `${slug}.webp`))

    await openUp(page)
    await settle(page, 7000)
    const whole = await page.screenshot({ timeout: 90_000 })
    const still = await sharp(whole)
      .resize({ width: PAGE_WIDTH })
      .webp({ quality: 74, effort: 6 })
      .toFile(join(OUT, `${slug}-page.webp`))
    const kb = (info) => `${(info.size / 1024).toFixed(1)} KB`
    console.log(`  write  ${slug}  menu ${kb(thumb)}, page ${still.width}x${still.height} ${kb(still)}`)
  } catch (err) {
    failures.push(`${slug}: ${String(err).split('\n')[0]}`)
    console.log(`  ERROR  ${slug} - ${String(err).split('\n')[0]}`)
  } finally {
    await context.close()
  }
}

const queue = SLUGS.filter((s) => !ONLY || s.includes(ONLY))
await Promise.all(
  Array.from({ length: Math.min(JOBS, queue.length) }, async () => {
    for (let slug = queue.shift(); slug; slug = queue.shift()) await shoot(slug)
  })
)

await browser.close()
if (failures.length) {
  console.error(`\n${failures.length} failed:\n  ${failures.join('\n  ')}`)
  process.exit(1)
}
