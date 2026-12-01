import { ArrowDown } from 'lucide-react'
import { useId, useState } from 'react'
import { fees } from '../content/advisors'

const calc = fees.calculator
const { base, reduced, threshold } = calc.rates

const money = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  maximumFractionDigits: 0,
})

/** Per-client fees for a month on each plan, and how each total is worked out */
function costs(clients: number) {
  const atBase = Math.min(clients, threshold)
  const atReduced = Math.max(clients - threshold, 0)
  return {
    flex: clients * base,
    flexSum: `${clients} × ${money.format(base)}`,
    premium: atBase * base + atReduced * reduced,
    premiumSum:
      atReduced > 0
        ? `${atBase} × ${money.format(base)} + ${atReduced} × ${money.format(reduced)}`
        : `${atBase} × ${money.format(base)}`,
  }
}

/** 1 to 9 shown as 01 to 09 */
const pad = (n: number) => String(n).padStart(2, '0')

const clamp = (n: number) => Math.min(calc.max, Math.max(calc.min, n))

/**
 * Drag the slider (or type a number) for clients per month: the per-client
 * fees on each plan show as bars, and the monthly and yearly savings with
 * Premium Flex beside them
 */
export default function SavingsCalculator() {
  const [clients, setClients] = useState(calc.start)
  // What is typed while the field is being edited (so it can be cleared and retyped); null shows the padded value
  const [draft, setDraft] = useState<string | null>(null)
  const id = useId()
  const { flex, flexSum, premium, premiumSum } = costs(clients)
  const saving = flex - premium
  // How far along the slider the thumb sits, so the gold part of the track ends under it
  const fill = ((clients - calc.min) / (calc.max - calc.min)) * 100

  return (
    <section
      className="panel grid gap-6 border-2 border-gold-500 px-5 py-5 md:px-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)_minmax(0,4fr)] lg:gap-0 lg:divide-x lg:divide-gold-500/30"
      aria-labelledby={`${id}-title`}
    >
      {/* What it is */}
      <div className="lg:pr-6">
        <h2
          id={`${id}-title`}
          className="font-display text-2xl leading-tight text-gold-600"
        >
          {calc.title[0]} {calc.title[1]}
        </h2>
        <p className="mt-3 text-ink-muted">{calc.body}</p>
      </div>

      {/* The input, then each plan's monthly per-client fees as a bar */}
      <div className="lg:px-6">
        <div className="flex items-center justify-between gap-4">
          <label
            htmlFor={`${id}-range`}
            className="font-display text-sm font-bold text-gold-600"
          >
            {calc.inputLabel}
            {/* An arrow pointing down at the slider below, nudging that way now and then to invite a try (held still with "reduce motion" on) */}
            <span
              className="ml-2 inline-block animate-poke-down align-middle text-gold-600"
              aria-hidden="true"
            >
              <ArrowDown className="size-5" strokeWidth={2.75} />
            </span>
          </label>
          {/* Shown with two digits (01 to 20); a text field so the leading zero stays, with the arrow keys still stepping it */}
          <input
            type="text"
            inputMode="numeric"
            maxLength={2}
            value={draft ?? pad(clients)}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '')
              setDraft(digits)
              if (digits) setClients(clamp(Number(digits)))
            }}
            onBlur={() => setDraft(null)}
            onKeyDown={(e) => {
              const step = { ArrowUp: 1, ArrowDown: -1 }[e.key]
              if (!step) return
              e.preventDefault()
              setDraft(null)
              setClients(clamp(clients + step))
            }}
            aria-label={calc.inputLabel}
            className="w-12 rounded-md border border-gold-500/40 bg-surface px-1 py-0.5 text-center font-sans text-2xl font-semibold text-gold-600 lining-nums focus:border-gold-500 focus:outline-none"
          />
        </div>

        {/* The slider: a thin track, solid gold up to the thumb, with the native input laid over it */}
        <div className="relative mt-4 h-4">
          <div
            className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-ink/15"
            aria-hidden="true"
          >
            <div
              className="h-full bg-gold-500"
              style={{ width: `calc(${fill / 100} * (100% - 1rem) + 0.5rem)` }}
            />
          </div>
          <input
            id={`${id}-range`}
            type="range"
            min={calc.min}
            max={calc.max}
            step={1}
            value={clients}
            onChange={(e) => {
              setDraft(null)
              setClients(Number(e.target.value))
            }}
            className="absolute inset-0 range-thin w-full cursor-pointer"
          />
        </div>
        {/* The scale under the slider: the first mark flush with the track's left end, the last flush with its right end, the others centred under where the thumb sits at that value */}
        <div
          className="relative mt-2 h-4 font-sans text-xs text-ink-muted lining-nums"
          aria-hidden="true"
        >
          {calc.ticks.map((tick, i) => {
            const at = (tick - calc.min) / (calc.max - calc.min)
            const first = i === 0
            const last = i === calc.ticks.length - 1
            return (
              <span
                key={tick}
                className={`absolute ${first || last ? '' : '-translate-x-1/2'}`}
                style={
                  first
                    ? { left: 0 }
                    : last
                      ? { right: 0 }
                      : { left: `calc(0.5rem + ${at} * (100% - 1rem))` }
                }
              >
                {pad(tick)}
              </span>
            )
          })}
        </div>

        <dl className="mt-4 space-y-3">
          <Bar
            label={calc.plans.flex}
            sum={flexSum}
            total={flex}
            width={100}
            barClass="bg-ink/35"
          />
          <Bar
            label={calc.plans.premium}
            sum={premiumSum}
            total={premium}
            width={flex > 0 ? (premium / flex) * 100 : 100}
            barClass="bg-gold-500"
          />
        </dl>
      </div>

      {/* The difference: monthly and yearly savings with Premium Flex */}
      <div className="lg:pl-6" aria-live="polite">
        <p className="text-center font-display text-xl text-brand-700">
          {calc.savingsLabel}
        </p>
        {/* The monthly saving, then the yearly one beneath it */}
        <div className="mt-4 grid gap-3">
          <Saving value={saving} label={calc.perMonth} />
          <Saving value={saving * 12} label={calc.perYear} />
        </div>
        {saving === 0 && (
          <p className="mt-3 text-center text-sm text-ink-muted">
            {calc.noSavings}
          </p>
        )}
      </div>
    </section>
  )
}

/** One plan: its name and how its total is worked out, a bar to scale, then the total */
function Bar({
  label,
  sum,
  total,
  width,
  barClass,
}: {
  label: string
  sum: string
  total: number
  width: number
  barClass: string
}) {
  return (
    // Phones: the name on its own line, then the bar and total; wider screens: all three on one line
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[minmax(0,9rem)_minmax(0,1fr)_auto]">
      <dt className="col-span-2 text-sm leading-tight sm:col-span-1">
        <span className="font-bold text-brand-700">{label}</span>
        <span className="block font-sans text-xs text-ink-muted lining-nums">
          ({sum})
        </span>
      </dt>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-ink/10"
        aria-hidden="true"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-500 ease-out ${barClass}`}
          style={{ width: `${width}%` }}
        />
      </div>
      <dd className="font-sans font-bold text-brand-700 lining-nums">
        {money.format(total)}
      </dd>
    </div>
  )
}

/** One saving in its own tile: the figure, then its period on the same line */
function Saving({ value, label }: { value: number; label: string }) {
  return (
    <p className="flex flex-wrap items-baseline justify-center gap-x-2 rounded-lg border border-gold-500/30 bg-gold-500/10 px-3 py-3">
      <span className="font-sans text-3xl leading-none font-semibold text-gold-600 lining-nums">
        {money.format(value)}
      </span>
      <span className="text-sm text-brand-700">{label}</span>
    </p>
  )
}
