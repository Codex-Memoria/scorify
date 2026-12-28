import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { Pressable, Text } from 'react-native';
import { screen, userEvent } from '@testing-library/react-native';
import { ROUND_HIGHLIGHTS } from '@/domain/preferences';
import { usePreference } from '@/hooks/usePreference';
import { renderApp } from '@/test/render';
import { resetApp, resetAppBeforeStart, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
});

function Highlights({ label }: { readonly label: string }) {
  const [value, setValue] = usePreference(ROUND_HIGHLIGHTS);
  return (
    <Pressable accessibilityRole="button" onPress={() => setValue(value === 'on' ? 'off' : 'on')}>
      <Text>{`${label} ${value}`}</Text>
    </Pressable>
  );
}

describe('usePreference', () => {
  it('starts from the value stored before launch', async () => {
    const app = resetAppBeforeStart();
    app.storage.set('roundHighlights', 'off');
    await app.services.app.start();

    await renderApp(<Highlights label="highlights" />);

    expect(screen.getByText('highlights off')).toBeOnTheScreen();
  });

  it('falls back on a stored value it does not know', async () => {
    const app = resetAppBeforeStart();
    app.storage.set('roundHighlights', 'sometimes');
    await app.services.app.start();

    await renderApp(<Highlights label="highlights" />);

    expect(screen.getByText('highlights on')).toBeOnTheScreen();
  });

  it('shows a change at once to every reader and keeps it for the next launch', async () => {
    await renderApp(
      <>
        <Highlights label="settings" />
        <Highlights label="card" />
      </>
    );

    await userEvent.press(screen.getByRole('button', { name: 'settings on' }));

    expect(screen.getByText('card off')).toBeOnTheScreen();
    expect(testApp().storage.values.get('roundHighlights')).toBe('off');
  });
});
