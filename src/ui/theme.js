// Storage can be blocked entirely; the theme must still switch then.
export function saveTheme(value) {
  try {
    localStorage.setItem("theme", value);
  } catch {}
}

export function hasSavedTheme() {
  try {
    return localStorage.getItem("theme") !== null;
  } catch {
    return false;
  }
}
