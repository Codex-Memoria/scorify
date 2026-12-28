/** A name as player names are compared: without its surrounding spaces, whatever its case and how its accents are composed. */
export function nameKey(name: string): string {
  return name.trim().normalize('NFC').toLowerCase();
}

/** Whether two names name the same person: « Ana » and « ana  » do. */
export function sameName(a: string, b: string): boolean {
  return nameKey(a) === nameKey(b);
}

/** The most characters a typed name holds, for a player, a guest or a team: a longer one breaks the score table into a list. */
export const SEAT_NAME_MAX_LENGTH = 20;

/** The most characters a field showing `name` takes: the limit, or the name's own length when a saved name already exceeds it, so a name is never cut. */
export function nameInputLimit(name: string): number {
  return Math.max(SEAT_NAME_MAX_LENGTH, name.length);
}

/** Whether typing took a name from under the limit up to it, the moment to tell a screen reader. */
export function reachesNameLimit(before: string, after: string): boolean {
  return before.length < SEAT_NAME_MAX_LENGTH && after.length >= SEAT_NAME_MAX_LENGTH;
}
