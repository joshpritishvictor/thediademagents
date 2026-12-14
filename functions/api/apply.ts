// Cloudflare Pages Function: POST /api/apply
// Saves advisor applications to GoHighLevel (HighLevel API v2, Private Integration token).
//
// Required environment variables (Cloudflare → Workers & Pages → project → Settings →
// Variables and Secrets, stored as encrypted secrets):
//   GHL_API_TOKEN    Private Integration token with "View Contacts" + "Edit Contacts" scopes
//   GHL_LOCATION_ID  Sub-account (location) ID
// Optional:
//   GHL_TAGS         Extra comma-separated tags for every application (default: "advisor-application")

const GHL_API = 'https://services.leadconnectorhq.com'
const GHL_VERSION = '2021-07-28'
const TIMEOUT_MS = 10_000

const LIMITS = {
  firstName: 80,
  lastName: 80,
  email: 254,
  phone: 30,
  brokerage: 120,
  licence: 80,
  experience: 40,
  businessOwnerFocus: 80,
  interest: 60,
  preferredContact: 40,
  intent: 40,
  message: 3000,
} as const

type Field = keyof typeof LIMITS
export type Submission = Record<Field, string> & { consent: boolean; smsConsent: boolean }

/** Where an application came from, shown in GoHighLevel */
export type ApplicationSource = 'form' | 'assistant'

/** Variables Cloudflare passes to the function (see .env.example) */
export type Env = {
  GHL_API_TOKEN?: string
  GHL_LOCATION_ID?: string
  GHL_TAGS?: string
}

/**
 * Custom contact fields in GoHighLevel, one column per form answer, so applications
 * can be filtered and reported on. Created once per sub-account with `npm run ghl:fields`
 * (scripts/ghl-custom-fields.ts); the key is what GoHighLevel derives from the name.
 */
export const CUSTOM_FIELDS = {
  licence: { name: 'Licence status', key: 'licence_status' },
  experience: { name: 'Years advising', key: 'years_advising' },
  businessOwnerFocus: {
    name: 'Business owner clients',
    key: 'business_owner_clients',
  },
  interest: { name: 'Service of interest', key: 'service_of_interest' },
  preferredContact: {
    name: 'Preferred contact method',
    key: 'preferred_contact_method',
  },
  intent: { name: 'Application intent', key: 'application_intent' },
  message: {
    name: 'Application message',
    key: 'application_message',
    long: true,
  },
  consent: { name: 'Marketing consent', key: 'marketing_consent' },
} satisfies Partial<
  Record<keyof Submission, { name: string; key: string; long?: boolean }>
>

/** Values for the custom fields above; GoHighLevel matches them by key */
function customFieldValues(data: Submission) {
  const values: Record<keyof typeof CUSTOM_FIELDS, string> = {
    licence: data.licence,
    experience: data.experience,
    businessOwnerFocus: data.businessOwnerFocus,
    interest: data.interest,
    preferredContact: data.preferredContact,
    intent: data.intent || 'Application',
    message: data.message,
    consent: data.consent ? 'Yes' : 'No',
  }
  return (Object.keys(values) as (keyof typeof values)[]).map((field) => ({
    key: CUSTOM_FIELDS[field].key,
    field_value: values[field],
  }))
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^[+()\-.\s\d]{7,30}$/
// Tags come from dropdown answers; only allow plain text so nothing odd reaches the CRM
const SAFE_TAG = /^[\w &/,-]{1,60}$/

const json = (body: object, status = 200) => Response.json(body, { status })

/** Trims, length-limits and type-checks the untrusted request body */
export function parseSubmission(body: unknown): Submission | string {
  if (typeof body !== 'object' || body === null) return 'Invalid request.'
  const raw = body as Record<string, unknown>

  const data = {} as Submission
  for (const [field, max] of Object.entries(LIMITS) as [Field, number][]) {
    const value = raw[field]
    data[field] = typeof value === 'string' ? value.trim().slice(0, max) : ''
  }
  data.consent = raw.consent === 'yes' || raw.consent === true
  data.smsConsent = raw.smsConsent === 'yes' || raw.smsConsent === true

  if (!data.firstName || !data.lastName) return 'Please enter your name.'
  if (!EMAIL.test(data.email)) return 'Please enter a valid email address.'
  if (!PHONE.test(data.phone)) return 'Please enter a valid phone number.'
  if (!data.licence) return 'Please tell us your licence status.'
  if (!data.experience) return 'Please tell us how long you have been advising.'
  return data
}

/**
 * One GoHighLevel API call. POSTs `body` as JSON, or GETs when body is null.
 * Conversations endpoints need the older API version (`version`).
 */
export async function ghl(
  path: string,
  token: string,
  body: object | null,
  version = GHL_VERSION,
) {
  const response = await fetch(`${GHL_API}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Version: version,
      ...(body && { 'Content-Type': 'application/json' }),
      Accept: 'application/json',
    },
    ...(body && { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) {
    // Logged server-side only; never sent to the browser
    throw new Error(
      `GHL ${path} ${response.status}: ${(await response.text()).slice(0, 500)}`,
    )
  }
  return response.json() as Promise<Record<string, unknown>>
}

function buildNote(data: Submission, via: ApplicationSource) {
  const lines = [
    via === 'assistant'
      ? 'Advisor website — application (taken by the AI assistant in the chat)'
      : 'Advisor website — application',
    '',
    `Service of interest: ${data.interest || '—'}`,
    `Intent: ${data.intent || 'Application'}`,
    `Brokerage / MGA: ${data.brokerage || '—'}`,
    `Licence status: ${data.licence}`,
    `Years advising: ${data.experience}`,
    `Business owner clients: ${data.businessOwnerFocus || '—'}`,
    `Preferred contact method: ${data.preferredContact || '—'}`,
    `Consent to electronic communications: ${data.consent ? 'Yes' : 'No'}`,
    `Consent to text messages (SMS): ${data.smsConsent ? 'Yes' : 'No'}`,
    `Submitted: ${new Date().toISOString()}`,
  ]
  if (data.message) lines.push('', 'Message:', data.message)
  return lines.join('\n')
}

/**
 * Saves a checked application to GoHighLevel: creates or updates the contact with the
 * custom fields, then adds the tags and a note. Throws if the contact can't be saved.
 * Used by the form (below) and by the AI assistant (functions/api/assistant.ts).
 */
export async function saveApplication(
  data: Submission,
  {
    token,
    locationId,
    tags: ghlTags,
  }: { token: string; locationId: string; tags?: string },
  via: ApplicationSource,
) {
  const tags = [
    ...(ghlTags ?? 'advisor-application').split(','),
    ...(via === 'assistant' ? ['ai-assistant'] : []),
    data.interest,
    data.intent,
    data.consent ? 'marketing-consent' : '',
    data.smsConsent ? 'sms-consent' : '',
  ]
    .map((tag) => tag.trim().toLowerCase())
    .filter((tag) => SAFE_TAG.test(tag))

  // Creates the contact, or updates the existing one with the same email/phone.
  // Tags are NOT sent here: upsert replaces the whole tag list, which would wipe
  // a returning contact's earlier tags (including marketing-consent).
  const { contact } = (await ghl('/contacts/upsert', token, {
    locationId,
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    phone: data.phone,
    ...(data.brokerage && { companyName: data.brokerage }),
    source:
      via === 'assistant'
        ? 'Advisor website application (AI assistant)'
        : 'Advisor website application',
    customFields: customFieldValues(data),
  })) as { contact?: { id?: string } }

  if (contact?.id) {
    // The contact is already saved, so these shouldn't fail the submission
    const results = await Promise.allSettled([
      // Adds to the existing tags; "advisor-application" can trigger the follow-up workflow
      ghl(`/contacts/${contact.id}/tags`, token, { tags }),
      ghl(`/contacts/${contact.id}/notes`, token, {
        body: buildNote(data, via),
      }),
    ])
    for (const result of results) {
      if (result.status === 'rejected') {
        console.error('Application: follow-up request failed', result.reason)
      }
    }
  }
}

export async function POST(request: Request, env: Env) {
  const token = env.GHL_API_TOKEN
  const locationId = env.GHL_LOCATION_ID
  if (!token || !locationId) {
    console.error('Apply form: GHL_API_TOKEN or GHL_LOCATION_ID is not set')
    return json({ error: 'The form is not configured yet.' }, 500)
  }

  // Only accept submissions from our own pages
  const origin = request.headers.get('origin')
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return json({ error: 'Forbidden.' }, 403)
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return json({ error: 'Invalid request.' }, 400)
  }

  // Honeypot: real visitors never see this field, so pretend success to bots
  if ((body as Record<string, unknown>)?.website) return json({ ok: true })

  const data = parseSubmission(body)
  if (typeof data === 'string') return json({ error: data }, 400)

  try {
    await saveApplication(
      data,
      { token, locationId, tags: env.GHL_TAGS },
      'form',
    )
    return json({ ok: true })
  } catch (error) {
    console.error('Apply form: GoHighLevel request failed', error)
    return json({ error: 'Could not send your application.' }, 502)
  }
}

// Cloudflare Pages routes POST /api/apply to this export; the dev plugin calls it the same way
export const onRequestPost = (context: { request: Request; env: Env }) =>
  POST(context.request, context.env)
