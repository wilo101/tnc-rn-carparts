import EncryptedStorage from 'react-native-encrypted-storage';
// Session token storage. Native: Android EncryptedSharedPreferences (Keystore-backed) / iOS Keychain,
// through react-native-encrypted-storage. The token is never written to AsyncStorage.
export type Secrets = {get: () => Promise<string | null>; set: (v: string | null) => Promise<void>};
const K = 'tnc.session';
export const nativeSecrets: Secrets = {
  get: async () => (await EncryptedStorage.getItem(K)) ?? null,
  set: async v => { if (v) await EncryptedStorage.setItem(K, v); else await EncryptedStorage.removeItem(K); },
};
