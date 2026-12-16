import { VERDICTS } from "../data/catalog";

/* ============================== VALIDATIONS & HELPERS ============================== */

export function validateMobile(v) { return /^[6-9]\d{9}$/.test(v); }
export function validateUsername(v) { return /^[a-zA-Z0-9_]{4,20}$/.test(v); }
export function validatePassword(v) { return v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v); }
export function validateEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

export function isAdult13(dobStr) {
  if (!dobStr) return false;
  const parts = dobStr.split("/");
  if (parts.length !== 3) return false;
  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const year = parseInt(parts[2], 10);
  if (isNaN(day) || isNaN(month) || isNaN(year)) return false;
  if (year < 1900 || year > new Date().getFullYear()) return false;
  const dob = new Date(year, month, day);
  if (dob.getFullYear() !== year || dob.getMonth() !== month || dob.getDate() !== day) return false;
  const now = new Date();
  if (dob > now) return false;
  const age = (now - dob) / (365.25 * 24 * 3600 * 1000);
  return age >= 13 && age < 120;
}

export function formatDobInput(raw) {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function dominantVerdict(split) {
  if (!split || Object.values(split).every((v) => v === 0)) return null;
  return VERDICTS.reduce((best, v) => (split[v.key] > split[best.key] ? v : best), VERDICTS[0]);
}

export function computeSplit(movie, userVerdict, publicReviews = [], currentUsername = null) {
  const counts = {};
  VERDICTS.forEach((v) => {
    counts[v.key] = Math.round(((movie.votes || 0) * (movie.split?.[v.key] || 0)) / 100);
  });

  const handle = currentUsername ? `@${currentUsername.toLowerCase()}` : null;
  let currentUserInReviews = false;

  publicReviews.forEach((rev) => {
    if (rev?.verdict && counts[rev.verdict] !== undefined) {
      counts[rev.verdict] += 1;
      if (handle && rev.user?.toLowerCase() === handle) {
        currentUserInReviews = true;
      }
    }
  });

  if (userVerdict && !currentUserInReviews && counts[userVerdict] !== undefined) {
    counts[userVerdict] += 1;
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total === 0) return { perfection: 0, goodtogo: 0, mid: 0, skipit: 0 };
  const pct = {};
  VERDICTS.forEach((v) => {
    pct[v.key] = Math.round((counts[v.key] / total) * 1000) / 10;
  });
  return pct;
}

export function formatPlatformLabel(platform) {
  if (Array.isArray(platform)) {
    return platform.length > 0 ? platform.join(" · ") : "TBA";
  }
  return platform || "TBA";
}

export const getUserKey = (user) => (user ? (user.username || user.mobile || user.firstName) : "__guest__");

export const DEFAULT_WATCH_LATER_COLLECTION = {
  id: "watch-later",
  name: "Watch Later",
  isPublic: false,
  items: [],
};

