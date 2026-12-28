import { File, Paths } from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import type { ParsedBackup } from '@/domain/backup/backup';
import { MAX_BACKUP_BYTES, parseBackup } from '@/domain/backup/backup';
import { withContext } from '@/lib/errorContext';
import type { BackupFiles, ErrorLog } from '@/services/ports';
import { deleteLeftover, deleteSharedCopies } from './cacheFiles';

/** The name a backup is shared under, dated by its export. */
const BACKUP_FILE = /^scorify-\d{4}-\d{2}-\d{2}\.json$/;

/**
 * Backup files shared out and picked back; failing to delete a copy left in the cache is noted in
 * `errors`, never the outcome of the share or the import.
 */
export function createBackupFiles(errors: Pick<ErrorLog, 'record'>): BackupFiles {
  return {
    // Writes the backup to a dated file and opens the share sheet (Drive, mail, messaging…).
    share: (backup, dialogTitle) =>
      withContext('Sharing the backup', async () => {
        const day = new Date(backup.exportedAt).toISOString().slice(0, 10);
        deleteSharedCopies(BACKUP_FILE, errors);
        const file = new File(Paths.cache, `scorify-${day}.json`);
        await file.write(JSON.stringify(backup));
        await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle, UTI: 'public.json' });

        return file.size > MAX_BACKUP_BYTES ? 'sharedTooLarge' : 'shared';
      }),
    pick: () => pickBackup(errors),
  };
}

/** Lets the user pick a backup file; null when they cancel. The picker's copy, all their data, is deleted once read. */
async function pickBackup(errors: Pick<ErrorLog, 'record'>): Promise<ParsedBackup | null> {
  const result = await withContext('Picking a backup', () =>
    DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true })
  );
  if (result.canceled || !result.assets[0]) return null;
  const file = new File(result.assets[0].uri);
  try {
    if (file.size > MAX_BACKUP_BYTES) return { ok: false, error: 'tooLarge' };
    return parseBackup(await withContext('Reading the picked backup', () => file.text()));
  } finally {
    deleteLeftover(file, errors, 'Picked backup copy');
  }
}
