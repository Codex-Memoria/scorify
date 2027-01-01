import { describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { NumberEntry } from '@/ui/keyboard/NumberEntryProvider';
import { NumberEntryProvider, useNumberEntryControl } from '@/ui/keyboard/NumberEntryProvider';

/** The entry of a field on the app's pad, which writes down the keys it is given. */
function anEntry(id: string): NumberEntry & { readonly typed: string[] } {
  const typed: string[] = [];
  const nothing = (): void => undefined;

  return {
    id,
    typed,
    isOnPad: true,
    isReaderCalled: false,
    extraKey: undefined,
    submitKey: 'next',
    press: (key) => void typed.push(key),
    takeBack: nothing,
    submit: nothing,
    dismiss: nothing,
    leave: nothing,
  };
}

describe('NumberEntryProvider', () => {
  it('types in the field just reached, before its keys are drawn for it, and nowhere once closed', async () => {
    const { result } = await renderHook(useNumberEntryControl, { wrapper: NumberEntryProvider });
    const keys = result.current;
    const [ana, bruno] = [anEntry('ana'), anEntry('bruno')];
    await act(async () => keys.open(ana));

    await act(async () => {
      keys.open(bruno);
      keys.press('8');
      keys.close('bruno');
      keys.press('9');
    });

    expect(ana.typed).toEqual([]);
    expect(bruno.typed).toEqual(['8']);
  });
});
