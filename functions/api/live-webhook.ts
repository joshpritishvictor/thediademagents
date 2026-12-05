// Cloudflare Pages Function: POST /api/live-webhook
// Delivery URL of the "Website chat" conversation provider in the "Diadem Advisors Chat"
// marketplace app (GoHighLevel developer account), as thediadem.ca does for Kiara.
//
// When the team or Conversation AI replies on the Website chat channel, GoHighLevel posts
// the outgoing message here instead of texting or emailing the visitor. The message is
// already saved in the conversation, and the chat window picks it up from there
// (functions/api/live.ts, action "poll"), so this only has to confirm the delivery:
// otherwise GoHighLevel marks the reply as failed.
//
// Payload (from GoHighLevel): { locationId, messageId, contactId, message, type, ... }
// The payload is not trusted: the message is looked up with the app's own token, and only
// a message that exists in our sub-account is marked delivered.

import { appToken, type AppEnv } from './chat-connect.ts'

const GHL_API = 'https://services.leadconnectorhq.com'
const VERSION = '2021-04-15'

export type Env = AppEnv & { GHL_CHAT_PROVIDER_ID?: string }

const ok = () => Response.json({ ok: true })

async function call(path: string, token: string, init: RequestInit = {}) {
  const response = await fetch(`${GHL_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Version: VERSION,
      Accept: 'application/json',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) {
    throw new Error(
      `GHL ${path} ${response.status}: ${(await response.text()).slice(0, 300)}`,
    )
  }
  return response.json() as Promise<Record<string, unknown>>
}

export async function POST(request: Request, env: Env) {
  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const messageId =
    typeof body.messageId === 'string' && /^[\w-]{1,64}$/.test(body.messageId)
      ? body.messageId
      : null
  // Ignore anything not for our sub-account; still answer 200 so GoHighLevel doesn't retry
  if (!messageId || body.locationId !== env.GHL_LOCATION_ID) return ok()

  try {
    const token = await appToken(env)
    if (!token) {
      console.error('Live webhook: the app is not installed or not configured')
      return ok()
    }
    // Look the message up rather than trusting the payload
    const found = (await call(
      `/conversations/messages/${messageId}`,
      token,
    )) as {
      message?: { locationId?: string }
      locationId?: string
    }
    const locationId = found.message?.locationId ?? found.locationId
    if (locationId !== env.GHL_LOCATION_ID) return ok()

    await call(`/conversations/messages/${messageId}/status`, token, {
      method: 'PUT',
      body: JSON.stringify({ status: 'delivered' }),
    })
  } catch (error) {
    console.error('Live webhook: could not confirm delivery', error)
  }
  return ok()
}

// Cloudflare Pages routes POST /api/live-webhook to this export; the dev plugin calls it the same way
export const onRequestPost = (context: { request: Request; env: Env }) =>
  POST(context.request, context.env)
