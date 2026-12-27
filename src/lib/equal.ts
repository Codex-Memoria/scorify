import { isObject } from './guards';

/**
 * Structural equality of JSON data, whatever the key order. A key set to undefined counts as absent,
 * as it is once stored.
 */
export function sameData(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((item, i) => sameData(item, b[i]));
  }
  if (!isObject(a) || !isObject(b)) return false;
  const keysA = definedKeys(a);
  return keysA.length === definedKeys(b).length && keysA.every((key) => sameData(a[key], b[key]));
}

const definedKeys = (o: Record<string, unknown>): string[] => Object.keys(o).filter((key) => o[key] !== undefined);
