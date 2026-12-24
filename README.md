<p align="center">
  <img src="assets/logo-stack-green.svg" alt="react-3d-mockups" width="128" height="128" />
</p>

<h1 align="center">react-3d-mockups</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/react-3d-mockups"><img src="https://img.shields.io/npm/v/react-3d-mockups.svg" alt="npm version" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT license" /></a>
  <a href="https://github.com/area-is/react-3d-mockups/actions/workflows/ci.yml"><img src="https://github.com/area-is/react-3d-mockups/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
</p>

<p align="center">
  <img src="assets/hero.png" alt="A laptop, a phone and a watch mockup, each screen showing the same budgeting app" width="820" />
</p>

<p align="center">
  <a href="https://area.is/react-3d-mockups/media/react-3d-mockups.mp4"><img src="assets/promo-poster.jpg" alt="Play the 38-second react-3d-mockups film" width="820" /></a>
  <br />
  <sub><a href="https://area.is/react-3d-mockups/media/react-3d-mockups.mp4"><b>▶ Watch the 38-second film</b></a> - every frame of it rendered with react-3d-mockups and <a href="examples/remotion">Remotion</a></sub>
</p>

**3D device mockups for React.** What you put on a device's screen is regular DOM,
positioned on the glass with CSS 3D transforms, so it keeps running: React state and
effects, video, iframes. The browser draws the text, so it stays sharp at any angle. By default the
screens don't take input: dragging rotates the model, and hardware in front of a
screen hides it pixel for pixel. An experimental prop, `experimentalScreenInput`,
lets them take clicks, scrolling and typing while hardware still covers them
([how it works](https://area.is/react-3d-mockups/docs/screen-content#experimental-screens-that-take-input)).

> **In active development.** The API may change over the next few weeks. Breaking changes
> are listed in the [changelog](CHANGELOG.md) with what to change; pin an exact version
> (`npm install --save-exact react-3d-mockups`) if you need it to stay put.

Built on [three.js](https://threejs.org) and
[react-three-fiber](https://github.com/pmndrs/react-three-fiber). Every model is
generated from code at runtime, so there are no 3D asset files to load or host. The
devices: the Galaxy S26 line, the Google Pixel 11 line, two foldable
generations (Z Fold 7 and Z Flip 7, the wide Z Fold 8, the Z Fold 8 Ultra and
Z Flip 8) and Apple's foldable iPhone Duo, the iPhone 17 family and the iPhone 18 Pros, MacBook Air,
Pro and Neo, the iPad and Galaxy Tab families, three Apple Watches (Series 11,
Series 12 and the titanium Ultra 4) and three Galaxy Watches (8, 9 and the
titanium Ultra 2) on full wristbands, a 27" desktop display, and Apple's HomeView
smart display on its tabletop hinge or wall-mounted. The objects
use the same API for their printable surfaces: books, magazines,
brochures, business cards, ID badges, credit cards (EMV chip, embossed number
and name), packaging (product box, mailer box, gable-top milk carton,
shopping bag),
custom-size panels and boxes at any millimeter dimensions, posters, vinyl
records, out-of-home formats (billboard, bus shelter, double-sided DOOH totem,
A-frame, roll-up banner, storefront), a TV in three designs from 32" to 98", and
wrap-ready vehicles (transit bus, cargo van, 53 ft semi trailer): 70 models in
all (45 devices, 25 objects).

```tsx
'use client'

import { GalaxyMockup } from 'react-3d-mockups'

export function Hero() {
  return (
    // The mockup fills its parent, so give the parent a height.
    <div style={{ height: 560 }}>
      <GalaxyMockup autoRotate float>
        {/* Any React node, iframe or video. */}
        <div
          style={{
            height: '100%',
            display: 'grid',
            placeItems: 'center',
            background: '#111',
            color: '#fff',
            fontSize: 32,
          }}
        >
          Hello
        </div>
      </GalaxyMockup>
    </div>
  )
}
```

**[Documentation and live demos →](https://area.is/react-3d-mockups)**
Every device and object has its own page with a live prop explorer.

## Monorepo layout

| Path | npm name | What it is |
| --- | --- | --- |
| [`packages/react`](packages/react) | `react-3d-mockups` | The published npm package - the whole library |
| [`apps/docs`](apps/docs) | - | Next.js docs & live demos site |
| [`examples/remotion`](examples/remotion) | - | Remotion project that renders mockups to video: the promo film, three campaign films and short looping clips. Not a workspace: it installs the package the way an app would |
| [`infra/apex`](infra/apex) | - | The stand-in Worker for the `area.is` apex (see [DEPLOYMENT.md](apps/docs/DEPLOYMENT.md)) |

Inside the package, `src/core` holds the specs, geometry math and screen/stage
behavior, depends on `three` and never imports React; the rest of `src` is the
react-three-fiber layer that renders it. Keeping the numbers out of the components is
what makes each mockup measurable and unit-testable without a renderer. See
[ARCHITECTURE.md](ARCHITECTURE.md) for the layering rule.

## Development

Uses npm workspaces. Node 22+ required (wrangler, concurrently and vitest all
floor there). This is the toolchain for working *on* the repo - the published
package declares no `engines` and runs in the browser.

```bash
npm install        # installs all workspaces + builds the package (prepare hook)
npm run dev        # package in watch mode + docs at http://localhost:3000
npm run build      # builds the package, then the docs site as a Worker bundle
npm run typecheck  # typechecks both workspaces
npm run test       # core unit tests (no DOM, no WebGL)
npm run devices:check  # the sizes and counts the docs quote, against the library
npm run size:check     # what importing each mockup costs, against the documented table
npm run docs:examples  # every tsx/ts block in the READMEs and docs, compiled against the package
npm run visual     # visual regression vs baselines (needs `npm run dev` running)
npm run bench      # performance behaviour vs budgets (needs a running site)
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for what each check catches; they overlap
less than they look.

## Releasing and deploying

- **The package** is published to npm from CI, through npm Trusted Publishing,
  whenever a version bump is merged to `main`; the tag and GitHub Release follow
  automatically. To cut one, run **Prepare a release** from the Actions tab (or
  `npm run release -- minor` locally) and merge the PR it opens. The details are
  in [CONTRIBUTING.md](CONTRIBUTING.md#releasing).
- **The docs site** runs on Cloudflare Workers (OpenNext), deployed by Workers
  Builds on push, and is served at a path on the apex. Everything about building,
  deploying and routing it - including the stand-in Worker for the `area.is` apex -
  is in [apps/docs/DEPLOYMENT.md](apps/docs/DEPLOYMENT.md).

## License

[MIT](LICENSE) © [Ye Joo Park](https://github.com/subwaymatch)
