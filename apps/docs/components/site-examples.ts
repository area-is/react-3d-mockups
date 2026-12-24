/**
 * The standalone examples the site links to.
 *
 * One list, several renderings: the header's `Examples` dropdown on a wide
 * screen, the nav sheet's rows on a narrow one, the home page's screenshots,
 * the sitemap, and the "next example" link. They were
 * written out separately to begin with, which meant the second example added
 * would have appeared in the dropdown and quietly not on any phone.
 *
 * Grouped by what the example is selling, because twelve bare brand names -
 * Ledger, Atlas, Prism - say nothing about which one shows the thing a
 * visitor came to mock up. The flat `SITE_EXAMPLES` order is the groups laid
 * end to end, so "next example" walks the same sequence the menu reads in.
 */
export interface SiteExample {
  /** The route segment under `/examples`, and the example's source folder. */
  slug: string
  href: string
  title: string
  /** What the page is, and which mockups carry it. Under its screenshot on the home page. */
  note: string
}

export interface SiteExampleGroup {
  label: string
  examples: SiteExample[]
}

const example = (slug: string, title: string, note: string): SiteExample => ({
  slug,
  href: `/examples/${slug}`,
  title,
  note,
})

export const SITE_EXAMPLE_GROUPS: SiteExampleGroup[] = [
  {
    label: 'Apps and screens',
    examples: [
      example('ledger', 'Ledger', 'A finance app on a laptop, a phone, a watch and two foldables'),
      example('stream', 'Stream', 'A streaming service on a TV, a Fold, a Flip and an iPad'),
      example('arcade', 'Arcade', 'An indie game on a TV, a phone, a game case and a record'),
      example('ambient', 'Ambient', 'Generative art on a TV, a monitor, a tablet and a watch'),
    ],
  },
  {
    label: 'Print and packaging',
    examples: [
      example('print-shop', 'Print Shop', 'A poster configurator: design, inks, size and frame'),
      example('packaging', 'Packaging', 'A box configurator, built to the millimetres you set'),
      example('stationery', 'Stationery', 'A wedding suite that sets the names you type'),
      example('atlas', 'Atlas', 'A magazine issue, with its print, notecards and annual'),
    ],
  },
  {
    label: 'Brand and out of home',
    examples: [
      example('campaign', 'Campaign', 'A festival identity from a billboard to a crew pass'),
      example('cafe', 'Café', 'A coffee shop: its front, menu board, carton and card'),
      example('fleet', 'Fleet', 'One livery on a trailer, a van, a box and an app'),
      example('matchday', 'Match day', 'A football club on a coach, a broadcast and a season card'),
    ],
  },
]

export const SITE_EXAMPLES: SiteExample[] = SITE_EXAMPLE_GROUPS.flatMap((group) => group.examples)

/** The example after `slug`, wrapping from the last back to the first. */
export function nextExample(slug: string): SiteExample {
  const i = SITE_EXAMPLES.findIndex((e) => e.slug === slug)
  return SITE_EXAMPLES[(i + 1) % SITE_EXAMPLES.length]
}
