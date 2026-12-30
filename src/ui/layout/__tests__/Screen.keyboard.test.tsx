import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { Platform, Text } from 'react-native';
import { bottomPaddingUnderKeyboard } from '@/test/keyboardPadding';
import { renderApp } from '@/test/render';
import { Screen } from '@/ui/layout/Screen';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Screen with a footer and the keyboard up', () => {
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
