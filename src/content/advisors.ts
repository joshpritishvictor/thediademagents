import {
  BadgeCheck,
  Briefcase,
  Calculator,
  CalendarCheck,
  ClipboardList,
  FileText,
  Handshake,
  Megaphone,
  MessagesSquare,
  Receipt,
  RefreshCw,
  Scale,
  Star,
  Users,
  type LucideIcon,
} from 'lucide-react'

import { site } from './site'

const brand = site.shortName

export const hero = {
  eyebrow: 'For Insurance Advisors',
  headline: ['Spend Less Time Prospecting.', 'More Time Advising.'],
  body: `We handle what happens before the meeting so you can focus on what happens in it. Targeted acquisition, structured qualification, and an independent CPA at the table, so the objections that kill most files never come up.`,
}

export const disc = {
  eyebrow: 'What Sets Us Apart',
  heading: ['Before you ever meet a client,', 'we’ve already done the work.'],
  paragraphs: [
    'Most lead generation companies hand you a name and a phone number. What happens next is your problem.',
    `${brand} is different, we are not a lead generation company. Before any advisor introduction is made, every prospective client goes through our structured D.I.S.C. process.`,
  ],
  quote: {
    text: 'No cold introductions. No discovery from scratch. No wasted meetings.',
  },
  stages: [
    {
      letter: 'D',
      title: 'Discovery',
      body: 'We explore their business structure, retained earnings, and financial gaps so you arrive knowing their pain points before the first conversation.',
    },
    {
      letter: 'I',
      title: 'Intake',
      body: 'We complete a full Financial Needs Analysis (FNA) by capturing family priorities, existing coverage, and any gaps in protection.',
    },
    {
      letter: 'S',
      title: 'Strategic',
      body: 'We identify which professional disciplines are most relevant (insurance, accounting, investments, legal) and coordinate the right team for the meeting.',
    },
    {
      letter: 'C',
      title: 'Consult',
      body: 'The client confirms their availability and a meeting is scheduled. We strive to bring every decision-maker into the consult, setting you up for success from the first conversation.',
    },
  ],
  result:
    'You walk in knowing exactly who you’re meeting, what they need, and who else is at the table.',
}

export const problem = {
  heading: ['The objections we help', 'you handle.'],
  /** Label on each slide's answer */
  answerLabel: `How ${brand} solves it`,
  /** The objections advisors hear, one slide each: the client's words, what they do to a file, and the answer */
  objections: [
    {
      title: 'The Accountant Objection',
      eyebrow: 'The deal-killer',
      quote:
        'This sounds incredible, but I need to run this by my accountant first. Why hasn’t my accountant told me about this?',
      tagline: 'The objection that stalls corporate files',
      answer: `The file doesn’t enter limbo waiting weeks for an accountant who wasn’t in the room. ${brand} brings an independent Chartered Professional Accountant (CPA) to the table for the consult to address corporate tax rules, retained earnings, and structure in real time.`,
    },
    {
      title: 'The Decision-Maker Runaround',
      eyebrow: 'The delay tactic',
      quote:
        'I love this strategy, but I need to talk to my spouse and business partners before I can make any decisions.',
      tagline: 'The runaround that kills closing momentum',
      answer:
        'During our 10–15 minute D.I.S.C. intake call, our Client Relationship Managers identify all voting shareholders, partners, and spouses in advance. We confirm that every primary decision-maker is present at the consultation so you never have to pitch twice.',
    },
    {
      title: 'The Legal Complexity Stall',
      eyebrow: 'The structural excuse',
      quote:
        'We need to update our shareholder agreement and restructure our holding company before we can touch this.',
      tagline: 'The roadblock that shelves complex plans',
      answer: `Legal and corporate roadblocks don’t derail the opportunity. ${brand} coordinates an established network of independent legal professionals who handle corporate restructuring, shareholder agreements, and contract execution, keeping the file moving without ever stalling.`,
    },
    {
      title: 'The Cash-Flow Uncertainty',
      eyebrow: 'The unqualified time-waster',
      quote:
        'This makes complete sense, but we simply don’t have the funds or cash flow to commit to this right now.',
      tagline: 'The objection that proves the lead was unvetted',
      answer: `You never spend your valuable advisory time in meetings with cash-strapped leads. ${brand}’s front-end qualification screens for corporate surplus and cash-flow capacity before anything is booked. If a prospect isn’t in a position to act, they don’t reach your calendar. They stay in our nurture pipeline until they are.`,
    },
  ] satisfies {
    title: string
    eyebrow: string
    quote: string
    tagline: string
    answer: string
  }[],
}

export const benefits = {
  eyebrow: 'Where We Help',
  heading: ['Four things you’ll', 'never deal with again.'],
  items: [
    {
      title: 'Hours lost to cold prospecting',
      body: 'Every hour spent chasing unqualified leads is an hour not spent advising clients who actually need you.',
    },
    {
      title: 'No intake done before the meeting',
      body: 'Walking into a meeting without knowing the client’s real financial picture means starting from scratch every time.',
    },
    {
      title: 'The accountant objection stalls files',
      body: 'Without an accountant in the room, corporate tax questions create delays that kill momentum and close rates.',
    },
    {
      title: 'Legal and corporate gaps slow everything down',
      body: 'When clients need corporate restructuring or shareholder agreements, you have no one to pass to. The file stalls.',
    },
  ] satisfies { title: string; body: string }[],
}

/** A channel a service reaches people through; drawn with its brand mark by <ChannelIcon> */
export type Channel =
  | 'facebook'
  | 'instagram'
  | 'tiktok'
  | 'youtube'
  | 'linkedin'
  | 'googleads'
  | 'email'
  | 'phone'
  | 'text'

export type ComparisonItem = {
  /** Bold opening phrase, when the item has one */
  lead?: string
  text: string
  /** Which services include it */
  plans: Plan['id'][]
  /** Shown as a row of marks under the text */
  channels?: Channel[]
}

export type ComparisonGroup = {
  label: string
  items: ComparisonItem[]
}

const both: Plan['id'][] = ['flex', 'premium']

export type ProcessStep = {
  icon: LucideIcon
  label: string
  title: string
  body: string
  /** Set apart in the list: the step that makes the service different */
  featured?: boolean
  /** Platforms or contact methods the step uses, shown as badges under the text */
  channels?: Channel[]
}

export const solution = {
  eyebrow: 'What we take off your plate',
  heading: ['The', `${brand}`, 'difference.'],
  body: 'No cold lists. No chasing. We pre-qualify every client, get them hot, and pave a clear path for you to close. Everything in between, we handle.',
  /** The process end to end, in the order it happens */
  steps: [
    {
      icon: Megaphone,
      label: 'Step One',
      title: 'Targeted Digital Advertising',
      body: 'We run the targeted digital advertising campaigns across the platforms your future clients already use.',
      channels: [
        'facebook',
        'instagram',
        'tiktok',
        'youtube',
        'linkedin',
        'googleads',
      ],
    },
    {
      icon: MessagesSquare,
      label: 'Step Two',
      title: 'Personal Outreach',
      body: 'We personally reach out to every interested prospect.',
      channels: ['email', 'phone', 'text'],
    },
    {
      icon: ClipboardList,
      label: 'Step Three',
      title: 'D.I.S.C. Intake',
      body: 'We gather the business background and key priorities through our custom DISC process, so you walk in fully prepared',
    },
    {
      icon: CalendarCheck,
      label: 'Step Four',
      title: 'Meeting Scheduled',
      body: 'We schedule the meeting at the client’s convenience.',
    },
    {
      icon: Calculator,
      label: `Step Five: The ${brand} Advantage`,
      title: 'Independent CPA at the Table',
      body: 'Our In-House accountant attends every meeting alongside you.',
      featured: true,
    },
    {
      icon: Scale,
      label: 'Step Six',
      title: 'Legal Support on Call',
      body: 'Lawyers available for corporate and legal needs.',
    },
    {
      icon: BadgeCheck,
      label: 'Step Seven',
      title: 'You Give the Advice',
      body: 'You focus entirely on providing advice.',
    },
    {
      icon: RefreshCw,
      label: 'Step Eight',
      title: 'Follow-Up & Coordination',
      body: 'We handle all follow-up and appointment coordination.',
    },
  ] satisfies ProcessStep[],
  /** What each service includes, grouped by where it happens in the process; a column lists only its own items */
  groups: [
    {
      label: 'Client acquisition',
      items: [
        {
          text: 'Targeted digital client acquisition campaigns',
          plans: both,
          channels: [
            'facebook',
            'instagram',
            'tiktok',
            'youtube',
            'linkedin',
            'googleads',
          ],
        },
        {
          text: 'Personal prospect engagement and qualification',
          plans: both,
          channels: ['email', 'phone', 'text'],
        },
      ],
    },
    {
      label: 'Before the meeting',
      items: [
        { text: 'D.I.S.C. process completed before your meeting', plans: both },
        {
          text: 'Appointments booked into your calendar (no-shows rescheduled or replaced)',
          plans: both,
        },
      ],
    },
    {
      label: 'At the meeting',
      items: [
        {
          text: 'Our in-house accountant at every coordinated meeting',
          plans: both,
        },
        {
          text: 'Access to independent legal professionals when needed',
          plans: both,
        },
      ],
    },
    {
      label: 'After the meeting',
      items: [
        {
          text: 'Dedicated follow-up support to keep prospective clients engaged after their meetings',
          plans: both,
        },
        {
          lead: 'Priority access to reassigned clients:',
          text: 'first consideration for suitable opportunities released by other advisors',
          plans: both,
        },
      ],
    },
    {
      label: 'Partnership and support',
      items: [
        {
          lead: 'Senior Advisor Partnership:',
          text: 'co-advise with an experienced advisor on eligible cases.',
          plans: both,
        },
        {
          text: 'Regular advisor check-ins and performance reviews',
          plans: both,
        },
        {
          text: 'Dedicated administrative and coordination support',
          plans: both,
        },
      ],
    },
  ] satisfies ComparisonGroup[],
}

export const process = {
  eyebrow: 'Advisor Support & Performance Reviews',
  heading: [
    'An ongoing working relationship,',
    'not a one-time lead delivery.',
  ],
  body: 'Through regular advisor check-ins, appointment tracking, and performance reviews, we identify what’s working, refine the process, and ensure your pipeline continues to grow over time.',
}

export type Plan = {
  id: 'flex' | 'premium'
  label: string
  name: string
  tagline: string
  price: string
  period: string
  note: string
  features: string[]
  footnote?: string
  cta: string
  featured?: boolean
  badge?: string
}

export const pricing = {
  eyebrow: 'Pay As You Go',
  heading: ['Choose the Service That Fits', 'Your Practice'],
  plans: [
    {
      id: 'flex',
      label: `${brand}`,
      name: 'Flex',
      tagline: 'Qualified Appointments. Greater Flexibility.',
      price: '$750',
      period: 'per client + GST, on a 6-month contract',
      note: '+ $1,500 per month management fee + GST',
      features: [
        'Targeted digital client acquisition campaigns',
        'Personal prospect engagement and qualification',
        'D.I.S.C. intake completed before your meeting',
        'Independent CPA at every coordinated meeting',
        'Appointment scheduling at client’s convenience',
        'Appointment administration and tracking',
        'Access to independent legal professionals when needed',
      ],
      footnote:
        'Every client is the same price, with no discount from the 5th client.',
      cta: `Explore ${brand} Flex`,
    },
    {
      id: 'premium',
      label: `${brand}`,
      name: 'Premium Flex',
      tagline: 'Your Comprehensive Acquisition & Coordination Service.',
      price: '$750',
      period:
        'per client + GST for the first 4 clients each month, then $500 + GST',
      note: 'On a 1-year or 2-year contract, with no maximum. Founding offer for the first 20 advisors.',
      features: [
        `Everything in ${brand} Flex`,
        'Comprehensive targeted acquisition campaigns',
        'Dedicated client qualification and discovery process',
        'Full D.I.S.C. intake coordination',
        'Independent CPA at every coordinated meeting',
        'Access to independent legal professionals when needed',
        'Ongoing prospective-client follow-up and relationship tracking',
        'Regular advisor check-ins and performance reviews',
        'Dedicated administrative and coordination support',
      ],
      cta: `Apply for ${brand} Premium Flex`,
      featured: true,
      badge: `${brand} Premium Flex Founding Offer`,
    },
  ] satisfies Plan[],
  disclaimer: `Both plans charge a management fee of $1,500 + GST per month, plus a per-client fee. The management fee does not cover ad spend. No minimum or maximum client volume is guaranteed. ${brand} Flex is on a 6-month contract at $750 + GST per client. ${brand} Premium Flex is on a 1-year or 2-year contract at $750 + GST per client for the first 4 clients each month, then $500 + GST per client. Founding offer, ${brand} Premium Flex only: the first 20 advisors to enrol get 1 month free on a 1-year contract, or 3 months free on a 2-year contract. A free month means no management fee and no per-client fees that month. There is no offer on ${brand} Flex. All regulated professional services are provided by independent licensed professionals.`,
}

/** One line of a plan's terms; both plans list the same labels in the same order, so the cards compare row by row */
export type FeeTerm = {
  label: string
  value: string
  /** Shown beside the label on the term's tile */
  icon: LucideIcon
  /** Set in gold: the terms to draw the eye to on this plan */
  highlight?: boolean
}

export type FeePlan = {
  id: Plan['id']
  name: string
  /** The per-client prices, one line each: the figure (with the plan's tax), then when it applies */
  prices: { label: string; figure: string }[]
  tax: string
  /** How the plan works, term by term */
  terms: FeeTerm[]
  /** An offer set out as its own highlighted box after the terms, level with the other card's last term */
  offer?: {
    label: string
    badge: string
    /** Each deal as a large figure and the contract it comes with */
    deals: { value: string; when: string }[]
    note: string
    /** An optional price shown in the box after the deals (with the plan's tax) */
    price?: { figure: string; label: string }
  }
  featured?: boolean
}

/** What each service costs: how each plan charges and differs, then the management fee both share and what it includes */
export const fees = {
  /**
   * The savings calculator: what a month of per-client fees costs on each
   * plan, and the difference. The rates must match the prices on the cards.
   */
  calculator: {
    eyebrow: 'See your savings with Premium Flex',
    title: ['See your savings', 'with Premium Flex'],
    body: 'The more clients you take on each month, the more you save.',
    inputLabel: 'Clients per month',
    min: 1,
    max: 20,
    start: 8,
    ticks: [1, 5, 10, 15, 20],
    rates: {
      /** Every client on Flex, and the first clients each month on Premium Flex */
      base: 750,
      /** Each client on Premium Flex after the first `threshold` in a month */
      reduced: 500,
      threshold: 4,
    },
    plans: { flex: 'Flex', premium: 'Premium Flex' },
    savingsLabel: 'Your savings',
    perMonth: 'Per month',
    perYear: 'Per year',
    /** Shown while the client count is at or under the threshold, when both plans cost the same */
    noSavings: 'Both plans cost the same for your first 4 clients each month.',
  },
  /** Heading for what the management fee includes (solution.groups), the same on both plans */
  includedLabel: 'What’s included with both plans',
  /** The words beside the heading that open and close the list */
  includedToggle: { show: 'Show all', hide: 'Hide' },
  /** The management fee, the same on both services, and what it covers */
  management: {
    label: 'One management fee, both plans.',
    /** Follows the label on the same line, on the same line */
    promise: 'We chase the client so you never have to.',
    price: '$1,500',
    text: 'per month + GST',
  },
  plans: [
    {
      id: 'flex',
      name: 'Flex',
      prices: [{ label: 'per client, for every client', figure: '$750' }],
      tax: '+ GST',
      terms: [
        { label: 'Contract', value: '6 months', icon: FileText },
        { label: 'Monthly clients', value: 'You choose', icon: Users },
        {
          label: 'Billed',
          value: 'After each meeting',
          icon: Receipt,
        },
      ],
    },
    {
      id: 'premium',
      name: 'Premium Flex',
      prices: [
        {
          label: 'per client, from the 5th client per month',
          figure: '$500',
        },
      ],
      tax: '+ GST',
      terms: [
        {
          label: 'Contract',
          value: '1 or 2 years',
          icon: FileText,
          highlight: true,
        },
        {
          label: 'Monthly clients',
          value: 'You choose, no cap',
          icon: Users,
          highlight: true,
        },
        {
          label: 'Billed',
          value: 'After each meeting',
          icon: Receipt,
          highlight: true,
        },
      ],
      offer: {
        label: 'Founding offer',
        badge: 'First 20 advisors only',
        deals: [
          { value: '1 month free', when: 'on a 1-year contract' },
          { value: '3 months free', when: 'on a 2-year contract' },
        ],
        note: 'No management fee and no per-client fees in a free month.',
        price: {
          figure: '$750',
          label: 'per client, for clients 1 to 4 each month',
        },
      },
      featured: true,
    },
  ] satisfies FeePlan[],
}

export const who = {
  eyebrow: `Who Thrives With ${brand}`,
  heading: ['The advisors who get the most from', `${brand}`],
  intro: `${brand} works best for advisors who are ready to spend less time chasing leads and more time doing what they’re best at building relationships and providing meaningful advice to business owners who need it.`,
  profile: {
    eyebrow: 'The profile',
    heading: ['What the advisors who thrive', 'have in common.'],
  },
  traits: [
    {
      icon: BadgeCheck,
      label: 'Licensed',
      title: 'You’re licensed and active in Alberta',
      body: 'You hold an appropriate insurance licence in Alberta and are in good standing, ready to engage clients professionally from day one.',
    },
    {
      icon: Briefcase,
      label: 'Business Owners',
      title: 'Business owners are your sweet spot',
      body: 'You understand incorporated business owners and the unique corporate planning considerations they face, or you’re ready to make them your focus.',
    },
    {
      icon: Handshake,
      label: 'Collaboration',
      title: 'You enjoy collaborative meetings',
      body: 'Having an accountant and lawyer at the table energizes you. You see it as a better client experience, not competition.',
    },
    {
      icon: Star,
      label: 'Client First',
      title: 'You lead with the client’s interests',
      body: 'You give advice you’d give your own family. Long-term relationships matter more to you than short-term close rates.',
    },
    {
      icon: CalendarCheck,
      label: 'Follow-Through',
      title: 'You show up and follow through',
      body: 'You attend your scheduled meetings, follow up with us thoughtfully, and take the time to serve clients properly, not just get signatures.',
    },
  ] satisfies {
    icon: LucideIcon
    /** A word or two, shown on the trait's collapsed panel */
    label: string
    title: string
    body: string
  }[],
  aside: {
    heading: ['We Build the Connections.', 'You Build the Relationships.'],
    paragraphs: [
      'Growing an advisory practice should not depend entirely on cold calling, personal referrals, or managing every marketing responsibility yourself.',
      `${brand} connects targeted client acquisition with professional collaboration, ongoing coordination, and administrative support, so you can focus on what you do best.`,
      'Your expertise. Our system. One integrated approach.',
    ],
    founding: {
      title: `${brand} Premium Flex Founding Offer: Limited Availability`,
      body: `The first 20 advisors to enrol in ${brand} Premium Flex get free months. That’s 1 month free on a 1-year contract, or 3 months free on a 2-year contract. A free month means no management fee and no per-client fees that month. Only 20 spots are available at this deal. There is no offer on ${brand} Flex.`,
      spots: 20,
      spotsLabel: [`${brand} Premium Flex`, 'Founding Spots Available'],
    },
  },
}

export const testimonials = {
  eyebrow: 'Trusted By Advisors',
  heading: ['What Our Advisors', 'Say'],
  placeholder: `Advisor testimonials and case studies coming soon. ${brand} is currently onboarding its first ${brand} Premium Flex advisors. If you’re interested in securing one of the 20 founding spots, apply below.`,
}

export const finalCta = {
  heading: ['Ready to spend more time', 'advising and less time prospecting?'],
  body: `Apply to become a ${brand} Advisor and learn more about how our system works.`,
}
