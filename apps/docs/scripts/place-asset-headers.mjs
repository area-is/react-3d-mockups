/**
 * Puts the response headers for static files where Cloudflare reads them.
 *
 * Workers Assets takes them from a `_headers` file at the root of the assets
 * directory. The adapter copies `public/` underneath the site's `basePath`, so
 * a `public/_headers` would land one level down and be ignored; this writes the
 * file at the root instead, as the last step of `npm run build`.
 *
 * One rule: everything under `_next/static` has a hash of its content in its
 * name, so a browser that has it never needs to ask again. The default is
 * `max-age=0, must-revalidate`, which had every visit check every script and
 * font. Files from `public/` keep that default - their names do not change
 * when they do.
 */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { BASE_PATH } from '../lib/base-path.mjs'

writeFileSync(
  fileURLToPath(new URL('../.open-next/assets/_headers', import.meta.url)),
  `${BASE_PATH}/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable\n`
)
