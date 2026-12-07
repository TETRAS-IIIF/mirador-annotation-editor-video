/**
 * Pure helpers for the video/audio time range inputs (TargetTimeInput, HMSInput).
 * Times are numbers of seconds, kept to the millisecond.
 */

/** Small nudge (arrow keys) and large nudge (Shift + arrow keys), in seconds */
export const NUDGE_SMALL = 0.1;
export const NUDGE_LARGE = 1;

/** Round a time to the millisecond, dropping floating point noise (0.1 + 0.2) */
export function roundToMs(seconds) {
  return Math.round(Number(seconds) * 1000) / 1000;
}

/** Whether the media duration is known and usable as an upper bound */
const hasDuration = (duration) => Number.isFinite(duration) && duration > 0;

/**
 * Keep a time inside [0, duration], to the millisecond.
 * Without a known duration, only the lower bound applies.
 */
export function clampTime(seconds, duration) {
  let value = Number(seconds);
  if (!Number.isFinite(value) || value < 0) value = 0;
  if (hasDuration(duration) && value > duration) value = duration;
  return roundToMs(value);
}

/**
 * New range after the start was moved: the start is clamped to the media, and
 * moving it past the end pushes the end along, so the range never gets inverted.
 * @returns {{tstart: number, tend: number}}
 */
export function moveStart(value, { tend, duration }) {
  const tstart = clampTime(value, duration);
  return { tend: Math.max(tstart, clampTime(tend, duration)), tstart };
}

/**
 * New range after the end was moved: the end is clamped to the media, and
 * moving it before the start pulls the start along.
 * @returns {{tstart: number, tend: number}}
 */
export function moveEnd(value, { tstart, duration }) {
  const tend = clampTime(value, duration);
  return { tend, tstart: Math.min(tend, clampTime(tstart, duration)) };
}

/**
 * Split seconds into display parts. Milliseconds are rounded first so that
 * 12.345 gives 345 ms, not 344.
 * @returns {{hours: number, minutes: number, seconds: number, milliseconds: number}}
 */
export function secondsToParts(totalSeconds) {
  const totalMs = Math.max(0, Math.round(Number(totalSeconds || 0) * 1000));
  const totalWhole = Math.floor(totalMs / 1000);
  return {
    hours: Math.floor(totalWhole / 3600),
    milliseconds: totalMs % 1000,
    minutes: Math.floor((totalWhole % 3600) / 60),
    seconds: totalWhole % 60,
  };
}

/**
 * Seconds from parts. Missing parts count as 0; parts above their usual range
 * carry over (90 s is 1 min 30 s).
 */
export function partsToSeconds({
  hours = 0, minutes = 0, seconds = 0, milliseconds = 0,
}) {
  return roundToMs(hours * 3600 + minutes * 60 + seconds + milliseconds / 1000);
}

/**
 * Parse what was typed in one field: digits, with an optional decimal part
 * (comma or dot). Returns null for anything else.
 */
export function parseTimeField(text) {
  const trimmed = String(text ?? '').trim().replace(',', '.');
  if (trimmed === '') return 0;
  if (!/^\d*\.?\d*$/.test(trimmed) || trimmed === '.') return null;
  return Number(trimmed);
}

/**
 * Human readable time: "1:02:03", or "1:02:03.450" when precise,
 * minutes and seconds only under an hour ("2:03").
 */
export function formatTime(totalSeconds, precise = false) {
  const {
    hours, minutes, seconds, milliseconds,
  } = secondsToParts(totalSeconds);
  /** Left-pad with zeros */
  const pad = (n, size = 2) => String(n).padStart(size, '0');
  const base = hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${minutes}:${pad(seconds)}`;
  return precise ? `${base}.${pad(milliseconds, 3)}` : base;
}
