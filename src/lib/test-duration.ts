// Section 9.2 – Exam Duration Configuration.
// `durationMinutes` is optional: a positive whole number enables Timed simulation,
// `null` means the test can only be taken as an Untimed simulation. There is no
// per-question default and the value never changes when questions are linked/unlinked.

export const DURATION_HELPER_TEXT = "Leave empty to allow Untimed simulation only.";

export const DURATION_ERROR_TEXT = "Duration must be a positive whole number of minutes (1 or more).";

export type DurationParseResult = { ok: true; value: number | null } | { ok: false; error: string };

/** Keep only digits so decimals, signs and exponents can't be typed into the field. */
export function sanitizeDurationInput(raw: string): string {
  return raw.replace(/\D/g, "");
}

/** "" → null (Untimed only); "45" → 45; "0" / non-integers → validation error. */
export function parseDurationInput(raw: string): DurationParseResult {
  const value = raw.trim();
  if (value === "") return { ok: true, value: null };
  if (!/^\d+$/.test(value)) return { ok: false, error: DURATION_ERROR_TEXT };

  const minutes = Number(value);
  if (!Number.isSafeInteger(minutes) || minutes < 1) {
    return { ok: false, error: DURATION_ERROR_TEXT };
  }
  return { ok: true, value: minutes };
}

/** Backend value → input value. Missing/null durations render as an empty field. */
export function durationToInput(minutes: number | null | undefined): string {
  return minutes === null || minutes === undefined ? "" : String(minutes);
}

export function formatDuration(minutes: number | null | undefined): string {
  return minutes === null || minutes === undefined ? "Untimed only" : `${minutes} min`;
}
