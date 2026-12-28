import { describe, expect, it } from '@jest/globals';
import type { ButtonVariant } from '@/theme/theme.types';
import type { DialogAction } from '@/ui/feedback/dialogQueue';
import { orderDialogActions, placementOfActions, variantOfAction } from '@/ui/feedback/dialogActions';

const cancel: DialogAction = { key: 'cancel', text: 'Annuler', style: 'cancel' };
const remove: DialogAction = { key: 'remove', text: 'Supprimer', style: 'destructive' };
const keep: DialogAction = { key: 'keep', text: 'Garder', style: 'default' };
const plain: DialogAction = { key: 'plain', text: 'Continuer' };
const ok: DialogAction = { key: 'ok', text: 'OK' };

describe('orderDialogActions', () => {
  it('puts the cancel last, whatever order the caller gave', () => {
    expect(orderDialogActions([cancel, remove])).toEqual([remove, cancel]);
  });

  it('puts what destroys first, then the other actions, then the cancel', () => {
    expect(orderDialogActions([cancel, keep, remove])).toEqual([remove, keep, cancel]);
  });

  it('keeps the given order between actions of the same kind, an action with no style counting as a default one', () => {
    expect(orderDialogActions([keep, plain, cancel])).toEqual([keep, plain, cancel]);
    expect(orderDialogActions([plain, keep])).toEqual([plain, keep]);
  });

  it('leaves a lone action alone, and does not change the actions it was given', () => {
    const given = [cancel, remove];

    orderDialogActions(given);

    expect(orderDialogActions([ok])).toEqual([ok]);
    expect(given).toEqual([cancel, remove]);
  });
});

describe('placementOfActions', () => {
  it('keeps a dialog with a single action a centred card: it only informs', () => {
    expect(placementOfActions([ok])).toBe('center');
  });

  it('makes a dialog that asks, to confirm or to choose, a sheet along the bottom edge', () => {
    expect(placementOfActions([cancel, remove])).toBe('bottom');
    expect(placementOfActions([keep, plain, cancel])).toBe('bottom');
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
