import type { Decoded } from '@/domain/decode/reader';
import type { SettingKey } from '@/lib/settingStorage';
import type { ErrorsService } from '@/services/errors/createErrorsService';
import type { KeyValueStorage } from '@/services/ports';

/** What a stored record is read with. */
export interface StoredRecordReader {
  readonly storage: Pick<KeyValueStorage, 'get' | 'remove'>;
  readonly errors: Pick<ErrorsService, 'record'>;
}

/**
 * The record `decode` reads from what `key` holds, undefined when nothing is kept; a damaged one is logged as a `label` and dropped,
 * so the next read finds none.
 */
export function readStoredRecord<T>(
  { storage, errors }: StoredRecordReader,
  key: SettingKey,
  label: string,
  decode: (raw: string) => Decoded<T>
): T | undefined {
  const raw = storage.get(key);
  if (raw === null) return undefined;
  const record = decode(raw);
  if (record.ok) return record.value;
  errors.record(new Error(`${label} ${key} unreadable, dropped`, { cause: record.error }));
  storage.remove(key);
  return undefined;
}
