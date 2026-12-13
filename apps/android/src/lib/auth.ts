/**
 * Movocco account + community data access (step 10).
 *
 * Same Supabase project and RLS as web. The client forwards the signed-in
 * user's JWT, so migrations 0008/0009/0010/0011 apply: contributions and
 * reports insert only their locked columns (user_id/status are filled by
 * the database), profiles update only display_name/updated_at.
 * Session tokens persist via secureStorage (expo-secure-store) — see
 * supabase.ts. No service key, ever.
 */
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';

export type ContributionKind =
  | 'route' | 'service' | 'station' | 'stop'
  | 'fare-change' | 'tip' | 'correction' | 'disruption';

export interface MyContribution {
  id: string;
  kind: string;
  status: string;
  created_at: string;
  payload: { message?: string } | null;
}
export interface MyReport {
  id: string;
  record_table: string;
  reason: string;
  status: string;
  created_at: string;
}

export type AuthErrorCode =
  | 'not_configured' | 'invalid_email' | 'weak_password'
  | 'invalid_credentials' | 'email_taken' | 'email_not_confirmed'
  | 'sign_in_required' | 'invalid_message' | 'invalid_record' | 'failed';

export class AuthError extends Error {
  code: AuthErrorCode;
  constructor(code: AuthErrorCode) {
    super(code);
    this.code = code;
  }
}

function client() {
  if (!supabase) throw new AuthError('not_configured');
  return supabase;
}
function mapError(message: string): AuthError {
  if (/invalid login credentials/i.test(message)) return new AuthError('invalid_credentials');
  if (/already registered|already exists/i.test(message)) return new AuthError('email_taken');
  if (/not confirmed/i.test(message)) return new AuthError('email_not_confirmed');
  if (/password/i.test(message)) return new AuthError('weak_password');
  return new AuthError('failed');
}
function validate(email: string, password: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) throw new AuthError('invalid_email');
  if (password.length < 8) throw new AuthError('weak_password');
}

async function ensureProfile(userId: string, displayName: string | null) {
  // Insert own row if missing; conflict = already exists. Role defaults
  // to 'traveller' and cannot be set by the client (0008).
  await client().from('profiles').insert({ id: userId, display_name: displayName });
}

export async function currentSession(): Promise<Session | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export function onAuthChange(cb: (session: Session | null) => void): () => void {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_event, session) => cb(session));
  return () => data.subscription.unsubscribe();
}

/** Returns 'signed-in' or 'needs-confirmation' (email confirm enabled). */
export async function signUp(
  email: string, password: string, displayName: string,
): Promise<'signed-in' | 'needs-confirmation'> {
  validate(email, password);
  const { data, error } = await client().auth.signUp({
    email: email.trim().toLowerCase(), password,
  });
  if (error) throw mapError(error.message);
  if (!data.session || !data.user) return 'needs-confirmation';
  await ensureProfile(data.user.id, displayName.trim() || null);
  return 'signed-in';
}

export async function signIn(email: string, password: string): Promise<void> {
  validate(email, password);
  const { data, error } = await client().auth.signInWithPassword({
    email: email.trim().toLowerCase(), password,
  });
  if (error) throw mapError(error.message);
  if (data.user) await ensureProfile(data.user.id, null);
}

export async function signOut(): Promise<void> {
  if (supabase) await supabase.auth.signOut();
}

export async function displayName(userId: string): Promise<string | null> {
  const { data } = await client()
    .from('profiles').select('display_name').eq('id', userId).maybeSingle();
  return data?.display_name ?? null;
}

export async function updateDisplayName(userId: string, name: string): Promise<void> {
  const clean = name.trim();
  if (!clean || clean.length > 60) throw new AuthError('invalid_message');
  await ensureProfile(userId, clean);
  const { error } = await client().from('profiles')
    .update({ display_name: clean, updated_at: new Date().toISOString() })
    .eq('id', userId);
  if (error) throw new AuthError('failed');
}

async function requireUserId(): Promise<string> {
  const session = await currentSession();
  if (!session) throw new AuthError('sign_in_required');
  return session.user.id;
}

export async function submitContribution(
  kind: ContributionKind, message: string,
): Promise<string> {
  await requireUserId();
  const clean = message.trim();
  if (clean.length < 3 || clean.length > 2000) throw new AuthError('invalid_message');
  // Locked columns only (0009): kind/record/payload.
  const { data, error } = await client().from('contributions')
    .insert({ kind, record_table: null, record_id: null, payload: { message: clean, source: 'android' } })
    .select('status').single();
  if (error) throw new AuthError('failed');
  return data.status;
}

export async function myContributions(): Promise<MyContribution[]> {
  const userId = await requireUserId();
  const { data, error } = await client().from('contributions')
    .select('id,kind,status,created_at,payload')
    .eq('user_id', userId).order('created_at', { ascending: false }).limit(50);
  if (error) throw new AuthError('failed');
  return data as MyContribution[];
}

const REPORTABLE = ['stops', 'service_patterns', 'operators', 'places', 'fare_rules'];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function submitReport(
  recordTable: string, recordId: string, reason: string,
): Promise<string> {
  await requireUserId();
  const clean = reason.trim();
  if (!REPORTABLE.includes(recordTable) || !UUID_RE.test(recordId.trim())) {
    throw new AuthError('invalid_record');
  }
  if (clean.length < 3 || clean.length > 1000) throw new AuthError('invalid_message');
  // Locked columns only (0009): record_table/record_id/reason.
  const { data, error } = await client().from('reports')
    .insert({ record_table: recordTable, record_id: recordId.trim(), reason: clean })
    .select('status').single();
  if (error) throw new AuthError('failed');
  return data.status;
}

export async function myReports(): Promise<MyReport[]> {
  const userId = await requireUserId();
  const { data, error } = await client().from('reports')
    .select('id,record_table,reason,status,created_at')
    .eq('user_id', userId).order('created_at', { ascending: false }).limit(50);
  if (error) throw new AuthError('failed');
  return data as MyReport[];
}
