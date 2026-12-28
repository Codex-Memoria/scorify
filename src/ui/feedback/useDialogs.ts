import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import type { DialogQueue } from './dialogQueue';
import { useDialogQueue } from './DialogProvider';

/** One option of `choose`; `selected` marks the current one when the options are values, not actions. */
interface Choice<K extends string> {
  readonly key: K;
  readonly text: string;
  readonly destructive?: boolean;
  readonly selected?: boolean;
}

/** How a confirmation looks: the cancel button's own words, red unless the action destroys nothing, or both answers drawn alike. */
export interface ConfirmLook {
  readonly cancelText?: string;
  readonly destructive?: boolean;
  /** Draws yes and no alike, for a consent no button may push. */
  readonly isEven?: boolean;
}

/** The app's dialogs, shown in its theme and language. */
export interface Dialogs {
  /** Asks to confirm an action, red like a deletion unless `look.destructive` is false; resolves true when confirmed. */
  confirm(title: string, message: string, confirmText: string, look?: ConfirmLook): Promise<boolean>;
  alert(title: string, message: string): void;
  /** Asks to pick one of `actions` (plus cancel), stacked as `orderDialogActions` orders them; resolves with the chosen key, or null. */
  choose<K extends string>(title: string, message: string, actions: readonly Choice<K>[]): Promise<K | null>;
}

/** The dialogs of the nearest DialogProvider, with their buttons in the current language. */
export function useDialogs(): Dialogs {
  const queue = useDialogQueue();
  const tr = useT();
  return dialogsOf(queue, tr);
}

function dialogsOf(queue: DialogQueue, tr: Dict): Dialogs {
  return {
    async confirm(title, message, confirmText, look = {}) {
      const { cancelText = tr.confirm.cancel, destructive = true, isEven = false } = look;
      const plainStyle = isEven ? 'even' : 'default';
      const key = await queue.open(title, message, [
        { key: 'cancel', text: cancelText, style: 'cancel' },
        { key: 'confirm', text: confirmText, style: destructive ? 'destructive' : plainStyle },
      ]);
      return key === 'confirm';
    },
    alert(title, message) {
      void queue.open(title, message, [{ key: 'ok', text: tr.common.ok }]);
    },
    async choose<K extends string>(title: string, message: string, actions: readonly Choice<K>[]) {
      const key = await queue.open(title, message, [
        { key: '__cancel', text: tr.confirm.cancel, style: 'cancel' },
        ...actions.map((a) => ({
          key: a.key,
          text: a.text,
          style: a.destructive ? ('destructive' as const) : ('default' as const),
          // Left out when not given: `selected: undefined` is not allowed on a DialogAction.
          ...(a.selected === undefined ? {} : { selected: a.selected }),
        })),
      ]);
      return actions.find((a) => a.key === key)?.key ?? null;
    },
  };
}
