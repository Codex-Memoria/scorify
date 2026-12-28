import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { Keyboard } from 'react-native';
import { barPaddingBottom } from '@/test/barPaddingBottom';
import { renderApp } from '@/test/render';
import type { SpaceToken } from '@/theme/scale';
import { classic } from '@/theme/themes';
import { TabBarProvider } from '@/ui/layout/TabBarProvider';
import { MIN_BOTTOM_INSET_PT } from '@/ui/layout/useBottomInset';
import { ButtonBar } from '@/ui/layout/ButtonBar';

/** A keyboard 259 pt high at the bottom of a 740 pt screen. */
const COVERING_FRAME = { height: 259, screenY: 481, width: 360, screenX: 0 };
/** The gap kept to the button's visible bottom, and the classic primary shadow (`0 2px 0`) that hangs below its box. */
const VISIBLE_GAP_PT = 12;
const CLASSIC_RELIEF_PT = 2;

afterEach(() => {
  jest.restoreAllMocks();
});

const barWith = (paddingBottom: SpaceToken): React.JSX.Element => (
  <ButtonBar label="Valider" disabled={false} onPress={() => undefined} paddingTop="md" paddingX="xl" paddingBottom={paddingBottom} />
);

describe('ButtonBar', () => {
  it('leaves as much space under its button as above it on a tab, whose bar clears the home indicator', async () => {
    await renderApp(<TabBarProvider>{barWith('xl')}</TabBarProvider>);

    expect(barPaddingBottom('Valider')).toBe(classic.space.md);
  });

  it('keeps the home indicator clear under its button', async () => {
    await renderApp(barWith('xl'));

    expect(barPaddingBottom('Valider')).toBe(MIN_BOTTOM_INSET_PT + classic.space.xl);
  });

  it('keeps only its own padding while the keyboard is up, when it holds the gap above the keyboard', async () => {
    jest.spyOn(Keyboard, 'metrics').mockReturnValue(COVERING_FRAME);
    await renderApp(barWith('xl'));

    expect(barPaddingBottom('Valider')).toBe(classic.space.xl);
  });

  it('leaves 12 pt between the keyboard and the visible bottom of its button, relief included', async () => {
    jest.spyOn(Keyboard, 'metrics').mockReturnValue(COVERING_FRAME);
    await renderApp(barWith('md'));

    expect(barPaddingBottom('Valider')).toBe(VISIBLE_GAP_PT + CLASSIC_RELIEF_PT);
  });
});
