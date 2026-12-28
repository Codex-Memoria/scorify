// Digits, or thousands grouped by any separator the languages use (2 400, 2.400, 2,400). A separator
// elsewhere ("2,5") makes the text no whole number rather than another one. A leading "+" is how
// people naturally type a gain ("+10000").
const WHOLE_NUMBER = /^[-+]?(?:\d+|\d{1,3}(?:[\s\u00A0\u202F,.]\d{3})+)$/;

/** Parses "2 400", "-100" or "−100"; returns null when it is not a whole number. */
export function parseScore(raw: string): number | null {
  const text = raw.trim().replace('−', '-');
  return WHOLE_NUMBER.test(text) ? parseInt(text.replace(/[^\d-]/g, ''), 10) : null;
}

/** Parses card points to the half point: "40", "40,5" or "40.5"; returns null otherwise. */
export function parseHalfPoints(raw: string): number | null {
  const match = /^(\d+)(?:[.,]([05]))?$/.exec(raw.trim());
  return match ? Number(match[1]) + (match[2] === '5' ? 0.5 : 0) : null;
}
