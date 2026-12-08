import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { finalCta } from '../content/advisors'
import { applyLink, cta, legalLinks, navLinks, site } from '../content/site'
import OrbitMark from './OrbitMark'

const linkClass =
  'link-line font-display text-sm text-on-dark/65 transition-colors hover:text-on-dark'
const contactClass = 'inline-flex items-start gap-2.5 text-left'

export default function Footer() {
  return (
    <footer className="relative border-t border-gold-500/25 bg-brand-950 text-on-dark">
      {/* Centred as one group in the screen-high footer (see index.css): the columns, the closing ask, then the legal bar close beneath */}
      <div className="my-auto">
        <div className="container-page pt-12 pb-4 md:pt-14">
          {/* Brand, then two equal link columns */}
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.25fr)_repeat(2,minmax(0,1fr))] lg:gap-12">
            {/* Centred on the height of the link columns beside it */}
            <div className="flex items-center justify-center sm:col-span-2 sm:justify-start lg:col-span-1">
              <Link
                to="/"
                aria-label={`${site.name} for Insurance Advisors, home`}
                className="block w-40 sm:w-44"
              >
                <OrbitMark className="w-full" formCrown />
              </Link>
            </div>

            <FooterColumn title="For Advisors">
              {navLinks.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className={linkClass}>
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to={applyLink.to} className={linkClass}>
                  Apply
                </Link>
              </li>
            </FooterColumn>

            <FooterColumn title="Contact">
              <li>
                <a
                  href={site.contact.phoneHref}
                  className={`${contactClass} ${linkClass}`}
                >
                  <Phone
                    size={15}
                    className="mt-[0.2em] shrink-0"
                    aria-hidden="true"
                  />
                  {site.contact.phone}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${site.contact.email}`}
                  className={`${contactClass} break-all ${linkClass}`}
                >
                  <Mail
                    size={15}
                    className="mt-[0.2em] shrink-0"
                    aria-hidden="true"
                  />
                  {site.contact.email}
                </a>
              </li>
              <li
                className={`${contactClass} font-display text-sm text-on-dark/65`}
              >
                <MapPin
                  size={15}
                  className="mt-[0.2em] shrink-0"
                  aria-hidden="true"
                />
                {site.location}
              </li>
            </FooterColumn>
          </div>

          {/* The closing ask, full width under the columns, with the button on the right under Contact */}
          <div className="mt-10 flex flex-col gap-6 border-t border-on-dark/10 pt-8 text-center md:flex-row md:items-center md:justify-between md:gap-10 md:text-left">
            <div>
              <h2 className="font-display text-[1.6rem] leading-snug text-on-dark">
                {finalCta.heading[0]} {finalCta.heading[1]}
              </h2>
              <p className="mt-2 font-display text-sm leading-relaxed text-on-dark/65">
                {finalCta.body}
              </p>
            </div>
            <Link
              to={applyLink.to}
              className="group btn-gold shrink-0 self-center md:self-auto"
            >
              <span>{cta.apply}</span>
              <ArrowRight
                size={16}
                className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        <div>
          <div className="container-page flex flex-col items-center gap-x-3 gap-y-2 pb-5 text-center font-display text-[0.8rem] text-on-dark/45 sm:flex-row sm:flex-wrap sm:justify-start sm:text-left">
            <p>
              &copy; {new Date().getFullYear()} {site.legalName}
            </p>
            {/* The legal pages follow the copyright line: one centred row each on small screens, a bar between each of the three from sm up */}
            <ul className="flex flex-col items-center gap-x-3 gap-y-2 sm:flex-row sm:flex-wrap">
              {legalLinks.map(({ to, label }) => (
                <li key={to} className="flex items-center gap-x-3">
                  <span aria-hidden="true" className="hidden sm:inline">
                    |
                  </span>
                  <Link
                    to={to}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-line transition-colors hover:text-on-dark"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({
  title,
  className = '',
  children,
}: {
  title: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={`text-center sm:text-left ${className}`}>
      <p className="eyebrow text-gold-400">{title}</p>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  )
}
