/**
 * The standalone examples the site links to.
 *
 * One list, several renderings: the header's `Examples` dropdown on a wide
 * screen, the nav sheet's rows on a narrow one, the home page's screenshots,
 * the docs' Examples page, the "used in" links on the model pages, the
 * sitemap, and the "next example" link. They were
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
  /**
   * The models on the page, as catalog ids (lib/mockup-catalog.mjs), the main
   * one first. What the docs' Examples page lists under each, and how a
   * model's own page finds the examples that use its component.
   */
  models: string[]
}

export interface SiteExampleGroup {
  label: string
  examples: SiteExample[]
}

const example = (slug: string, title: string, note: string, models: string[]): SiteExample => ({
  slug,
  href: `/examples/${slug}`,
  title,
  note,
  models,
})

export const SITE_EXAMPLE_GROUPS: SiteExampleGroup[] = [
  {
    label: 'Apps and screens',
    examples: [
      example('ledger', 'Ledger', 'A finance app on a laptop, a phone, a watch and two foldables', [
        'macbook-pro-14', 'iphone-17-pro', 'apple-watch-series-11', 'galaxy-z-fold7', 'galaxy-z-flip7',
      ]),
      example('stream', 'Stream', 'A streaming service on a TV, a Fold, a Flip and an iPad', [
        'tv', 'galaxy-z-fold7', 'galaxy-z-flip7', 'ipad-pro-13',
      ]),
      example('arcade', 'Arcade', 'An indie game on a TV, a phone, a game case and a record', [
        'tv', 'galaxy-s26', 'product-box', 'vinyl-record',
      ]),
      example('ambient', 'Ambient', 'Generative art on a TV, a monitor, a tablet and a watch', [
        'tv', 'studio-display', 'galaxy-tab-s11', 'apple-watch-series-11',
      ]),
    ],
  },
  {
    label: 'Print and packaging',
    examples: [
      example('print-shop', 'Print Shop', 'A poster configurator: design, inks, size and frame', [
        'poster-frame', 'book', 'shopping-bag', 'greeting-card',
      ]),
      example('packaging', 'Packaging', 'A box configurator, built to the millimetres you set', [
        'mailer-box', 'product-box', 'custom-box', 'custom-panel',
      ]),
      example('stationery', 'Stationery', 'A wedding suite that sets the names you type', [
        'greeting-card', 'business-card', 'a-frame-sign', 'poster-frame',
      ]),
      example('atlas', 'Atlas', 'A magazine issue, with its print, notecards and annual', [
        'magazine', 'book', 'poster-frame', 'greeting-card',
      ]),
    ],
  },
  {
    label: 'Brand and out of home',
    examples: [
      example('campaign', 'Campaign', 'A festival identity from a billboard to a crew pass', [
        'billboard', 'bus-shelter', 'dooh-totem', 'galaxy-s26', 'shopping-bag', 'id-card', 'rollup-banner',
      ]),
      example('cafe', 'Café', 'A coffee shop: its front, menu board, carton and card', [
        'storefront', 'a-frame-sign', 'milk-carton', 'business-card',
      ]),
      example('fleet', 'Fleet', 'One livery on a trailer, a van, a box and an app', [
        'semi-trailer', 'van', 'mailer-box', 'galaxy-s26',
      ]),
      example('matchday', 'Match day', 'A football club on a coach, a broadcast and a season card', [
        'bus', 'tv', 'galaxy-watch-8', 'id-card',
      ]),
    ],
  },
]

export const SITE_EXAMPLES: SiteExample[] = SITE_EXAMPLE_GROUPS.flatMap((group) => group.examples)

/** The example after `slug`, wrapping from the last back to the first. */
export function nextExample(slug: string): SiteExample {
  const i = SITE_EXAMPLES.findIndex((e) => e.slug === slug)
  return SITE_EXAMPLES[(i + 1) % SITE_EXAMPLES.length]
}
