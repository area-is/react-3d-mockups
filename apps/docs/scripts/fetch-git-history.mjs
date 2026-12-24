/**
 * Gives the build the git history the sitemap's dates are read from.
 *
 * Workers Builds, which makes the deployed site, clones one commit deep, and
 * `source.config.ts` skips the commit a shallow clone was cut at, so left
 * alone no page has a `lastmod`. This fetches the rest first: commits and
 * trees only, which is all the dates need.
 *
 * It is a step of `npm run build` rather than part of `source.config.ts`
 * because the MDX compiles in several processes. Each of them would fetch, they
 * would collide on git's lock files, and the pages compiled by the ones that
 * lost would quietly have no date.
 *
 * Only there (`WORKERS_CI`): anywhere else the clone is the developer's own.
 * If it fails the build goes on, without dates.
 */
import { execFileSync } from 'node:child_process'

if (process.env.WORKERS_CI) {
  try {
    const shallow = execFileSync('git', ['rev-parse', '--is-shallow-repository'], { encoding: 'utf8' }).trim() === 'true'
    if (shallow) {
      execFileSync('git', ['fetch', '--unshallow', '--filter=blob:none', '--no-tags', 'origin'], {
        stdio: ['ignore', 'inherit', 'inherit'],
        timeout: 60_000,
        env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
      })
      console.log('[docs] fetched the git history for the sitemap dates')
    }
  } catch (error) {
    console.warn(`[docs] could not fetch the git history; the sitemap will have no dates. ${error.message}`)
  }
}
