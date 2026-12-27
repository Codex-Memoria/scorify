import { Directory, File, Paths } from 'expo-file-system';
import type { ErrorLog } from '@/services/ports';

/**
 * Deletes a copy the app no longer needs, noting a failure in `errors` instead of throwing: a copy
 * left in the cache is harmless, while the share or import it cleans up after must not fail for it.
 */
export function deleteLeftover(file: File, errors: Pick<ErrorLog, 'record'>, what: string): void {
  try {
    file.delete();
  } catch (e) {
    errors.record('error', new Error(`${what} not deleted`, { cause: e }));
  }
}

/**
 * Deletes the copies an earlier share left in the cache, those whose name `pattern` matches. A share
 * keeps its own copy until the next one: on Android the app the user picks may read the file after
 * the share sheet has closed.
 */
export function deleteSharedCopies(pattern: RegExp, errors: Pick<ErrorLog, 'record'>): void {
  for (const entry of new Directory(Paths.cache).list()) {
    if (entry instanceof File && pattern.test(entry.name)) deleteLeftover(entry, errors, 'Shared copy');
  }
}
