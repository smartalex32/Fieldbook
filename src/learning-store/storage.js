export function readJSON(storage, key) {
  try {
    return JSON.parse(storage.getItem(key));
  } catch {
    return null;
  }
}

export function writeJSON(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeValue(storage, key) {
  try {
    storage.removeItem(key);
  } catch {
    // In-memory state is cleared by the caller even when storage is unavailable.
  }
}

export function matchingKeys(storage, prefix) {
  try {
    return Array.from({ length: storage.length }, (_, index) => storage.key(index))
      .filter(key => key?.startsWith(prefix));
  } catch {
    return [];
  }
}
