/** A record id: the creation time in base 36, a dash, then random base-36 characters. */
export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
