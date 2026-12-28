import type { ButtonVariant } from '@/theme/theme.types';
import type { DialogAction } from './dialogQueue';
import type { ModalPlacement } from './placementLayout';

/** Lower comes first: what destroys, then the other actions, and the cancel last. */
const RANK: Readonly<Record<NonNullable<DialogAction['style']> | 'none', number>> = { destructive: 0, default: 1, even: 1, none: 1, cancel: 2 };

/**
 * A dialog's actions in the order its sheet stacks them. The cancel comes last, so the button
 * under the finger that just pressed a footer does nothing; the sort is stable, so equal ranks keep the order they were given.
 */
export function orderDialogActions(actions: readonly DialogAction[]): readonly DialogAction[] {
  return [...actions].sort((a, b) => RANK[a.style ?? 'none'] - RANK[b.style ?? 'none']);
}

/**
 * Where a dialog sits: a dialog with a single action only informs (an « OK »), and stays a card in
 * the middle of the screen as on iOS and Android; one that asks, to confirm or to choose, is a sheet.
 */
export function placementOfActions(actions: readonly DialogAction[]): ModalPlacement {
  return actions.length > 1 ? 'bottom' : 'center';
}

/** The theme's button kind that draws an action; an `even` one looks like the cancel under it, so neither answer is pushed. */
export function variantOfAction(style: DialogAction['style']): ButtonVariant {
  if (style === 'destructive') return 'danger';
  if (style === 'cancel' || style === 'even') return 'secondary';
  return 'primary';
}
