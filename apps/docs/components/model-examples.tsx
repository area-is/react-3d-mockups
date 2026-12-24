import { Fragment } from 'react'
import Link from 'next/link'
import { DEVICES, OBJECTS } from '@/lib/mockup-catalog.mjs'
import { asset } from '@/lib/base-path.mjs'
import { SITE_EXAMPLES, SITE_EXAMPLE_GROUPS, type SiteExample } from './site-examples'

interface CatalogEntry {
  id: string
  label: string
  href: string
  component: string
}

const MODELS = new Map<string, CatalogEntry>([...DEVICES, ...OBJECTS].map((e: CatalogEntry) => [e.id, e]))

/** The catalog entries behind an example's `models`; an id that matches none stops the build. */
function modelsOf(example: SiteExample): CatalogEntry[] {
  return example.models.map((id) => {
    const model = MODELS.get(id)
    if (!model) throw new Error(`site-examples.ts: ${example.slug} names a model that does not exist: ${id}`)
    return model
  })
}

/**
 * The example pages that use a model's component, at the foot of its page: a
 * reader who has seen the props can go on to a finished page made with them.
 * By component rather than exact model, because that is what carries over -
 * the page with an iPhone 17 Pro on it is as good an example for the 18 Pro.
 * Nothing at all for a component no example uses.
 */
export function ModelExamples({ component }: { component: string }) {
  const examples = SITE_EXAMPLES.filter((e) => modelsOf(e).some((m) => m.component === component))
  if (!examples.length) return null
  return (
    <>
      <h2 id="example-pages">Example pages</h2>
      <p>
        Complete pages that use <code>{`<${component}>`}</code> or its bare object:
      </p>
      <ul>
        {examples.map((e) => (
          <li key={e.slug}>
            <Link href={e.href}>{e.title}</Link>: {e.note.charAt(0).toLowerCase() + e.note.slice(1)}
          </li>
        ))}
      </ul>
    </>
  )
}

/**
 * One group of the docs' Examples page: each example as its first screen, what
 * it is, and links to the models on it. The same stills as the home page,
 * where they are shown larger and scroll (components/example-gallery.tsx).
 */
export function ExampleList({ group }: { group: string }) {
  const examples = SITE_EXAMPLE_GROUPS.find((g) => g.label === group)?.examples
  if (!examples) throw new Error(`<ExampleList>: no example group is called "${group}"`)
  return (
    <ul className="docs-examples not-prose">
      {examples.map((e) => (
        <li key={e.slug}>
          {/* Named by its title alone, so the picture's alt text describes the
              picture without a screen reader hearing the name twice. */}
          <Link href={e.href} className="docs-example-link" aria-labelledby={`example-${e.slug}`}>
            <img
              src={asset(`/examples/${e.slug}-page.webp`)}
              alt={`${e.title} example page: ${e.note.charAt(0).toLowerCase() + e.note.slice(1)}`}
              loading="lazy"
              decoding="async"
            />
            <span id={`example-${e.slug}`} className="docs-example-title">
              {e.title}
            </span>
          </Link>
          <p>{e.note}.</p>
          <p className="docs-example-models">
            {modelsOf(e).map((m, i) => (
              <Fragment key={m.id}>
                {i > 0 && ', '}
                <Link href={m.href}>{m.label}</Link>
              </Fragment>
            ))}
          </p>
        </li>
      ))}
    </ul>
  )
}
