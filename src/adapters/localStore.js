// Storage adapter — any object with getItem/setItem (browser localStorage, or a Map in tests).
// Data never leaves the device.
const KEY = 'decide-first.v1.decisions';
const SKEY = 'decide-first.v1.settings';

const read = (storage, key, empty) => {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : empty;
  } catch {
    return empty;
  }
};

export function createStore(storage) {
  const all = () => {
    const v = read(storage, KEY, []);
    return Array.isArray(v) ? v : [];
  };
  return {
    list: () => all(),
    get: (id) => all().find((d) => d.id === id) || null,
    put(d) {
      const rest = all().filter((x) => x.id !== d.id);
      storage.setItem(KEY, JSON.stringify([d, ...rest]));
      return d;
    },
    settings: () => read(storage, SKEY, {}) || {},
    setSettings(s) { storage.setItem(SKEY, JSON.stringify(s)); },
  };
}
