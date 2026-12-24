import type { Metadata } from 'next'
import { INDEXABLE, SITE_URL, pageMetadata, socialCard } from '@/lib/site'

/**
 * An example page's metadata: its title and description, plus the canonical
 * link, `og:url` and social cards every other page on the site carries.
 *
 * `metadataBase` is set here rather than inherited because each example is
 * its own root layout - there is no parent above it that could set it - and
 * without one a relative canonical does not resolve against the site at all.
 * The `robots` line and the title's suffix are here for the same reason.
 *
 * `title` says what the page demonstrates, not the made-up brand on it: nobody
 * searches for Ledger, and a result called "Ledger" explains nothing.
 */
export function exampleMetadata(slug: string, { title, description }: { title: string; description: string }): Metadata {
  const fullTitle = `${title} | React 3D Mockups`
  return {
    metadataBase: new URL(SITE_URL),
    title: fullTitle,
    description,
    robots: INDEXABLE,
    ...pageMetadata({
      path: `/examples/${slug}`,
      title: fullTitle,
      description,
      image: socialCard(`example-${slug}`, `Screenshot of the example page: ${title}`),
    }),
  }
}
