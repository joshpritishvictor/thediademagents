import { Link } from 'react-router-dom'
import LegalPage, { type LegalSection } from '../components/LegalPage'
import { legalContact, legalLinkClass } from '../content/legal'
import { legalLinks, site } from '../content/site'

const sections: LegalSection[] = [
  {
    title: 'Our role',
    body: `${site.name} matches independent licensed professionals with clients and coordinates their work. We do not provide professional advice or products. You are an independent contractor, not our employee or agent, and you are solely responsible for your own advice, products and compliance.`,
  },
  {
    title: 'Your Advisor Agreement',
    body: 'Fees, plans and contract terms are set out in your signed Advisor Agreement. If it conflicts with these terms, the Advisor Agreement governs.',
  },
  {
    title: 'Eligibility',
    body: 'You must be at least 18 years old and hold a current licence in good standing for the services you provide and maintain the insurance your regulator requires. Tell us promptly if your licence or coverage changes. We may decline any application.',
  },
  {
    title: 'Client information and confidentiality',
    body: 'Use client information we share only to serve that client, protect it as privacy law and your regulator require, and tell us immediately of any breach. Keep our business information confidential and do not bypass us with clients we introduce, as further set out in your Advisor Agreement.',
  },
  {
    title: 'Text messages',
    body: (
      <>
        You must be 18 or older to sign up for texts. {site.name} sends text
        messages about applications, appointments and
        account matters. Message frequency varies. Message and data rates may
        apply. Reply STOP to opt out or HELP for help, or contact{' '}
        <a href={`mailto:${legalContact.email}`} className={legalLinkClass}>
          {legalContact.email}
        </a>
        . Carriers are not liable for delayed or undelivered messages.
      </>
    ),
  },
  {
    title: 'Website and materials',
    body: `Use our website lawfully. Our content, materials and branding belong to ${site.legalName} and may not be copied or used in your marketing without permission.`,
  },
  {
    title: 'Liability',
    body: 'We do not guarantee any number of clients, appointments or sales except as stated in your Advisor Agreement. To the extent permitted by law, we are not liable for indirect or consequential losses, and our total liability is limited to the fees you paid us in the previous three months. You will indemnify us for claims arising from your advice, products or breach of these terms.',
  },
  {
    title: 'General',
    body: 'We may suspend or end access if you breach these terms or your licence lapses. These terms are governed by the laws of Alberta and Canada. We may update them and will post the current version here.',
  },
]

export default function Terms() {
  return (
    <LegalPage
      title="Terms & Conditions"
      description={`The terms that apply to using the ${site.name} website and to working with ${site.legalName} as an advisor or applicant.`}
      effective="December 7, 2026"
      intro={
        <>
          These terms apply to your use of {legalContact.website} and your
          dealings with{' '}
          <strong className="font-semibold text-brand-950">
            {site.legalName}
          </strong>
          , operating as{' '}
          <strong className="font-semibold text-brand-950">{site.name}</strong>.
          By using our website, applying or working with us, you agree to these
          terms and our{' '}
          <Link
            to={legalLinks[0].to}
            target="_blank"
            rel="noopener noreferrer"
            className={legalLinkClass}
          >
            Privacy Policy
          </Link>
          .
        </>
      }
      sections={sections}
      contactName={site.name}
    />
  )
}
