import { site } from './site'

/** Contact details printed at the foot of the legal pages */
export const legalContact = {
  website: 'www.thediademfamily.com',
  place: `${site.legalName}, Calgary, Alberta`,
  email: site.contact.email,
  phone: '+1 825-451-3575',
  phoneHref: 'tel:+18254513575',
}

/** Inline links inside the legal copy */
export const legalLinkClass =
  'text-gold-600 underline decoration-gold-500/40 underline-offset-4 transition-colors hover:text-brand-950'
