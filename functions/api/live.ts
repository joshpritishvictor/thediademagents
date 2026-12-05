// Cloudflare Pages Function: POST /api/live
// Live chat between a visitor in the assistant (Crest) and the team in GoHighLevel.
//
// The handoff starts in the assistant (functions/api/assistant.ts): when a visitor asks
// for a person, the assistant collects their name, phone and email and calls
// startLiveChat below. That creates or updates the contact, opens a conversation in
// GoHighLevel → Conversations with the chat transcript, and tags the contact
// "crest-live-chat" (a workflow can notify the team or hand it to Conversation AI).
// From then on the chat window talks to this endpoint:
//
//   { action: 'send', session, text }   → { ok: true }      visitor message into the conversation
//   { action: 'poll', session, since }  → { replies: [{ id, text, at }] }
//                                         replies sent from GoHighLevel after `since` (ms),
//                                         by a team member or by Conversation AI
//
// `session` is issued by startLiveChat and signed, so a visitor can only reach their own
// conversation.
//
// Environment variables (as for functions/api/apply.ts):
//   GHL_API_TOKEN     Private Integration token; also needs the scopes
//                     conversations.readonly, conversations.write,
//                     conversations/message.readonly, conversations/message.write
//   GHL_LOCATION_ID   Sub-account (location) ID
// Optional:
//   LIVE_CHAT_SECRET  Key that signs sessions (default: derived from GHL_API_TOKEN)
//   GHL_LIVE_TAGS     Comma-separated tags for a handoff (default: "crest-live-chat")
//
// Website chat channel (like thediadem.ca): with the "Diadem Advisors Chat" marketplace
// app installed (./chat-connect.ts) and GHL_CHAT_PROVIDER_ID set to its conversation
// provider, visitor messages arrive through that custom provider, so the team and
// Conversation AI reply on the same channel and GoHighLevel delivers the replies to
// /api/live-webhook instead of texting or emailing the visitor. Without it, or if the
// provider call fails, messages use the built-in Live_Chat type with GHL_API_TOKEN.
//   GHL_CHAT_PROVIDER_ID   the app's conversation provider ID
//   GHL_CHAT_MESSAGE_TYPE  message type for that provider (default: SMS, its type)

import { ghl } from './apply.ts'
import { appToken, type AppEnv } from './chat-connect.ts'

/** Conversations endpoints use this API version */
const CONVERSATIONS_VERSION = '2021-04-15'
/** How the visitor's messages appear in GoHighLevel (the web chat channel) */
const MESSAGE_TYPE = 'Live_Chat'
/** A session stops working after this long; the visitor can start a new chat */
const SESSION_TTL_MS = 24 * 60 * 60_000
const LIMITS = { text: 2000, transcript: 12_000, name: 160 }
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^[+()\-.\s\d]{7,30}$/
const SAFE_TAG = /^[\w &/,-]{1,60}$/

export type Env = AppEnv & {
  GHL_API_TOKEN?: string
  GHL_LOCATION_ID?: string
  LIVE_CHAT_SECRET?: string
  GHL_LIVE_TAGS?: string
  GHL_CHAT_PROVIDER_ID?: string
  GHL_CHAT_MESSAGE_TYPE?: string
}

export type Reply = { id: string; text: string; at: number }

const json = (body: object, status = 200) => Response.json(body, { status })

/* ---- Sessions: "<conversationId>.<issuedAt>.<signature>" ---- */

const encoder = new TextEncoder()

async function signature(env: Env, payload: string) {
  const secret = env.LIVE_CHAT_SECRET || `live-chat:${env.GHL_API_TOKEN}`
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const bytes = new Uint8Array(
    await crypto.subtle.sign('HMAC', key, encoder.encode(payload)),
  )
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

async function issueSession(env: Env, conversationId: string) {
  const payload = `${conversationId}.${Date.now()}`
  return `${payload}.${await signature(env, payload)}`
}

/** The conversation a session belongs to, or null if it is forged or expired */
async function openSession(env: Env, session: unknown) {
  if (typeof session !== 'string' || session.length > 200) return null
  const [conversationId, issued, sig] = session.split('.')
  if (!conversationId || !/^[\w-]{1,64}$/.test(conversationId)) return null
  if (!/^\d{13}$/.test(issued) || Date.now() - Number(issued) > SESSION_TTL_MS)
    return null
  const expected = await signature(env, `${conversationId}.${issued}`)
  // Constant-time comparison
  if (!sig || sig.length !== expected.length) return null
  let diff = 0
  for (let i = 0; i < sig.length; i++)
    diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i)
  return diff === 0 ? conversationId : null
}

/* ---- GoHighLevel ---- */

function credentials(env: Env) {
  const token = env.GHL_API_TOKEN
  const locationId = env.GHL_LOCATION_ID
  return token && locationId ? { token, locationId } : null
}

/** The contact's existing conversation, or a new one */
async function conversationFor(
  token: string,
  locationId: string,
  contactId: string,
) {
  const found = (await ghl(
    `/conversations/search?locationId=${encodeURIComponent(locationId)}&contactId=${encodeURIComponent(contactId)}&limit=1`,
    token,
    null,
    CONVERSATIONS_VERSION,
  )) as { conversations?: { id?: string }[] }
  const existing = found.conversations?.[0]?.id
  if (existing) return existing

  const created = (await ghl(
    '/conversations/',
    token,
    { locationId, contactId },
    CONVERSATIONS_VERSION,
  )) as { conversation?: { id?: string }; id?: string }
  const id = created.conversation?.id ?? created.id
  if (!id) throw new Error('GHL /conversations/: no conversation id')
  return id
}

/**
 * Adds a visitor message to the conversation: through the app's Website chat provider
 * when it is installed, otherwise (or if that fails) as a built-in Live_Chat message
 */
async function postInbound(env: Env, conversationId: string, message: string) {
  const providerId = env.GHL_CHAT_PROVIDER_ID?.trim()
  if (providerId) {
    try {
      const token = await appToken(env)
      if (token) {
        return await ghl(
          '/conversations/messages/inbound',
          token,
          {
            type: env.GHL_CHAT_MESSAGE_TYPE?.trim() || 'SMS',
            conversationProviderId: providerId,
            conversationId,
            message,
          },
          CONVERSATIONS_VERSION,
        )
      }
    } catch (error) {
      console.error(
        'Live chat: Website chat provider failed; using Live_Chat',
        error,
      )
    }
  }
  return ghl(
    '/conversations/messages/inbound',
    env.GHL_API_TOKEN!,
    { type: MESSAGE_TYPE, conversationId, message },
    CONVERSATIONS_VERSION,
  )
}

export type LiveChatDetails = {
  name: string
  phone: string
  email: string
  /** Why they want to talk to someone, in a sentence */
  topic?: string
}

/** Checks the details the assistant collected; returns a problem to fix, or the cleaned details */
export function parseLiveChatDetails(
  input: Record<string, unknown>,
): LiveChatDetails | string {
  const text = (value: unknown, max: number) =>
    typeof value === 'string' ? value.trim().slice(0, max) : ''
  const details = {
    name: text(input.name, LIMITS.name),
    phone: text(input.phone, 30),
    email: text(input.email, 254),
    topic: text(input.topic, 300),
  }
  if (!details.name) return 'Ask for their name.'
  if (!PHONE.test(details.phone) || details.phone.replace(/\D/g, '').length < 7)
    return 'The phone number does not look valid; ask them to check it.'
  if (!EMAIL.test(details.email))
    return 'The email address does not look valid; ask them to check it.'
  return details
}

/**
 * Hands a chat to the team: creates or updates the contact, opens their conversation
 * with the transcript and tags them. Returns the session the chat window uses from
 * then on. Throws if GoHighLevel can't be reached or isn't configured.
 */
export async function startLiveChat(
  details: LiveChatDetails,
  transcript: string,
  env: Env,
) {
  const creds = credentials(env)
  if (!creds) throw new Error('GHL_API_TOKEN or GHL_LOCATION_ID is not set')
  const { token, locationId } = creds

  const [firstName, ...rest] = details.name.split(/\s+/)
  // Tags are added separately: upsert would replace the contact's existing tags
  const { contact } = (await ghl('/contacts/upsert', token, {
    locationId,
    firstName,
    ...(rest.length && { lastName: rest.join(' ') }),
    email: details.email,
    phone: details.phone,
    source: 'Advisor website chat (Crest)',
  })) as { contact?: { id?: string } }
  if (!contact?.id) throw new Error('GHL /contacts/upsert: no contact id')

  // Tagged before the first message: the "Crest" Conversation AI agent in GoHighLevel
  // only answers contacts with this tag, and workflows can start from it
  const tags = (env.GHL_LIVE_TAGS ?? 'crest-live-chat')
    .split(',')
    .map((tag) => tag.trim().toLowerCase())
    .filter((tag) => SAFE_TAG.test(tag))
  if (tags.length) {
    // A tag failure shouldn't stop the visitor reaching the team
    await ghl(`/contacts/${contact.id}/tags`, token, { tags }).catch((error) =>
      console.error('Live chat: tagging failed', error),
    )
  }

  const conversationId = await conversationFor(token, locationId, contact.id)
  const body = [
    `💬 Live chat request from the advisor website${details.topic ? `: ${details.topic}` : ''}`,
    'Reply here and the visitor sees it in the chat window.',
    '',
    'Conversation so far:',
    transcript.slice(-LIMITS.transcript),
  ].join('\n')
  await postInbound(env, conversationId, body)
  return issueSession(env, conversationId)
}

type GhlMessage = {
  id?: string
  body?: string
  direction?: string
  dateAdded?: string
  messageType?: string
}

/** Messages sent from GoHighLevel (team or Conversation AI) after `since` */
async function repliesSince(
  token: string,
  conversationId: string,
  since: number,
): Promise<Reply[]> {
  const data = (await ghl(
    `/conversations/${encodeURIComponent(conversationId)}/messages?limit=30`,
    token,
    null,
    CONVERSATIONS_VERSION,
  )) as { messages?: { messages?: GhlMessage[] } | GhlMessage[] }
  const list = Array.isArray(data.messages)
    ? data.messages
    : (data.messages?.messages ?? [])
  return list
    .filter(
      (m) =>
        m.direction === 'outbound' &&
        m.id &&
        m.body?.trim() &&
        !m.messageType?.startsWith('TYPE_ACTIVITY'),
    )
    .map((m) => ({
      id: m.id!,
      text: m.body!.trim().slice(0, 4000),
      at: Date.parse(m.dateAdded ?? '') || 0,
    }))
    .filter((m) => m.at > since)
    .sort((a, b) => a.at - b.at)
}

export async function POST(request: Request, env: Env) {
  const creds = credentials(env)
  if (!creds) {
    console.error('Live chat: GHL_API_TOKEN or GHL_LOCATION_ID is not set')
    return json({ error: 'Live chat is not configured.' }, 503)
  }

  // Only our own pages
  const origin = request.headers.get('origin')
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return json({ error: 'Forbidden.' }, 403)
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return json({ error: 'Invalid request.' }, 400)
  }
  const conversationId = await openSession(env, body?.session)
  if (!conversationId) return json({ error: 'Session expired.' }, 401)

  try {
    if (body.action === 'send') {
      const text =
        typeof body.text === 'string'
          ? body.text.trim().slice(0, LIMITS.text)
          : ''
      if (!text) return json({ error: 'Invalid request.' }, 400)
      await postInbound(env, conversationId, text)
      return json({ ok: true })
    }
    if (body.action === 'poll') {
      const since = typeof body.since === 'number' ? body.since : 0
      return json({
        replies: await repliesSince(creds.token, conversationId, since),
      })
    }
    return json({ error: 'Invalid request.' }, 400)
  } catch (error) {
    console.error('Live chat: GoHighLevel request failed', error)
    return json({ error: 'The team could not be reached.' }, 502)
  }
}

// Cloudflare Pages routes POST /api/live to this export; the dev plugin calls it the same way
export const onRequestPost = (context: { request: Request; env: Env }) =>
  POST(context.request, context.env)
