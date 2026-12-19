// Shared by the admin, the feedback form and the emails.

export const MIN_MINUTES = 1;
export const MAX_MINUTES = 60 * 24 * 30; // 30 days
export const DEFAULT_MINUTES = 30;

export const clampMinutes = (m) => Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, Math.round(Number(m) || DEFAULT_MINUTES)));

export function formatMinutes(m) {
  const n = Number(m) || 0;
  if (n >= 1440 && n % 1440 === 0) return `${n / 1440} day${n === 1440 ? "" : "s"}`;
  if (n >= 60 && n % 60 === 0) return `${n / 60} hour${n === 60 ? "" : "s"}`;
  return `${n} minute${n === 1 ? "" : "s"}`;
}

// "29:41", or "2h 05m" / "3d 4h" for longer timers.
export function formatLeft(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${String(m).padStart(2, "0")}m`;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

// Where a link stands right now.
export function linkStatus(link, now = Date.now()) {
  if (link.usedAt) return "used";
  return new Date(link.expiresAt).getTime() > now ? "active" : "expired";
}
