// Cloudflare Pages Function: GET /api/chat-connect
// OAuth install callback for the "Diadem Advisors Chat" marketplace app (GoHighLevel
// developer account → My apps). Installing the app in the sub-account sends the browser
// here with ?code=…; this swaps it for the app's access and refresh tokens and keeps them
// in Cloudflare KV, so live chat (./live.ts) can send messages through the app's custom
// conversation provider ("Website chat"), the way thediadem.ca does for Kiara.
//
// Environment (Cloudflare → Pages project → Settings):
//   GHL_APP_CLIENT_ID      the app's client ID      (Manage → Secrets)
//   GHL_APP_CLIENT_SECRET  the app's client secret  (encrypted secret)
//   GHL_LOCATION_ID        only this sub-account may connect
//   CHAT_KV                KV namespace binding that stores the tokens
//
// The refresh token changes every time it is used, so the tokens must live in KV, not in
// an environment variable.

const TOKEN_URL = 'https://services.leadconnectorhq.com/oauth/token'
const TOKEN_KEY = (locationId: string) => `ghl-app-token:${locationId}`
/** Refresh this long before the access token expires */
const REFRESH_EARLY_MS = 5 * 60_000

/** The parts of a Cloudflare KV namespace used here */
export type KV = {
  get(key: string): Promise<string | null>
  put(key: string, value: string): Promise<void>
}

export type AppEnv = {
  GHL_APP_CLIENT_ID?: string
  GHL_APP_CLIENT_SECRET?: string
  GHL_LOCATION_ID?: string
  CHAT_KV?: KV
}

type StoredToken = { access: string; refresh: string; expires: number }

type TokenResponse = {
  access_token?: string
  refresh_token?: string
  expires_in?: number
  locationId?: string
}

async function requestToken(env: AppEnv, params: Record<string, string>) {
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    },
    body: new URLSearchParams({
      client_id: env.GHL_APP_CLIENT_ID ?? '',
      client_secret: env.GHL_APP_CLIENT_SECRET ?? '',
      user_type: 'Location',
      ...params,
    }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) {
    throw new Error(
      `GHL oauth/token ${response.status}: ${(await response.text()).slice(0, 300)}`,
    )
  }
  return (await response.json()) as TokenResponse
}

async function store(env: AppEnv, locationId: string, data: TokenResponse) {
  if (!data.access_token || !data.refresh_token)
    throw new Error('GHL oauth/token: no tokens in the response')
  const token: StoredToken = {
    access: data.access_token,
    refresh: data.refresh_token,
    expires: Date.now() + (data.expires_in ?? 86_400) * 1000,
  }
  await env.CHAT_KV!.put(TOKEN_KEY(locationId), JSON.stringify(token))
  return token.access
}

/** Whether the app is set up (keys and KV); without it live chat uses the web chat channel */
export function appConfigured(env: AppEnv) {
  return Boolean(
    env.GHL_APP_CLIENT_ID &&
    env.GHL_APP_CLIENT_SECRET &&
    env.GHL_LOCATION_ID &&
    env.CHAT_KV,
  )
}

/**
 * The app's access token for the sub-account, refreshed when it is about to expire.
 * Null if the app isn't configured or hasn't been installed yet.
 */
export async function appToken(env: AppEnv): Promise<string | null> {
  if (!appConfigured(env)) return null
  const locationId = env.GHL_LOCATION_ID!
  const raw = await env.CHAT_KV!.get(TOKEN_KEY(locationId))
  if (!raw) return null
  const token = JSON.parse(raw) as StoredToken
  if (token.expires - Date.now() > REFRESH_EARLY_MS) return token.access
  // Two requests refreshing at once: the loser's refresh token is already spent, so
  // re-read KV and use whatever the winner stored
  try {
    return await store(
      env,
      locationId,
      await requestToken(env, {
        grant_type: 'refresh_token',
        refresh_token: token.refresh,
      }),
    )
  } catch (error) {
    const again = await env.CHAT_KV!.get(TOKEN_KEY(locationId))
    if (again && again !== raw) return (JSON.parse(again) as StoredToken).access
    throw error
  }
}

const page = (title: string, text: string, status = 200) =>
  new Response(
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>${title}</title></head><body style="font-family:system-ui;max-width:32rem;margin:4rem auto;padding:0 1rem"><h1>${title}</h1><p>${text}</p></body></html>`,
    {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    },
  )

export async function GET(request: Request, env: AppEnv) {
  if (!appConfigured(env)) {
    return page(
      'Not configured',
      'Set GHL_APP_CLIENT_ID, GHL_APP_CLIENT_SECRET, GHL_LOCATION_ID and the CHAT_KV binding first.',
      503,
    )
  }
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  if (!code || code.length > 2000)
    return page('Missing code', 'Install the app from GoHighLevel.', 400)

  try {
    const data = await requestToken(env, {
      grant_type: 'authorization_code',
      code,
      redirect_uri: `${url.origin}${url.pathname}`,
    })
    // Only our own sub-account; an install anywhere else is not stored
    if (data.locationId !== env.GHL_LOCATION_ID) {
      return page(
        'Wrong sub-account',
        'This app only connects to the advisor website’s sub-account.',
        403,
      )
    }
    await store(env, env.GHL_LOCATION_ID!, data)
    return page(
      'Connected',
      'Live chat from the advisor website now goes through the Website chat channel. You can close this tab.',
    )
  } catch (error) {
    console.error('Chat connect: OAuth exchange failed', error)
    return page(
      'Could not connect',
      'GoHighLevel did not accept the install. Try installing the app again.',
      502,
    )
  }
}

// Cloudflare Pages routes GET /api/chat-connect to this export; the dev plugin calls it the same way
export const onRequestGet = (context: { request: Request; env: AppEnv }) =>
  GET(context.request, context.env)
