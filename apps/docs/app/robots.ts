import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'
import { asset } from '@/lib/base-path.mjs'

/**
 * Nothing is disallowed. `/harness` (the visual-regression fixture) and
 * `/embedded` (which exists to be iframed by a demo) should stay out of search
 * results, and what does that is the `robots: { index: false }` each of them
 * carries. Disallowing them here as well would undo it: a crawler that may not
 * fetch a page never reads its `noindex`, and can still list the bare URL if
 * something links to it.
 *
 * ⚠️ This is NOT the robots.txt that governs this site. Under `basePath` it is
 * served at `/react-3d-mockups/robots.txt`, and a crawler only ever reads
 * `https://area.is/robots.txt` - a path this Worker never sees. What it says
 * has to be mirrored in whatever serves the apex (today the stand-in Worker in
 * `infra/apex/worker.js`, see DEPLOYMENT.md):
 *
 * ```
 * Sitemap: https://area.is/react-3d-mockups/sitemap.xml
 * ```
 *
 * The sitemap itself is fine where it lands - a sitemap may list any URL at or
 * below its own path, and every URL in this one is - but nothing discovers it
 * unless the apex points at it or it is submitted in Search Console. This file
 * stays as the single written record of the rules, and because it costs
 * nothing: one prerendered text route nobody requests.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    // Prefixed, unlike everywhere else in the app: a robots.txt path is
    // resolved against the ORIGIN root, never against `basePath`. Written this
    // way the block is also correct to paste straight into the apex's own
    // robots.txt, which is the file that actually governs.
    rules: [{ userAgent: '*', allow: asset('/') }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
