import { describe, expect, it } from '@jest/globals';
import type { ButtonVariant } from '@/theme/theme.types';
import type { DialogAction } from '@/ui/feedback/dialogQueue';
import { orderDialogActions, placementOfActions, variantOfAction } from '@/ui/feedback/dialogActions';

const cancel: DialogAction = { key: 'cancel', text: 'Annuler', style: 'cancel' };
const remove: DialogAction = { key: 'remove', text: 'Supprimer', style: 'destructive' };
const keep: DialogAction = { key: 'keep', text: 'Garder', style: 'default' };
const ok: DialogAction = { key: 'ok', text: 'OK' };

describe('orderDialogActions', () => {
  it('puts what destroys first, then the other actions, then the cancel', () => {
    expect(orderDialogActions([cancel, keep, remove])).toEqual([remove, keep, cancel]);
  });
});

describe('placementOfActions', () => {
  it('keeps a dialog with a single action a centred card: it only informs', () => {
    expect(placementOfActions([ok])).toBe('center');
  });
});

describe('variantOfAction', () => {
  it.each<[DialogAction['style'], ButtonVariant]>([
    ['destructive', 'danger'],
    ['cancel', 'secondary'],
    ['even', 'secondary'],
    ['default', 'primary'],
    [undefined, 'primary'],
  ])('draws a %s action as the %s button', (style, variant) => {
    expect(variantOfAction(style)).toBe(variant);
  });
});
