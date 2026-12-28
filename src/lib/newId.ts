/** A record id: the creation time in base 36, a dash, then random base-36 characters. */
export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** An id newId gives, wherever it is in a text; a dashed word of the same shape is taken for one. */
const RECORD_ID = /\b[0-9a-z]{8}-[0-9a-z]{1,8}\b/g;

/** `text` with each record id replaced by `<id>`. */
export function withoutRecordIds(text: string): string {
  return text.replace(RECORD_ID, '<id>');
}
