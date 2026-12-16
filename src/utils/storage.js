// localStorage can throw (Safari private mode, disabled storage, quota exceeded)
// and can hold anything (manual edits, older app versions). Never let that crash the app.

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/** Returns false when the value could not be saved, so the UI can warn the user. */
export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function remove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Nothing useful to do if storage is unavailable.
  }
}
