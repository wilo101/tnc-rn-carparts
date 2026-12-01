/* global jest */
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-encrypted-storage', () => { const m = {}; return {__esModule: true, default: {getItem: async k => m[k] ?? null, setItem: async (k, v) => { m[k] = v; }, removeItem: async k => { delete m[k]; }}}; });
