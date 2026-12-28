import { Download, Upload } from 'lucide-react-native';
import type { Backup, ImportMode } from '@/domain/backup/backup';
import { backupSummary } from '@/domain/backup/backup';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { useServices } from '@/hooks/useServices';
import { useAction } from '@/hooks/useAction';
import type { ShowNotice } from '@/ui/feedback/NoticeBanner';
import type { Dialogs } from '@/ui/feedback/useDialogs';
import { useDialogs } from '@/ui/feedback/useDialogs';
import type { SettingsAction } from '@/features/settings/components/ActionRows';

/**
 * The export and import rows of the settings, each guarded against a second share sheet or import.
 * @param showNotice - tells in the screen why a file cannot be imported and that the import is done; each row takes the previous notice down first.
 */
export function useBackupActions(showNotice: ShowNotice): readonly SettingsAction[] {
  const tr = useT();
  const dialogs = useDialogs();
  const { backup } = useServices();

  const importData = async (): Promise<void> => {
    showNotice(undefined);
    const picked = await backup.pick();
    if (!picked) return;
    if (!picked.ok) {
      showNotice({ kind: 'warning', message: tr.backup.errors[picked.error] });
      return;
    }
    const mode = await askImportMode(dialogs, tr, picked.backup);
    if (!mode) return;
    const gameCount = await backup.restore(picked.backup, mode);
    showNotice({ kind: 'success', title: tr.backup.done, message: tr.backup.doneBody(gameCount) });
  };

  const [runExport] = useAction(
    () => {
      showNotice(undefined);
      return backup.share(tr.backup.shareTitle);
    },
    { fallback: tr.backup.failed }
  );
  const [runImport] = useAction(importData, { fallback: tr.backup.failed });
  return [
    { key: 'export', icon: Upload, title: tr.backup.export, sub: tr.backup.exportSub, onPress: runExport },
    { key: 'import', icon: Download, title: tr.backup.import, sub: tr.backup.importSub, onPress: runImport },
  ];
}

/** Shows what the file holds and asks whether to merge it with the data or replace them; null when cancelled. */
function askImportMode(dialogs: Dialogs, tr: Dict, backup: Readonly<Backup>): Promise<ImportMode | null> {
  const s = backupSummary(backup);
  return dialogs.choose<ImportMode>(
    tr.backup.confirmTitle,
    tr.backup.confirmBody(s.players, s.templates, s.games, tr.format.shortDate(s.exportedAt)),
    [
      { key: 'merge', text: tr.backup.merge },
      { key: 'replace', text: tr.backup.replace, destructive: true },
    ]
  );
}
