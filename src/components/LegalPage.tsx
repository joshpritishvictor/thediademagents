import type { ReactNode } from 'react'
import { legalContact, legalLinkClass } from '../content/legal'
import { site } from '../content/site'
import Seo from './Seo'

export type LegalSection = { title: string; body: ReactNode }

/** Shared layout of the Privacy Policy and Terms & Conditions: title, date, intro, numbered sections, contact */
export default function LegalPage({
  title,
  description,
  effective,
  intro,
  sections,
  contactName,
}: {
  title: string
  description: string
  effective: string
  intro: ReactNode
  /** Numbered in order; the closing "Contact" section is added after them */
  sections: LegalSection[]
  /** Who to write to, shown in bold above the contact details */
  contactName: string
}) {
  return (
    <>
      <Seo title={title} description={description} />

      {/* One tall section; its top padding clears the fixed header */}
      <section className="page-top bg-surface pb-16 md:pb-20">
        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            <p className="eyebrow-page">{site.name}</p>
            <h1 className="mt-3 display-page text-brand-950">{title}</h1>
            <p className="mt-2 font-display text-sm text-ink/55">
              Effective {effective}
            </p>

            <p className="mt-8 leading-relaxed text-ink">{intro}</p>

            {sections.map(({ title: heading, body }, i) => (
              <LegalBlock key={heading} heading={`${i + 1}. ${heading}`}>
                <p>{body}</p>
              </LegalBlock>
            ))}

            <LegalBlock heading={`${sections.length + 1}. Contact`}>
              <p>
                <strong className="font-semibold text-brand-950">
                  {contactName}
                </strong>
              </p>
              <p>{legalContact.place}</p>
              <p>
                <a
                  href={`mailto:${legalContact.email}`}
                  className={legalLinkClass}
                >
                  {legalContact.email}
                </a>
                {' · '}
                <a href={legalContact.phoneHref} className={legalLinkClass}>
                  {legalContact.phone}
                </a>
              </p>
            </LegalBlock>
          </div>
        </div>
      </section>
    </>
  )
}

function LegalBlock({
  heading,
  children,
}: {
  heading: string
  children: ReactNode
}) {
  return (
    <div className="mt-8 border-t border-ink/15 pt-6">
      <h2 className="font-display text-xl leading-snug text-brand-950">
        {heading}
      </h2>
      <div className="mt-3 space-y-1 leading-relaxed text-ink-muted">
        {children}
      </div>
    </div>
  )
}
