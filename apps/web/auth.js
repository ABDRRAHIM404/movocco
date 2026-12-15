// Movocco step 10: auth + contributions/reports (server-side only, never served).
//
// Why server-side sessions: Supabase access/refresh tokens never reach the
// browser at all. The browser holds only a random session id in an
// httpOnly SameSite=Lax cookie; tokens live in this process's memory.
// Trade-off: sessions end on server restart and this store is single-
// instance only — a shared session store is a hosting-step decision.
// CSP stays 'self'; the anon key stays in server env (step 9 pattern).
// No service key anywhere. RLS is the real gate: this module forwards the
// signed-in user's JWT to PostgREST, so column grants + policies from
// migrations 0008/0009/0010/0011 apply exactly as designed.
'use strict';
const crypto = require('crypto');
const { config } = require('./supabase.js');

const SESSION_COOKIE = 'movocco_session';
const SESSION_TTL_MS = 7 * 24 * 3600 * 1000;
const TIMEOUT_MS = 5000;
const KINDS = ['route', 'service', 'station', 'stop', 'fare-change', 'tip', 'correction', 'disruption'];
// Tables a traveller may report on (public transport records only).
const REPORTABLE = ['stops', 'service_patterns', 'operators', 'places', 'fare_rules'];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateCredentials(body) {
  const email = String((body && body.email) || '').trim().toLowerCase();
  const password = String((body && body.password) || '');
  if (!EMAIL_RE.test(email) || email.length > 254) return { error: 'invalid_email' };
  if (password.length < 8 || password.length > 128) return { error: 'weak_password' };
  return { email, password };
}
function validateDisplayName(v) {
  const name = String(v == null ? '' : v).trim();
  if (name.length > 60) return { error: 'invalid_display_name' };
  return { displayName: name || null };
}
// Locked insert columns only (0009): kind/record_table/record_id/payload.
// user_id and status are filled by the database, never by the client.
function validateContribution(body) {
  const kind = String((body && body.kind) || '');
  const message = String((body && body.message) || '').trim();
  if (!KINDS.includes(kind)) return { error: 'invalid_kind' };
  if (message.length < 3 || message.length > 2000) return { error: 'invalid_message' };
  const recordTable = body.recordTable ? String(body.recordTable) : null;
  const recordId = body.recordId ? String(body.recordId) : null;
  if (recordTable !== null && !REPORTABLE.includes(recordTable)) return { error: 'invalid_record' };
  if (recordId !== null && !UUID_RE.test(recordId)) return { error: 'invalid_record' };
  if ((recordTable === null) !== (recordId === null)) return { error: 'invalid_record' };
  return { row: { kind, record_table: recordTable, record_id: recordId,
    payload: { message, source: 'web' } } };
}
// Locked insert columns only (0009): record_table/record_id/reason.
function validateReport(body) {
  const recordTable = String((body && body.recordTable) || '');
  const recordId = String((body && body.recordId) || '');
  const reason = String((body && body.reason) || '').trim();
  if (!REPORTABLE.includes(recordTable)) return { error: 'invalid_record' };
  if (!UUID_RE.test(recordId)) return { error: 'invalid_record' };
  if (reason.length < 3 || reason.length > 1000) return { error: 'invalid_reason' };
  return { row: { record_table: recordTable, record_id: recordId, reason } };
}

function createAuth({ fetchImpl = fetch, env = process.env, log = console } = {}) {
  const { url, anonKey } = config(env);
  const sessions = new Map(); // id -> { access, refresh, expiresAt, userId, email, createdAt }
  const attempts = new Map(); // ip -> [timestamps] (auth rate limit)

  function rateLimited(ip) {
    const now = Date.now();
    const list = (attempts.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
    list.push(now); attempts.set(ip, list);
    return list.length > 20;
  }

  async function call(path, { method = 'GET', token = null, body = null, prefer = null } = {}) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const r = await fetchImpl(url + path, {
        method, signal: ctrl.signal,
        headers: {
          apikey: anonKey,
          ...((token || anonKey.startsWith('eyJ')) ? { Authorization: `Bearer ${token || anonKey}` } : {}), // sb_publishable_ = apikey only
          'Content-Type': 'application/json',
          ...(prefer ? { Prefer: prefer } : {}),
        },
        ...(body !== null ? { body: JSON.stringify(body) } : {}),
      });
      let data = null;
      try { data = await r.json(); } catch { /* empty body is fine */ }
      return { ok: r.ok, status: r.status, data };
    } finally { clearTimeout(timer); }
  }

  function startSession(tokens) {
    const id = crypto.randomBytes(32).toString('base64url');
    sessions.set(id, {
      access: tokens.access_token, refresh: tokens.refresh_token,
      expiresAt: Date.now() + (tokens.expires_in || 3600) * 1000,
      userId: tokens.user && tokens.user.id, email: tokens.user && tokens.user.email,
      createdAt: Date.now(),
    });
    return id;
  }
  // remember=true keeps the cookie across browser restarts; false makes it a session
  // cookie. The server-side session TTL is the same either way.
  function cookie(id, req, remember) {
    const secure = (req && req.headers['x-forwarded-proto'] === 'https') || env.COOKIE_SECURE === '1';
    const age = remember === false ? '' : `; Max-Age=${SESSION_TTL_MS / 1000}`;
    return `${SESSION_COOKIE}=${id}; HttpOnly; SameSite=Lax; Path=/${age}${secure ? '; Secure' : ''}`;
  }
  function clearCookie(req) {
    const secure = (req && req.headers['x-forwarded-proto'] === 'https') || env.COOKIE_SECURE === '1';
    return `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure ? '; Secure' : ''}`;
  }
  function sessionId(req) {
    const raw = (req && req.headers.cookie) || '';
    for (const part of raw.split(';')) {
      const [k, ...v] = part.trim().split('=');
      if (k === SESSION_COOKIE) return v.join('=');
    }
    return null;
  }

  // Resolve session, refreshing the access token when it is about to expire.
  async function session(req) {
    const id = sessionId(req);
    const s = id && sessions.get(id);
    if (!s) return null;
    if (Date.now() - s.createdAt > SESSION_TTL_MS) { sessions.delete(id); return null; }
    if (Date.now() > s.expiresAt - 60000) {
      const r = await call('/auth/v1/token?grant_type=refresh_token',
        { method: 'POST', body: { refresh_token: s.refresh } });
      if (!r.ok || !r.data || !r.data.access_token) { sessions.delete(id); return null; }
      s.access = r.data.access_token;
      s.refresh = r.data.refresh_token || s.refresh;
      s.expiresAt = Date.now() + (r.data.expires_in || 3600) * 1000;
    }
    return { id, ...s };
  }

  async function ensureProfile(s, displayName) {
    // Insert own profile row if missing; 409 = already exists, fine.
    // Policy (0008): id = auth.uid() and role stays 'traveller' (default).
    await call('/rest/v1/profiles', { method: 'POST', token: s.access,
      body: { id: s.userId, display_name: displayName } }).catch(() => {});
  }
  async function profile(s) {
    const r = await call(`/rest/v1/profiles?select=display_name,role&id=eq.${s.userId}`,
      { token: s.access });
    const row = r.ok && Array.isArray(r.data) && r.data[0];
    return { email: s.email, displayName: row ? row.display_name : null };
  }

  // Map Supabase auth errors to stable codes; never echo provider detail.
  function authError(r) {
    const msg = String((r.data && (r.data.msg || r.data.message || r.data.error_description)) || '');
    if (/invalid login credentials/i.test(msg)) return { status: 401, error: 'invalid_credentials' };
    if (/already registered|already exists/i.test(msg)) return { status: 409, error: 'email_taken' };
    if (/email.*confirm|not confirmed/i.test(msg)) return { status: 403, error: 'email_not_confirmed' };
    if (/password/i.test(msg)) return { status: 400, error: 'weak_password' };
    if (r.status === 429) return { status: 429, error: 'rate_limited' };
    return { status: 502, error: 'auth_unavailable' };
  }

  async function signup(body, req) {
    const v = validateCredentials(body); if (v.error) return { status: 400, error: v.error };
    const dn = validateDisplayName(body.displayName); if (dn.error) return { status: 400, error: dn.error };
    const r = await call('/auth/v1/signup', { method: 'POST',
      body: { email: v.email, password: v.password } });
    if (!r.ok) return authError(r);
    // No session in the response = email confirmation is enabled in the
    // Supabase dashboard; the account exists but cannot sign in yet.
    if (!r.data || !r.data.access_token) return { status: 200, body: { ok: true, needsConfirmation: true } };
    const id = startSession(r.data);
    const s = sessions.get(id);
    await ensureProfile(s, dn.displayName);
    return { status: 200, body: { ok: true, user: await profile(s) }, setCookie: cookie(id, req, body.remember) };
  }
  async function signin(body, req) {
    const v = validateCredentials(body); if (v.error) return { status: 400, error: v.error };
    const r = await call('/auth/v1/token?grant_type=password', { method: 'POST',
      body: { email: v.email, password: v.password } });
    if (!r.ok || !r.data || !r.data.access_token) return authError(r);
    const id = startSession(r.data);
    const s = sessions.get(id);
    await ensureProfile(s, null);
    return { status: 200, body: { ok: true, user: await profile(s) }, setCookie: cookie(id, req, body.remember) };
  }
  async function recover(body, req) {
    const email = String((body && body.email) || '').trim().toLowerCase();
    if (!EMAIL_RE.test(email) || email.length > 254) return { status: 400, error: 'invalid_email' };
    const origin = (req && req.headers && req.headers.origin) || '';
    const redirect = /^https?:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(origin) ? origin + '/reset-password.html' : undefined;
    // Always answer ok: never reveal whether an account exists.
    await call('/auth/v1/recover' + (redirect ? '?redirect_to=' + encodeURIComponent(redirect) : ''),
      { method: 'POST', body: { email } }).catch(() => {});
    return { status: 200, body: { ok: true } };
  }
  async function resetPassword(body) {
    const token = String((body && body.accessToken) || '');
    const password = String((body && body.password) || '');
    if (!token || token.length > 4096) return { status: 400, error: 'invalid_link' };
    if (password.length < 8 || password.length > 128) return { status: 400, error: 'weak_password' };
    const r = await call('/auth/v1/user', { method: 'PUT', token, body: { password } });
    if (!r.ok) return { status: 400, error: 'invalid_link' };
    return { status: 200, body: { ok: true } };
  }
  async function signout(req) {
    const s = await session(req);
    if (s) {
      await call('/auth/v1/logout', { method: 'POST', token: s.access }).catch(() => {});
      sessions.delete(s.id);
    }
    return { status: 200, body: { ok: true }, setCookie: clearCookie(req) };
  }
  async function me(req) {
    const s = await session(req);
    if (!s) return { status: 200, body: { user: null } };
    return { status: 200, body: { user: await profile(s) } };
  }
  async function updateProfile(body, req) {
    const s = await session(req);
    if (!s) return { status: 401, error: 'sign_in_required' };
    const dn = validateDisplayName(body && body.displayName);
    if (dn.error || !dn.displayName) return { status: 400, error: 'invalid_display_name' };
    await ensureProfile(s, dn.displayName);
    // Column grants (0008): only display_name/updated_at are updatable.
    const r = await call(`/rest/v1/profiles?id=eq.${s.userId}`, { method: 'PATCH',
      token: s.access, prefer: 'return=representation',
      body: { display_name: dn.displayName, updated_at: new Date().toISOString() } });
    if (!r.ok) return { status: 502, error: 'update_failed' };
    return { status: 200, body: { ok: true, user: await profile(s) } };
  }
  async function submitContribution(body, req) {
    const s = await session(req);
    if (!s) return { status: 401, error: 'sign_in_required' };
    const v = validateContribution(body || {}); if (v.error) return { status: 400, error: v.error };
    const r = await call('/rest/v1/contributions', { method: 'POST', token: s.access,
      prefer: 'return=representation', body: v.row });
    if (!r.ok) return { status: 502, error: 'submit_failed' };
    const row = Array.isArray(r.data) && r.data[0];
    return { status: 201, body: { ok: true, status: row ? row.status : 'pending' } };
  }
  async function listContributions(req) {
    const s = await session(req);
    if (!s) return { status: 401, error: 'sign_in_required' };
    // Filter to own rows even though RLS also allows staff: this is "mine".
    const r = await call('/rest/v1/contributions?select=id,kind,record_table,record_id,payload,status,created_at' +
      `&user_id=eq.${s.userId}&order=created_at.desc&limit=50`, { token: s.access });
    if (!r.ok) return { status: 502, error: 'load_failed' };
    return { status: 200, body: { items: r.data } };
  }
  async function submitReport(body, req) {
    const s = await session(req);
    if (!s) return { status: 401, error: 'sign_in_required' };
    const v = validateReport(body || {}); if (v.error) return { status: 400, error: v.error };
    const r = await call('/rest/v1/reports', { method: 'POST', token: s.access,
      prefer: 'return=representation', body: v.row });
    if (!r.ok) return { status: 502, error: 'submit_failed' };
    const row = Array.isArray(r.data) && r.data[0];
    return { status: 201, body: { ok: true, status: row ? row.status : 'open' } };
  }
  async function listReports(req) {
    const s = await session(req);
    if (!s) return { status: 401, error: 'sign_in_required' };
    const r = await call('/rest/v1/reports?select=id,record_table,record_id,reason,status,created_at' +
      `&user_id=eq.${s.userId}&order=created_at.desc&limit=50`, { token: s.access });
    if (!r.ok) return { status: 502, error: 'load_failed' };
    return { status: 200, body: { items: r.data } };
  }

  return { configured: !!anonKey, rateLimited, signup, signin, signout, recover, resetPassword, me,
    updateProfile, submitContribution, listContributions, submitReport, listReports };
}

module.exports = { createAuth, validateCredentials, validateContribution,
  validateReport, validateDisplayName, KINDS, REPORTABLE, SESSION_COOKIE };
