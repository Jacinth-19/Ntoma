// In-app notifications.
//
// Design rules, so this stays useful instead of becoming another badge farm:
//  • Every notification is caused by something the person actually did. No
//    marketing, no re-engagement nudges, no "we miss you".
//  • No push permission is requested. Nothing leaves the device. This is a
//    local record, so it works offline and needs no server table.
//  • Read state is per notification and persisted.
//  • Anything time-sensitive is honest about time: "just now", not "1m".
//
// Stored beside the rest of the local state so a signed-out person still gets
// their own history.

const KEY = 'ntoma.notifications.v1';
const MAX = 40;

// Small, defensive localStorage helpers. Private mode and some embedded
// webviews throw on access, and storage can be full; a notification failing to
// persist must never break the screen the person is on.
function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Notification kinds and the exact copy used for each. */
export const NOTIFICATION_COPY = {
  'design-saved': {
    title: 'Design saved',
    body: 'Your design is in Saved. You can open it and make a tailor sheet any time.',
  },
  'design-saved-local': {
    title: 'Saved on this device',
    body: 'Saved here only until you sign in. Sign in to keep it on all your devices.',
  },
  'account-deleted': {
    title: 'Account deleted',
    body: 'Your designs, photos and account are gone. This device no longer holds a session.',
  },
  'preview-ready': {
    title: 'Your preview is ready',
    body: 'The generated look is on screen. Read the notice below it before you take it to a tailor.',
  },
  'sheet-ready': {
    title: 'Tailor sheet ready',
    body: 'Your sheet is ready to share. A tailor should still check fit and measure you before cutting.',
  },
  'fabric-analysed': {
    title: 'Fabric read',
    body: 'Colours and pattern type are filled in. You can correct anything that looks wrong.',
  },
  'sync-complete': {
    title: 'Synced',
    body: 'Your saved designs from this device are now on your account.',
  },
  'sign-in': {
    title: 'Signed in',
    body: 'Your designs now follow you to any device you sign in on.',
  },
  'offline': {
    title: 'You are offline',
    body: 'Saved designs still open. Anything that needs the internet is paused until you reconnect.',
  },
  'quota-paused': {
    title: 'Daily previews used up',
    body: 'The free previews reset tomorrow. Everything else still works.',
  },
};

function load() {
  const raw = readJson(KEY, null);
  if (!Array.isArray(raw)) return [];
  return raw.filter((n) => n && typeof n.id === 'string' && NOTIFICATION_COPY[n.kind]);
}

function save(list) {
  writeJson(KEY, list.slice(0, MAX));
  return list.slice(0, MAX);
}

/**
 * Add a notification. Deduplicated by `dedupeKey` so repeating an action does
 * not stack identical rows.
 */
export function addNotification(kind, { dedupeKey = null, detail = '' } = {}) {
  if (!NOTIFICATION_COPY[kind]) return load();
  const list = load();
  if (dedupeKey) {
    const existing = list.find((n) => n.dedupeKey === dedupeKey && !n.read);
    if (existing) {
      existing.at = Date.now();
      if (detail) existing.detail = String(detail).slice(0, 200);
      return save(list);
    }
  }
  list.unshift({
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    kind,
    at: Date.now(),
    read: false,
    dedupeKey,
    detail: detail ? String(detail).slice(0, 200) : '',
  });
  return save(list);
}

export function listNotifications() {
  return load();
}

export function unreadCount(list = load()) {
  return list.filter((n) => !n.read).length;
}

export function markRead(id) {
  const list = load();
  const item = list.find((n) => n.id === id);
  if (item && !item.read) {
    item.read = true;
    save(list);
  }
  return list;
}

export function markAllRead() {
  return save(load().map((n) => ({ ...n, read: true })));
}

export function clearNotifications() {
  return save([]);
}

/**
 * Settings. Defaults are deliberately quiet: only outcomes the person waited
 * for are on. Nothing that exists to pull someone back is enabled by default.
 */
export const NOTIFICATION_PREFS_KEY = 'ntoma.notifprefs.v1';
export const NOTIFICATION_PREFS_DEFAULT = Object.freeze({
  'preview-ready': true,
  'sheet-ready': true,
  'design-saved': false,
  'design-saved-local': false,
  'fabric-analysed': false,
  'sync-complete': false,
  'sign-in': false,
  offline: true,
  'quota-paused': true,
});

export function loadNotificationPrefs() {
  const raw = readJson(NOTIFICATION_PREFS_KEY, null);
  return { ...NOTIFICATION_PREFS_DEFAULT, ...(raw && typeof raw === 'object' ? raw : {}) };
}

export function setNotificationPref(kind, enabled) {
  const next = { ...loadNotificationPrefs(), [kind]: Boolean(enabled) };
  writeJson(NOTIFICATION_PREFS_KEY, next);
  return next;
}

/** True when a kind is allowed by the current settings. */
export function isAllowed(kind, prefs = loadNotificationPrefs()) {
  return prefs[kind] !== false;
}

/** Human time. Short for recent, exact for older, never a bare timestamp. */
export function relativeTime(ms, now = Date.now()) {
  const diff = Math.max(0, now - Number(ms || 0));
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(Number(ms)).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}
