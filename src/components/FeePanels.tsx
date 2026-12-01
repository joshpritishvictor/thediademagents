import { Check, ChevronDown } from 'lucide-react'
import {
  fees,
  solution,
  type ComparisonGroup,
  type FeePlan,
  type FeeTerm,
} from '../content/advisors'
import ChannelIcon from './ChannelIcon'
import SavingsCalculator from './SavingsCalculator'

/**
 * The two services, one full-width card each (how each charges and differs);
 * then the management fee both share, with everything it includes;
 * then the savings calculator comparing them
 */
export default function FeePanels() {
  return (
    <>
      {/* One grid shared by both plan cards (each card a subgrid of it), so the name column is as wide as the widest name and price, and both term strips start and end on the same lines */}
      <div className="grid gap-y-4 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-x-8">
        {fees.plans.map((plan) => (
          <FeePanel key={plan.id} plan={plan} />
        ))}
      </div>
      <div className="mt-4">
        <ManagementPanel />
      </div>
      <div className="mt-4">
        <SavingsCalculator />
      </div>
    </>
  )
}

/**
 * The shared management fee: the figure and its label;
 * then everything it includes, the same on both plans
 */
function ManagementPanel() {
  const { management } = fees
  return (
    <section
      className="panel px-5 py-4 md:px-6 md:py-5"
      aria-label={management.label}
    >
      {/* The figure and its period, then the label, on one line (wrapping on narrow screens) */}
      <p className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <span className="font-sans text-3xl leading-none font-semibold text-gold-600 lining-nums md:text-4xl">
          {management.price}
        </span>
        <span className="font-display text-[0.8rem] font-semibold text-gold-600">
          {management.text}
        </span>
        <span className="font-display text-lg text-brand-700 md:text-xl">
          {management.label} <em>{management.promise}</em>
        </span>
      </p>

      {/* What the fee includes, collapsed until opened: one full-width row per stage of the process, in order */}
      <details className="group mt-4 border-t border-ink/10 pt-3">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
          <span className="eyebrow">{fees.includedLabel}</span>
          <span className="flex shrink-0 items-center gap-2 font-display text-sm font-semibold whitespace-nowrap text-gold-600">
            <span className="group-open:hidden">
              {fees.includedToggle.show}
            </span>
            <span className="hidden group-open:inline">
              {fees.includedToggle.hide}
            </span>
            <ChevronDown
              size={18}
              strokeWidth={2}
              className="transition-transform duration-300 group-open:rotate-180"
              aria-hidden="true"
            />
          </span>
        </summary>
        <div className="mt-2">
          {solution.groups.map((group) => (
            <Group key={group.label} group={group} />
          ))}
        </div>
      </details>
    </section>
  )
}

/** One stage of the process: its heading across the row, then its items two to a line */
function Group({ group }: { group: ComparisonGroup }) {
  return (
    <div className="py-3">
      <p className="font-display text-sm font-bold text-brand-950">
        {group.label}
      </p>
      <ul className="mt-2 grid gap-x-8 gap-y-2 sm:grid-cols-2">
        {group.items.map((item) => (
          <li
            key={item.text}
            className="flex items-start gap-3 text-[0.95rem] leading-relaxed text-ink-muted"
          >
            <Tick />
            <span>
              {item.lead && (
                <>
                  <strong className="font-bold text-brand-950">
                    {item.lead}
                  </strong>{' '}
                </>
              )}
              {item.text}
              {item.channels && (
                <span
                  className="mt-1.5 flex flex-wrap gap-2.5 text-gold-600"
                  aria-hidden="true"
                >
                  {item.channels.map((channel) => (
                    <ChannelIcon key={channel} channel={channel} size={13} />
                  ))}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Colours for a card: light (parchment), or dark (navy) for the featured plan */
const tones = {
  light: {
    panel: 'panel',
    name: 'text-brand-950',
    gold: 'text-gold-600',
    text: 'text-brand-950',
    muted: 'text-ink-muted',
    strip: 'border-ink/10 divide-ink/10 bg-surface/70',
  },
  dark: {
    panel: 'panel-dark',
    name: 'text-on-dark',
    gold: 'text-gold-400',
    text: 'text-on-dark',
    muted: 'text-on-dark-muted',
    strip: 'border-gold-500/20 divide-gold-500/20 bg-brand-900/60',
  },
}
type Tone = (typeof tones)[keyof typeof tones]

function FeePanel({ plan }: { plan: FeePlan }) {
  // The featured plan sits on navy so it stands apart from the other
  const tone = plan.featured ? tones.dark : tones.light
  return (
    <article
      className={`${tone.panel} px-5 py-4 md:px-6 md:py-5 lg:col-span-2 lg:grid lg:grid-cols-subgrid lg:gap-y-0`}
    >
      {/* On desktop: the name and its prices (large, so they stand out) on the left, the terms strip on the right, on the columns shared with the other card */}
      <div className="grid gap-y-4 lg:col-span-2 lg:grid-cols-subgrid lg:items-center">
        <div>
          <h2 className={`font-display text-3xl md:text-4xl ${tone.name}`}>
            {plan.name}
          </h2>
          <div className="mt-2 space-y-2">
            {plan.prices.map((price) => (
              <p
                key={price.label}
                className="flex flex-wrap items-baseline gap-x-2 gap-y-1"
              >
                <span
                  className={`font-sans text-3xl leading-none font-semibold lining-nums md:text-4xl ${tone.gold}`}
                >
                  {price.figure}
                </span>
                <span
                  className={`font-display text-[0.8rem] font-semibold ${tone.gold}`}
                >
                  {plan.tax}
                </span>
                <span className={`text-[0.8rem] ${tone.text}`}>
                  {price.label}
                </span>
              </p>
            ))}
          </div>
        </div>

        {/* The terms as one strip, split into segments by hairlines (stacked on phones) */}
        <dl
          className={`grid divide-y overflow-hidden rounded-lg border sm:divide-x sm:divide-y-0 ${
            STRIP_COLUMNS[plan.terms.length] ?? 'sm:grid-cols-3'
          } ${tone.strip}`}
        >
          {plan.terms.map((term) => (
            <StripItem key={term.label} term={term} tone={tone} />
          ))}
        </dl>
      </div>

      {/* Any offer, as its own highlighted box across the card */}
      {plan.offer && <OfferBox offer={plan.offer} tax={plan.tax} />}
    </article>
  )
}

/**
 * An offer set apart in gold: its label and who it is for, each deal as a
 * large figure with the contract it comes with, then the fine print.
 */
function OfferBox({
  offer,
  tax,
}: {
  offer: NonNullable<FeePlan['offer']>
  tax: string
}) {
  return (
    <aside
      className="relative mt-4 overflow-hidden rounded-lg border border-gold-500/60 bg-gold-500/10 px-4 py-3 lg:col-span-2"
      aria-label={`${offer.label}, ${offer.badge}`}
    >
      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <p className="eyebrow text-gold-400">{offer.label}</p>
        <p className="rounded-sm border border-gold-500/60 bg-gold-500/15 px-2.5 py-1 font-display text-xs font-bold text-gold-400">
          {offer.badge}
        </p>
      </div>

      <ul className="relative mt-3 grid gap-3 sm:grid-cols-2">
        {offer.deals.map((deal) => (
          <li
            key={deal.value}
            className="flex flex-wrap items-baseline gap-x-2 gap-y-1 rounded-md border border-gold-500/30 bg-brand-950/40 px-4 py-2.5"
          >
            {/* The deal, then its contract on the same line (wrapping on narrow screens); the box is set in the display serif, like the plan name */}
            <span className="font-display text-2xl leading-none text-gold-400 lining-nums md:text-3xl">
              {deal.value}
            </span>
            <span className="font-display text-base text-on-dark">
              {deal.when}
            </span>
          </li>
        ))}
      </ul>

      {/* One row on the same two columns as the deals: any price under the first, the fine print under the second. Inset by the deal box padding plus its 1px border, so each line starts exactly under its deal */}
      <div className="relative mt-3 grid gap-x-3 gap-y-2 border-t border-gold-500/30 pt-3 font-display text-[0.95rem] sm:grid-cols-2">
        <p className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 sm:px-[calc(1rem+1px)]">
          {offer.price && (
            <>
              <span className="font-sans font-semibold text-gold-400 lining-nums">
                {offer.price.figure}
              </span>
              <span className="font-display font-semibold text-gold-400">
                {tax}
              </span>
              <span className="text-on-dark">{offer.price.label}</span>
            </>
          )}
        </p>
        <p className="text-on-dark sm:px-[calc(1rem+1px)]">{offer.note}</p>
      </div>
    </aside>
  )
}

/** From tablet up, a plan's terms sit side by side in the strip: the number of columns for each count */
const STRIP_COLUMNS: Record<number, string> = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-4',
}

/** One segment of the strip: the icon, then the small label with the value right under it */
function StripItem({ term, tone }: { term: FeeTerm; tone: Tone }) {
  const Icon = term.icon
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <Icon
        size={18}
        strokeWidth={1.75}
        className={`shrink-0 ${tone.gold}`}
        aria-hidden="true"
      />
      <div className="min-w-0">
        <dt className={`font-display text-[0.8rem] font-bold ${tone.muted}`}>
          {term.label}
        </dt>
        <dd
          className={`mt-0.5 text-[0.95rem] leading-snug ${
            term.highlight ? `font-semibold ${tone.gold}` : tone.text
          }`}
        >
          {term.value}
        </dd>
      </div>
    </div>
  )
}

/** A gold check at the start of an included item */
function Tick() {
  return (
    <Check
      size={16}
      strokeWidth={2.5}
      className="mt-1.5 shrink-0 text-gold-600"
      aria-hidden="true"
    />
  )
}
