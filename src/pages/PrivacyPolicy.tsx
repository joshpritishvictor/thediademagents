import LegalPage, { type LegalSection } from '../components/LegalPage'
import { legalContact } from '../content/legal'
import { site } from '../content/site'

const sections: LegalSection[] = [
  {
    title: 'What we collect',
    body: 'Your name and contact details, professional and licensing information, application and agreement details, billing details, call recordings and messages, and basic website usage data collected through cookies and advertising tools.',
  },
  {
    title: 'How we use it',
    body: 'To review applications and verify licensing, manage your agreement and billing, match you with clients, send you messages about your account and appointments, send marketing with your consent, and meet our legal obligations.',
  },
  {
    title: 'Sharing',
    body: 'Your professional profile and credentials may be shared with clients you are matched with. We also use service providers to run our systems, who may use your information only on our behalf, and we disclose information where the law requires. We do not sell your personal information.',
  },
  {
    title: 'Storage outside Canada',
    body: 'Some of our service providers store information outside Canada, mainly in the United States, where it is subject to local laws. Our Privacy Officer can answer questions about this.',
  },
  {
    title: 'Calls, chat and AI',
    body: 'Calls may be recorded; we tell you when they are. Our website chat may be answered by an AI assistant, which does not give advice. You can ask for a person at any time.',
  },
  {
    title: 'Text messages',
    body: `How you opt in: you can agree to receive texts from ${site.legalName}, operating as ${site.name}, by ticking the optional, unticked text-message checkbox on our application form at ${site.url}/apply/, or by giving verbal consent to our Client Relations team, which we record. Consent is not a condition of joining. What we send: messages about your application, appointment confirmations and reminders, meeting links and account matters. We do not send marketing texts. Message frequency varies. Message and data rates may apply. Reply STOP at any time to opt out (we will send one confirmation and then stop), or HELP for help. You can also opt out by contacting us. We keep a record of your consent and opt-out. We do not share mobile numbers or text opt-in data with third parties for marketing purposes.`,
  },
  {
    title: 'Your choices and rights',
    body: 'You may withdraw consent, unsubscribe from marketing emails, and ask to access or correct your personal information at any time by contacting us. You may also contact the Office of the Information and Privacy Commissioner of Alberta.',
  },
  {
    title: 'Security and retention',
    body: 'We protect your information with reasonable safeguards and keep it only as long as needed or required by law.',
  },
  {
    title: 'Changes',
    body: 'We may update this policy and will post the current version here.',
  },
]

export default function PrivacyPolicy() {
  return (
    <LegalPage
      title="Privacy Policy"
      description={`How ${site.name} (${site.legalName}) collects, uses and protects the personal information of advisors, applicants and website visitors.`}
      effective="December 7, 2026"
      intro={
        <>
          <strong className="font-semibold text-brand-950">
            {site.legalName}
          </strong>
          , operating as{' '}
          <strong className="font-semibold text-brand-950">{site.name}</strong>,
          respects your privacy. This policy explains how we handle the personal
          information of advisors, applicants and visitors to{' '}
          {legalContact.website} under Alberta’s{' '}
          <em>Personal Information Protection Act</em>, the federal{' '}
          <em>Personal Information Protection and Electronic Documents Act</em>{' '}
          and Canada’s Anti-Spam Legislation.
        </>
      }
      sections={sections}
      contactName={`Privacy Officer, ${site.name}`}
    />
  )
}
