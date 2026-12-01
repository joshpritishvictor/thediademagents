import { m } from 'motion/react'
import FeePanels from '../components/FeePanels'
import Seo from '../components/Seo'
import { pricing } from '../content/advisors'
import { site } from '../content/site'

/** The two services and what each costs, fee by fee */
export default function Services() {
  return (
    <>
      <Seo
        title="Services"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: `${site.shortName} advisor client acquisition and coordination`,
          serviceType:
            'Client acquisition and meeting coordination for insurance advisors',
          areaServed: 'Alberta, Canada',
          provider: {
            '@type': 'Organization',
            name: site.name,
            legalName: site.legalName,
            url: site.mainSiteUrl,
            email: site.contact.email,
            telephone: site.contact.phone,
          },
          offers: pricing.plans.map((plan) => ({
            '@type': 'Offer',
            name: `${plan.label} ${plan.name}`,
            description: plan.tagline,
            priceCurrency: 'CAD',
            price: plan.price.replace(/[^0-9.]/g, ''),
          })),
        }}
      />

      {/* The page opens with this section, like Our Process, so its top padding clears the fixed header */}
      <section className="page-top bg-surface pb-20 md:pb-24">
        <div className="container-page">
          <m.p
            className="eyebrow-page"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            {pricing.eyebrow}
          </m.p>
          {/* The page title, for search engines and screen readers; the cards below say the rest */}
          <h1 className="sr-only">{pricing.heading.join(' ')}</h1>
          <div className="mt-4">
            <FeePanels />
          </div>
        </div>
      </section>
    </>
  )
}
