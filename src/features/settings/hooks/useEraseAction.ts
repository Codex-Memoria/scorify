import { Trash2 } from 'lucide-react-native';
import { useT } from '@/i18n';
import { useServices } from '@/hooks/useServices';
import { useAction } from '@/hooks/useAction';
import type { ShowNotice } from '@/ui/feedback/NoticeBanner';
import { useDialogs } from '@/ui/feedback/useDialogs';
import type { SettingsAction } from '@/features/settings/components/ActionRows';

/**
 * The settings row that erases everything the user entered, after a confirmation.
 * @param showNotice - tells in the screen that everything is erased; the row takes the previous notice down first.
 */
export function useEraseAction(showNotice: ShowNotice): SettingsAction {
  const tr = useT();
  const dialogs = useDialogs();
  const { erasure } = useServices();

  const eraseAll = async (): Promise<void> => {
    showNotice(undefined);
    if (!(await dialogs.confirm(tr.erase.confirmTitle, tr.erase.confirmBody, tr.erase.confirm))) return;
    await erasure.eraseAll();
    showNotice({ kind: 'success', title: tr.erase.done, message: tr.erase.doneBody });
  };

  const [runErase] = useAction(eraseAll, { fallback: tr.erase.failed });
  return { key: 'erase', icon: Trash2, title: tr.erase.title, sub: tr.erase.sub, onPress: runErase };
}
