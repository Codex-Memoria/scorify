import { useSyncExternalStore } from 'react';
import { FileText, Trash2 } from 'lucide-react-native';
import type { SettingsAction } from '@/features/settings/components/ActionRows';
import { useAction } from '@/hooks/useAction';
import { useServices } from '@/hooks/useServices';
import { useT } from '@/i18n';
import { useDialogs } from '@/ui/feedback/useDialogs';

/** The error log rows of the settings: share the log, and clear it once it holds errors. */
export function useErrorLogActions(): readonly SettingsAction[] {
  const tr = useT().errorLog;
  const dialogs = useDialogs();
  const { errors } = useServices();
  const loggedErrors = useSyncExternalStore(errors.onCountChanged, errors.count);

  const [runShareLog] = useAction(() => errors.share(tr.shareTitle), { fallback: tr.failed });
  const [runClearLog] = useAction(async (): Promise<void> => {
    if (await dialogs.confirm(tr.clearTitle, tr.clearSub, tr.clearConfirm)) errors.clear();
  });
  // With nothing logged there is nothing to share: the row is out of reach and its line says why.
  const isEmpty = loggedErrors === 0;
  const share: SettingsAction = { key: 'share', icon: FileText, title: tr.title, sub: tr.sub(loggedErrors), disabled: isEmpty, onPress: runShareLog };
  if (isEmpty) return [share];

  return [share, { key: 'clear', icon: Trash2, title: tr.clear, sub: tr.clearSub, onPress: runClearLog }];
}
