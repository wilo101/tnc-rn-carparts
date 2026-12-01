// Preview-only stand-in: the web preview never uses the native secure store (the app uses AsyncStorage on web).
export default {getItem: async () => null, setItem: async () => {}, removeItem: async () => {}};
