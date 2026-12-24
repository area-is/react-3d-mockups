import Link from 'next/link'
import { SITE_EXAMPLE_GROUPS } from './site-examples'
import { asset } from '@/lib/base-path.mjs'

/**
 * Every example page as a screenshot, a column per use case - the same groups,
 * in the same order, as the header's Examples menu.
 *
 * Each still is the whole page, top to bottom (`npm run example-thumbs`), in a
 * frame that shows its first screen. Pointing at one, or tabbing to it, scrolls
 * the still down inside the frame, so a visitor sees what is further down the
 * page without opening it. That is what a video of the page would show, for a
 * fraction of the bytes and with nothing to autoplay. Where there is no hover,
 * or motion is unwelcome, the first screen is the picture (see
 * `.example-shot` in globals.css).
 *
 * No client code: the scroll is CSS, and the images are plain and lazy.
 */
export function ExampleGallery() {
  return (
    <div className="example-gallery">
      {SITE_EXAMPLE_GROUPS.map((group) => (
        <section key={group.label} className="example-group" aria-label={group.label}>
          <h3>{group.label}</h3>
          {group.examples.map((example) => (
            <Link key={example.slug} href={example.href} className="example-link">
              <span className="example-shot">
                {/* Empty alt: the title and the note under it say what it is. */}
                <img src={asset(`/examples/${example.slug}-page.webp`)} alt="" loading="lazy" decoding="async" />
              </span>
              <span className="example-title">{example.title}</span>
              <span className="example-note">{example.note}</span>
            </Link>
          ))}
        </section>
      ))}
    </div>
  )
}
