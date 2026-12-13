import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import type { Session } from '@supabase/supabase-js';
import { Screen } from '../../components/Screen';
import { PressableScale } from '../../components/motion';
import { fontSize, scaled, spacing } from '../../theme';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useI18n } from '../../i18n/I18nContext';
import { supabaseStatus } from '../../lib/supabase';
import {
  AuthError, currentSession, displayName, myContributions, myReports,
  onAuthChange, signIn, signOut, signUp, submitContribution, submitReport,
  updateDisplayName, type MyContribution, type MyReport,
} from '../../lib/auth';

/**
 * Account tab (step 10): email+password auth, profile display name,
 * contributions + reports with own lists. Session tokens persist only in
 * SecureStore (see lib/secureStorage.ts). Planning stays guest-friendly.
 * Suggestions enter a moderation queue — nothing publishes automatically.
 */
export default function AccountScreen() {
  const { palette, textScale } = useAppTheme();
  const { t } = useI18n();
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [message, setMessage] = useState('');
  const [recordId, setRecordId] = useState('');
  const [reason, setReason] = useState('');
  const [contribs, setContribs] = useState<MyContribution[]>([]);
  const [reports, setReports] = useState<MyReport[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadMine = useCallback(async () => {
    try {
      const [c, r] = await Promise.all([myContributions(), myReports()]);
      setContribs(c);
      setReports(r);
    } catch {
      // Lists stay as-is; forms still work.
    }
  }, []);

  useEffect(() => {
    let alive = true;
    void currentSession().then((s) => { if (alive) setSession(s); });
    const off = onAuthChange((s) => { if (alive) setSession(s); });
    return () => { alive = false; off(); };
  }, []);

  useEffect(() => {
    if (!session) return;
    void displayName(session.user.id).then((n) => {
      setName(n);
      setNameInput(n ?? '');
    }).catch(() => {});
    void Promise.all([myContributions(), myReports()])
      .then(([c, r]) => { setContribs(c); setReports(r); })
      .catch(() => {});
  }, [session]);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof AuthError ? t('authError') : t('authError'));
    } finally {
      setBusy(false);
    }
  }

  const inputStyle = [styles.input, {
    backgroundColor: palette.surface, borderColor: palette.border,
    color: palette.text, fontSize: scaled(fontSize.md, textScale),
  }];
  const labelStyle = [styles.label, { color: palette.text, fontSize: scaled(fontSize.md, textScale) }];
  const hintStyle = [styles.hint, { color: palette.muted, fontSize: scaled(fontSize.md, textScale) }];
  const cardStyle = [styles.card, { backgroundColor: palette.surface, borderColor: palette.border }];

  return (
    <Screen title={t('accountTitle')}>
      <View style={cardStyle}>
        <Text style={hintStyle}>{t('authNote')}</Text>
        {error !== null && (
          <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>
            {error}
          </Text>
        )}
        {notice !== null && (
          <Text style={[styles.notice, { color: palette.success }]}>{notice}</Text>
        )}

        {session === null ? (
          <>
            <Text style={labelStyle}>{t('email')}</Text>
            <TextInput
              style={inputStyle} value={email} onChangeText={setEmail}
              autoCapitalize="none" autoComplete="email" keyboardType="email-address"
              accessibilityLabel={t('email')}
            />
            <Text style={labelStyle}>{t('password')}</Text>
            <TextInput
              style={inputStyle} value={password} onChangeText={setPassword}
              secureTextEntry autoComplete="current-password"
              accessibilityLabel={t('password')}
            />
            <Text style={labelStyle}>{t('displayName')}</Text>
            <TextInput
              style={inputStyle} value={nameInput} onChangeText={setNameInput}
              autoComplete="nickname" maxLength={60} accessibilityLabel={t('displayName')}
            />
            <PressableScale
              accessibilityRole="button" disabled={busy}
              onPress={() => void run(async () => { await signIn(email, password); })}
              style={[styles.primary, { backgroundColor: palette.accent, opacity: busy ? 0.55 : 1 }]}
            >
              <Text style={[styles.primaryText, { color: palette.onAccent }]}>
                {busy ? t('working') : t('signIn')}
              </Text>
            </PressableScale>
            <PressableScale
              accessibilityRole="button" disabled={busy}
              onPress={() => void run(async () => {
                const result = await signUp(email, password, nameInput);
                if (result === 'needs-confirmation') setNotice(t('needConfirmEmail'));
              })}
              style={[styles.ghost, { borderColor: palette.border, opacity: busy ? 0.55 : 1 }]}
            >
              <Text style={[styles.ghostText, { color: palette.text }]}>{t('createAccount')}</Text>
            </PressableScale>
          </>
        ) : (
          <>
            <Text style={[styles.signedIn, { color: palette.text, fontSize: scaled(fontSize.lg, textScale) }]}>
              {t('signedInAs')} {name ?? session.user.email}
            </Text>
            <Text style={labelStyle}>{t('displayName')}</Text>
            <TextInput
              style={inputStyle} value={nameInput} onChangeText={setNameInput}
              autoComplete="nickname" maxLength={60} accessibilityLabel={t('displayName')}
            />
            <View style={styles.row}>
              <PressableScale
                accessibilityRole="button" disabled={busy}
                onPress={() => void run(async () => {
                  await updateDisplayName(session.user.id, nameInput);
                  setName(nameInput.trim());
                })}
                style={[styles.primary, styles.flex, { backgroundColor: palette.accent, opacity: busy ? 0.55 : 1 }]}
              >
                <Text style={[styles.primaryText, { color: palette.onAccent }]}>{t('saveName')}</Text>
              </PressableScale>
              <PressableScale
                accessibilityRole="button" disabled={busy}
                onPress={() => void run(async () => { await signOut(); })}
                style={[styles.ghost, styles.flex, { borderColor: palette.border }]}
              >
                <Text style={[styles.ghostText, { color: palette.text }]}>{t('signOut')}</Text>
              </PressableScale>
            </View>
          </>
        )}
      </View>

      {session !== null && (
        <>
          <View style={cardStyle}>
            <Text style={[styles.cardTitle, { color: palette.text }]}>{t('contribTitle')}</Text>
            <Text style={hintStyle}>{t('contribHint')}</Text>
            <TextInput
              style={[inputStyle, styles.multiline]} value={message} onChangeText={setMessage}
              multiline maxLength={2000} placeholder={t('contribPlaceholder')}
              placeholderTextColor={palette.muted} accessibilityLabel={t('contribTitle')}
            />
            <PressableScale
              accessibilityRole="button" disabled={busy}
              onPress={() => void run(async () => {
                const status = await submitContribution('correction', message);
                setMessage('');
                setNotice(`${t('contribSent')} ${status}`);
                await loadMine();
              })}
              style={[styles.primary, { backgroundColor: palette.accent, opacity: busy ? 0.55 : 1 }]}
            >
              <Text style={[styles.primaryText, { color: palette.onAccent }]}>{t('contribSend')}</Text>
            </PressableScale>
          </View>

          <View style={cardStyle}>
            <Text style={[styles.cardTitle, { color: palette.text }]}>{t('reportTitle')}</Text>
            <TextInput
              style={inputStyle} value={recordId} onChangeText={setRecordId}
              autoCapitalize="none" placeholder={t('reportIdPlaceholder')}
              placeholderTextColor={palette.muted} accessibilityLabel={t('reportIdPlaceholder')}
            />
            <TextInput
              style={[inputStyle, styles.multiline]} value={reason} onChangeText={setReason}
              multiline maxLength={1000} placeholder={t('reportReasonPlaceholder')}
              placeholderTextColor={palette.muted} accessibilityLabel={t('reportReasonPlaceholder')}
            />
            <PressableScale
              accessibilityRole="button" disabled={busy}
              onPress={() => void run(async () => {
                const status = await submitReport('stops', recordId, reason);
                setReason('');
                setNotice(`${t('contribSent')} ${status}`);
                await loadMine();
              })}
              style={[styles.primary, { backgroundColor: palette.accent, opacity: busy ? 0.55 : 1 }]}
            >
              <Text style={[styles.primaryText, { color: palette.onAccent }]}>{t('reportSend')}</Text>
            </PressableScale>
          </View>

          <View style={cardStyle}>
            <Text style={[styles.cardTitle, { color: palette.text }]}>{t('mySuggestions')}</Text>
            {contribs.length === 0 || session === null
              ? <Text style={hintStyle}>{t('nothingYet')}</Text>
              : contribs.map((c) => (
                <View key={c.id} style={[styles.myItem, { borderColor: palette.border }]}>
                  <Text style={{ color: palette.text, fontWeight: '700' }}>
                    {c.kind} · {c.status}
                  </Text>
                  <Text style={hintStyle}>{c.payload?.message ?? ''}</Text>
                </View>
              ))}
            <Text style={[styles.cardTitle, { color: palette.text }]}>{t('myReports')}</Text>
            {reports.length === 0 || session === null
              ? <Text style={hintStyle}>{t('nothingYet')}</Text>
              : reports.map((r) => (
                <View key={r.id} style={[styles.myItem, { borderColor: palette.border }]}>
                  <Text style={{ color: palette.text, fontWeight: '700' }}>
                    {r.record_table} · {r.status}
                  </Text>
                  <Text style={hintStyle}>{r.reason}</Text>
                </View>
              ))}
          </View>
        </>
      )}

      <PressableScale
        accessibilityRole="button"
        onPress={() => router.push('/settings')}
        style={[styles.rowCard, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <Text style={[styles.rowTitle, { color: palette.text }]}>{t('settings')}</Text>
      </PressableScale>

      <View style={cardStyle}>
        <Text style={[styles.rowTitle, { color: palette.text }]}>{t('supabaseStatus')}</Text>
        <Text style={hintStyle}>
          {supabaseStatus === 'ready' ? t('supabaseReady') : t('supabaseNotConfigured')}
        </Text>
        <Text style={hintStyle}>{t('privacyNote')}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 18, padding: spacing.lg, gap: spacing.md, marginBottom: spacing.md },
  cardTitle: { fontSize: 18, fontWeight: '800' },
  signedIn: { fontWeight: '800' },
  label: { fontWeight: '700' },
  hint: { lineHeight: 22 },
  error: { fontWeight: '700', lineHeight: 22 },
  notice: { fontWeight: '700', lineHeight: 22 },
  input: { minHeight: 52, borderWidth: 1.5, borderRadius: 14, paddingHorizontal: spacing.md, paddingVertical: spacing.md },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
  primary: {
    minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  primaryText: { fontWeight: '800', fontSize: 16 },
  ghost: {
    minHeight: 52, borderRadius: 14, borderWidth: 1.5, alignItems: 'center',
    justifyContent: 'center', paddingHorizontal: spacing.lg,
  },
  ghostText: { fontWeight: '700', fontSize: 16 },
  row: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
  rowCard: {
    minHeight: 56, borderWidth: 1, borderRadius: 18, paddingHorizontal: spacing.lg,
    justifyContent: 'center', marginBottom: spacing.md,
  },
  rowTitle: { fontWeight: '700', fontSize: 16 },
  myItem: { borderWidth: 1, borderRadius: 14, padding: spacing.md, gap: spacing.xs },
});
