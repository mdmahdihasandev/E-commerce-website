const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const authHeaders = (accessToken = supabaseKey) => ({
  apikey: supabaseKey,
  Authorization: `Bearer ${accessToken}`,
  'Content-Type': 'application/json',
})

const readAuthError = async (response) => {
  const body = await response.json().catch(() => ({}))
  return body.message || body.msg || body.error_description || `Supabase Auth request failed (${response.status})`
}

export async function requestPasswordRecovery(email) {
  if (!supabaseUrl || !supabaseKey) throw new Error('Supabase Auth is not configured for this storefront.')
  const response = await fetch(`${supabaseUrl}/auth/v1/recover`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ email: String(email || '').trim().toLowerCase() }),
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error(await readAuthError(response))
}

export async function verifyRecoveryTokenHash(tokenHash) {
  if (!supabaseUrl || !supabaseKey) throw new Error('Supabase Auth is not configured for this storefront.')
  const response = await fetch(`${supabaseUrl}/auth/v1/verify`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ token_hash: tokenHash, type: 'recovery' }),
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error(await readAuthError(response))
  const session = await response.json()
  if (!session.access_token) throw new Error('The recovery link did not return a valid session. Request a new link and try again.')
  return session.access_token
}

export async function setRecoveredPassword(accessToken, password) {
  if (!supabaseUrl || !supabaseKey) throw new Error('Supabase Auth is not configured for this storefront.')
  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    method: 'PUT',
    headers: authHeaders(accessToken),
    body: JSON.stringify({ password }),
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error(await readAuthError(response))
}
