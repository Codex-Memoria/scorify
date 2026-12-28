import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { Platform, Text } from 'react-native';
import { barPaddingBottom } from '@/test/barPaddingBottom';
import { KEYBOARD_HEIGHT_PT, bottomPaddingUnderKeyboard } from '@/test/keyboardPadding';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { ButtonBar } from '@/ui/layout/ButtonBar';
import { Screen } from '@/ui/layout/Screen';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Screen with a footer and the keyboard up', () => {
  it("lifts the page by the keyboard height and keeps only the footer's own padding under the button", async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    const footer = <ButtonBar label="Valider" disabled={false} onPress={() => undefined} paddingTop="md" paddingX="xl" paddingBottom="xl" />;
    await renderApp(
      <Screen avoidKeyboard header={<Text>Saisie</Text>} footer={footer}>
        <Text>Champ</Text>
      </Screen>
    );

    const pagePadding = await bottomPaddingUnderKeyboard(screen.getByText('Saisie'));

    expect(pagePadding).toBe(KEYBOARD_HEIGHT_PT);
    expect(barPaddingBottom('Valider')).toBe(classic.space.xl);
  });

  it('does not lift a page that did not ask for it', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    await renderApp(
      <Screen header={<Text>Lecture</Text>}>
        <Text>Texte</Text>
      </Screen>
    );

    expect(await bottomPaddingUnderKeyboard(screen.getByText('Lecture'))).toBeUndefined();
  });
});
