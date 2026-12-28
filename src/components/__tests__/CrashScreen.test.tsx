import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { CrashScreen } from '@/components/CrashScreen';
import { I18nProvider } from '@/i18n';
import fr from '@/i18n/fr';
import { createLocaleStore, storedLocaleSetting } from '@/i18n/localeStore';
import { createMemoryStorage } from '@/test/fakes';
import { ServicesProvider } from '@/components/ServicesProvider';
import type { TestApp } from '@/test/testApp';
import { resetApp } from '@/test/testApp';

const localeStore = createLocaleStore({
  systemLanguages: () => ['fr'],
  onForeground: () => () => undefined,
  ...storedLocaleSetting(createMemoryStorage()),
});

let app: TestApp;

beforeEach(() => {
  app = resetApp();
});

/** The crash screen alone with the services and the language, as the root error boundary renders it, above the store. */
async function renderCrash(error: Error): Promise<void> {
  await render(
    <ServicesProvider services={app.services}>
      <I18nProvider store={localeStore}>
        <CrashScreen error={error} retry={async () => {}} />
      </I18nProvider>
    </ServicesProvider>
  );
}

describe('crash screen', () => {
  it('logs the error that kept the screen from rendering', async () => {
    const crash = new Error('undefined is not a function');

    await renderCrash(crash);

    expect(app.errorLog.entries).toEqual([expect.objectContaining({ kind: 'render', error: crash })]);
  });

  it('logs why the error log could not be shared', async () => {
    const refused = new Error('share sheet unavailable');
    app.errorLog.share = () => Promise.reject(refused);
    await renderCrash(new Error('undefined is not a function'));

    await userEvent.press(screen.getByRole('button', { name: fr.errorLog.share }));

    await waitFor(() => expect(app.errorLog.entries.map((e) => e.error)).toContain(refused));
  });
});
