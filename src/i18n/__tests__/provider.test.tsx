import { beforeEach, describe, expect, it } from '@jest/globals';
import React from 'react';
import { Pressable, Text } from 'react-native';
import { act, render, renderHook, screen, userEvent } from '@testing-library/react-native';
import { I18nProvider, useI18n, useT } from '..';
import { createLocaleStore } from '@/i18n/localeStore';
import type { FakePhone } from '@/test/fakePhone';
import { comeBack, fakePhone } from '@/test/fakePhone';

/** The phone of the current test, whose languages change while the app is in the background. */
let phone: FakePhone;

async function comeBackWith(languages: string[]): Promise<void> {
  phone.languages = languages;
  await act(async () => comeBack(phone));
}

function Probe(): React.JSX.Element {
  const { tr, setSetting } = useI18n();
  return (
    <>
      <Text>{tr.common.cancel}</Text>
      <Text>{tr.format.score(2400)}</Text>
      <Pressable accessibilityRole="button" onPress={() => setSetting('en')}>
        <Text>pick English</Text>
      </Pressable>
    </>
  );
}

describe('I18nProvider', () => {
  beforeEach(async () => {
    const fake = fakePhone(['fr']);
    phone = fake.phone;
    await render(
      <I18nProvider store={createLocaleStore(fake.ports)}>
        <Probe />
      </I18nProvider>
    );
  });

  it('follows a phone language changed while the app was in the background', async () => {
    expect(screen.getByText('Annuler')).toBeOnTheScreen();
    await comeBackWith(['de', 'fr']);
    expect(screen.getByText('Abbrechen')).toBeOnTheScreen();
    expect(screen.getByText('2.400')).toBeOnTheScreen();
  });

  it('renders in the language picked in the settings', async () => {
    await userEvent.press(screen.getByRole('button', { name: 'pick English' }));
    expect(screen.getByText('Cancel')).toBeOnTheScreen();
    expect(screen.getByText('2,400')).toBeOnTheScreen();
  });
});

describe('useT', () => {
  it('says what is missing when a view reads the dictionary without its provider', async () => {
    await expect(renderHook(() => useT())).rejects.toThrow('useT needs an I18nProvider above it');
  });
});
