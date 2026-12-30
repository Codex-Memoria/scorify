import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { barPaddingBottom } from '@/test/barPaddingBottom';
import { renderApp } from '@/test/render';
import type { SpaceToken } from '@/theme/scale';
import { classic } from '@/theme/themes';
import { MIN_BOTTOM_INSET_PT } from '@/ui/layout/useBottomInset';
import { ButtonBar } from '@/ui/layout/ButtonBar';

afterEach(() => {
  jest.restoreAllMocks();
});

const barWith = (paddingBottom: SpaceToken): React.JSX.Element => (
  <ButtonBar label="Valider" disabled={false} onPress={() => undefined} paddingTop="md" paddingX="xl" paddingBottom={paddingBottom} />
);

describe('ButtonBar', () => {
  it('keeps the home indicator clear under its button', async () => {
    await renderApp(barWith('xl'));

    expect(barPaddingBottom('Valider')).toBe(MIN_BOTTOM_INSET_PT + classic.space.xl);
  });
});
