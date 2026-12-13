/**
 * Secure session storage for Supabase Auth (step 10).
 *
 * SECURITY RULE: auth tokens live ONLY in expo-secure-store (Android
 * Keystore / iOS Keychain backed). AsyncStorage is for non-secret app
 * data (language, settings, saved journeys) and must never hold tokens.
 *
 * SecureStore values have a size limit (~2 KB historically) and a
 * Supabase session JSON can exceed it, so values are chunked: the base
 * key holds the chunk count, `<key>.0`, `<key>.1`, ... hold the pieces.
 * Keys are sanitised to SecureStore's allowed charset.
 */
import * as SecureStore from 'expo-secure-store';

const CHUNK = 1800;

function safeKey(key: string): string {
  return key.replace(/[^A-Za-z0-9._-]/g, '_');
}

export const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    const base = safeKey(key);
    const countRaw = await SecureStore.getItemAsync(base);
    if (countRaw === null) return null;
    const count = Number(countRaw);
    if (!Number.isInteger(count) || count < 1 || count > 64) return null;
    const parts: string[] = [];
    for (let i = 0; i < count; i += 1) {
      const part = await SecureStore.getItemAsync(`${base}.${i}`);
      if (part === null) return null; // incomplete = treat as no session
      parts.push(part);
    }
    return parts.join('');
  },

  async setItem(key: string, value: string): Promise<void> {
    const base = safeKey(key);
    const chunks: string[] = [];
    for (let i = 0; i < value.length; i += CHUNK) {
      chunks.push(value.slice(i, i + CHUNK));
    }
    if (chunks.length === 0) chunks.push('');
    // Write pieces first, count last: a crash mid-write leaves no
    // readable (half) session behind.
    for (let i = 0; i < chunks.length; i += 1) {
      await SecureStore.setItemAsync(`${base}.${i}`, chunks[i]);
    }
    const previous = Number((await SecureStore.getItemAsync(base)) ?? '0');
    await SecureStore.setItemAsync(base, String(chunks.length));
    // Drop stale pieces from a longer previous value.
    for (let i = chunks.length; i < previous; i += 1) {
      await SecureStore.deleteItemAsync(`${base}.${i}`);
    }
  },

  async removeItem(key: string): Promise<void> {
    const base = safeKey(key);
    const count = Number((await SecureStore.getItemAsync(base)) ?? '0');
    await SecureStore.deleteItemAsync(base);
    for (let i = 0; i < count; i += 1) {
      await SecureStore.deleteItemAsync(`${base}.${i}`);
    }
  },
};
