/**
 * The social cards: the picture a link to the site shows when it is shared, or
 * that a search engine may put beside a result. 1200×630 JPEGs in
 * public/social/:
 *
 *   site.jpg             the home page's, and every guide's
 *   <model id>.jpg       one per model, for its page
 *   example-<slug>.jpg   one per example: the page's own first screen
 *
 * A model's card is its docs page's own stage, so the model wears the artwork
 * a visitor finds it in, set beside its name.
 *
 *   npm run social-cards                   regenerate everything
 *   npm run social-cards -- --only=iphone  substring filter on the file name
 *   npm run social-cards -- --jobs=1       one page at a time (default 4)
 *
 * Expects the site on PORT (default 3000); pass --base to override. The
 * production build (`npm run build:next && npm start`) is several times faster
 * here than the dev server.
 */
import { chromium } from 'playwright'
import sharp from 'sharp'
import { mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { DEVICES, OBJECTS } from '../lib/mockup-catalog.mjs'
import { BASE_PATH } from '../lib/base-path.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const OUT = join(here, '..', 'public', 'social')
const HERO = join(here, '..', '..', '..', 'assets', 'hero.png')

const args = process.argv.slice(2)
const ONLY = args.find((a) => a.startsWith('--only='))?.slice(7)
const BASE =
  args.find((a) => a.startsWith('--base='))?.slice(7) ?? `http://localhost:${process.env.PORT ?? 3000}${BASE_PATH}`
const JOBS = Math.max(1, Number(args.find((a) => a.startsWith('--jobs='))?.slice(7) ?? 4))

const SIZE = { width: 1200, height: 630 }

/** Read from the list itself, which is TypeScript and so cannot be imported here. */
const SLUGS = [
  ...readFileSync(join(here, '..', 'components', 'site-examples.ts'), 'utf8').matchAll(/^ +example\('([\w-]+)'/gm),
].map((m) => m[1])

const save = (png, name) =>
  sharp(png).resize(SIZE.width, SIZE.height).jpeg({ quality: 82, mozjpeg: true }).toFile(join(OUT, `${name}.jpg`))

/**
 * The card's own type and colours, over whatever page it is made on: the
 * site's near-black, Inter, and its name at the top.
 */
const CARD_CSS = `
  .card { position: fixed; inset: 0; z-index: 2147483000; background: #08090c; color: #eef0f4;
    font-family: var(--font-inter), Inter, sans-serif; }
  .card-brand { position: absolute; left: 72px; top: 60px; display: flex; align-items: center; gap: 12px;
    font-size: 24px; font-weight: 600; letter-spacing: -0.01em; }
  .card-brand svg { width: 38px; height: 38px; }
  .card-title { position: absolute; margin: 0; font-weight: 700; letter-spacing: -0.035em; line-height: 1.04;
    text-wrap: balance; }
  .card-sub { display: block; margin-top: 20px; font-size: 32px; font-weight: 400; letter-spacing: -0.015em;
    line-height: 1.25; color: #9aa1ad; }
`

/** Draws the card's text over the page, and nothing where the model goes. */
function drawCard({ css, title, sub, titleStyle }) {
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  const card = document.createElement('div')
  card.className = 'card'
  const brand = document.createElement('div')
  brand.className = 'card-brand'
  const logo = document.querySelector('.brand-logo, #nd-sidebar svg, header svg')
  if (logo) brand.append(logo.cloneNode(true))
  brand.append('React 3D Mockups')
  const heading = document.createElement('p')
  heading.className = 'card-title'
  heading.style.cssText = titleStyle
  heading.append(title)
  if (sub) {
    const line = document.createElement('span')
    line.className = 'card-sub'
    line.append(sub)
    heading.append(line)
  }
  card.append(brand, heading)
  document.body.append(card)
}

async function imagesLoaded(page) {
  await page.waitForFunction(() => [...document.images].every((img) => img.complete || img.loading === 'lazy'), null, {
    timeout: 60_000,
  })
}

/**
 * How each kind of model is posed: how large its stage is - a phone or a
 * foldable fills the height the page gives it, a laptop has room to grow - and
 * how far it is turned, in pixels of drag. The explorer opens on most devices
 * nearly face on, which on a still says "screenshot", not "3D".
 */
const POSE = {
  Phones: { stage: [760, 650], drag: 70 },
  Foldables: { stage: [700, 600], drag: 0 },
  Packaging: { stage: [660, 570], drag: 0 },
  Tablets: { stage: [840, 740], drag: 60 },
  Wearables: { stage: [800, 700], drag: 60 },
  'Laptops and displays': { stage: [860, 760], drag: 60 },
}
const OBJECT_POSE = { stage: [780, 680], drag: 0 }

async function modelCard(page, model) {
  const {
    stage: [width, height],
    drag,
  } = POSE[model.category] ?? OBJECT_POSE
  await page.goto(`${BASE}${model.href}`, { waitUntil: 'load', timeout: 180_000 })
  // Mounted first, moved after: the scene starts when its stage is seen where
  // the page put it.
  const stage = page.locator('.mx-stage').first()
  await stage.locator('canvas').first().waitFor({ timeout: 30_000 })
  await page.evaluate(drawCard, {
    css: `${CARD_CSS}
      /* The stage, lifted out of the page onto the card. */
      .mx-stage[data-card] { position: fixed !important; inset: ${(SIZE.height - height) / 2}px ${(720 - width) / 2}px auto auto !important;
        width: ${width}px !important; height: ${height}px !important; z-index: 2147483001 !important; background: none !important;
        border: 0 !important; border-radius: 0 !important; }
      .mx-stage[data-card]::before, .mx-stage[data-card]::after { display: none !important; }
      /* Its zoom buttons. */
      .mx-stage[data-card] div:has(> button) { display: none !important; }`,
    title: model.label,
    sub: '3D mockup for React',
    titleStyle: `left: 72px; top: 50%; width: 440px; transform: translateY(-50%); font-size: ${model.label.length > 18 ? 58 : 72}px`,
  })
  await stage.evaluate((el) => {
    el.dataset.card = ''
    document.body.append(el)
  })
  // The finish of the model's thumbnail: a card a feed shrinks to a few
  // centimetres needs a body that stands off the dark.
  const finish = new URLSearchParams(model.shot).get('color')
  if (finish) {
    // The swatches carry the finish's name; its id is that name run together.
    await page.evaluate((id) => {
      const swatches = [...document.querySelectorAll('.mx-swatch')]
      swatches.find((el) => el.title.toLowerCase().replace(/[^a-z0-9]/g, '') === id)?.click()
    }, finish)
  }
  // The scene resizes to its new frame, its art loads, its shadows settle.
  await page.waitForTimeout(2500)
  if (drag) {
    const y = SIZE.height / 2
    await page.mouse.move(840, y)
    await page.mouse.down()
    await page.mouse.move(840 - drag, y, { steps: 6 })
    await page.mouse.up()
    await page.mouse.move(4, 4)
    await page.waitForTimeout(1500)
  }
  await imagesLoaded(page)
  await page.waitForTimeout(1000)
  await save(await page.screenshot({ timeout: 60_000 }), model.id)
}

async function exampleCard(page, slug) {
  await page.goto(`${BASE}/examples/${slug}`, { waitUntil: 'load', timeout: 180_000 })
  await page.waitForFunction(() => !document.querySelector('.ex-loading, .cp-loading, .ps-loading'), null, {
    timeout: 90_000,
  })
  await page.waitForTimeout(3500)
  await imagesLoaded(page)
  await page.waitForTimeout(1500)
  await save(await page.screenshot({ timeout: 60_000 }), `example-${slug}`)
}

async function siteCard(page) {
  await page.goto(BASE, { waitUntil: 'load', timeout: 180_000 })
  await page.evaluate(drawCard, {
    css: `${CARD_CSS} .card-hero { position: absolute; left: 0; bottom: 0; width: 1200px; }`,
    title: '3D mockups for React',
    titleStyle: 'left: 72px; top: 128px; width: 1056px; font-size: 68px',
  })
  await page.evaluate(async (src) => {
    const img = new Image()
    img.src = src
    img.className = 'card-hero'
    await img.decode()
    document.querySelector('.card').prepend(img)
  }, `data:image/png;base64,${readFileSync(HERO).toString('base64')}`)
  await save(await page.screenshot(), 'site')
}

const queue = [
  { name: 'site', draw: siteCard },
  ...[...DEVICES, ...OBJECTS].map((m) => ({ name: m.id, draw: (page) => modelCard(page, m) })),
  ...SLUGS.map((slug) => ({ name: `example-${slug}`, draw: (page) => exampleCard(page, slug) })),
].filter((job) => !ONLY || job.name.includes(ONLY))
const total = queue.length

mkdirSync(OUT, { recursive: true })
const failures = []
await Promise.all(
  Array.from({ length: Math.min(JOBS, total) }, async () => {
    // A browser each: every page in one browser renders through its one GPU
    // process, which under SwiftShader is the whole cost.
    const browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    })
    const context = await browser.newContext({ viewport: SIZE, reducedMotion: 'reduce', colorScheme: 'dark' })
    for (let job = queue.shift(); job; job = queue.shift()) {
      const page = await context.newPage()
      try {
        await job.draw(page)
        console.log(`  write  ${job.name}`)
      } catch (err) {
        failures.push(`${job.name}: ${String(err).split('\n')[0]}`)
        console.log(`  ERROR  ${job.name} - ${String(err).split('\n')[0]}`)
      }
      await page.close()
    }
    await browser.close()
  })
)

if (failures.length) {
  console.error(`\n${failures.length} card(s) failed:`)
  for (const f of failures) console.error(`  - ${f}`)
  process.exit(1)
}
console.log(`\n${total} card(s) written to public/social/.`)
