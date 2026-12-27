import type { Decoded } from './reader';
import { at, decodeStored, readList, readString } from './reader';

/** The error reports kept to be sent again, or why they are not some. */
export function decodeKeptErrors(raw: string): Decoded<readonly string[]> {
  return decodeStored(raw, 'Kept errors', (v) => readList(v).map((report, i) => at(i, () => readString(report))));
}
