import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen, userEvent, waitFor, within } from '@testing-library/react-native';
import SettingsScreen from '@/features/settings/screens/SettingsScreen';
import { HAPTICS, SCORE_KEYS } from '@/domain/preferences';
import en from '@/i18n/en';
import fr from '@/i18n/fr';
import { heardAnnouncements, openDialogs } from '@/test/a11y';
import type { Rects } from '@/test/measuredScroller';
import { layOutAround, measurePageAt, stopMeasuringPage } from '@/test/measuredScroller';
import { renderApp } from '@/test/render';
import { CHEVRON_ICON_ID } from '@/test/lucide.mock';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

jest.mock('lucide-react-native', () => jest.requireActual<typeof import('@/test/lucide.mock')>('@/test/lucide.mock').chevronIcons);

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('settings', () => {
  it('marks each section title as a heading, for the screen reader to jump between them', async () => {
    await renderApp(<SettingsScreen />);
    expect(screen.getByRole('header', { name: fr.settings.language })).toBeOnTheScreen();
  });

  it('shows the round highlights switch once', async () => {
    await renderApp(<SettingsScreen />);
    expect(screen.getAllByLabelText('Temps forts en direct')).toHaveLength(1);
  });

  it('offers to silence the keys only while the app’s own pad is on and the phone vibrates', async () => {
    testApp().services.preferences.set(SCORE_KEYS.key, 'app');
    await renderApp(<SettingsScreen />);
    const keySwitch = () => screen.queryByRole('switch', { name: new RegExp(`^${fr.settings.keyHaptics}`) });
    expect(keySwitch()).toBeChecked();

    await act(async () => testApp().services.preferences.set(HAPTICS.key, 'off'));
    expect(keySwitch()).not.toBeOnTheScreen();

    await act(async () => {
      testApp().services.preferences.set(HAPTICS.key, 'on');
      testApp().services.preferences.set(SCORE_KEYS.key, 'phone');
    });
    expect(keySwitch()).not.toBeOnTheScreen();
  });

  it('shows only the language chosen, by its own name', async () => {
    testApp().storage.set('locale', 'en');
    await renderApp(<SettingsScreen />);

    expect(screen.getByRole('button', { name: `${en.settings.language}. English` })).toBeOnTheScreen();
    expect(screen.queryByText('Deutsch')).not.toBeOnTheScreen();
  });

  it('opens the languages from the language row', async () => {
    await renderApp(<SettingsScreen />);

    await userEvent.press(screen.getByRole('button', { name: new RegExp(`^${fr.settings.language}`) }));

    expect(router.push).toHaveBeenCalledWith('/language');
  });

  it('opens the themes from the theme row', async () => {
    await renderApp(<SettingsScreen />);

    await userEvent.press(screen.getByRole('button', { name: new RegExp(`^${fr.settings.theme}`) }));

    expect(router.push).toHaveBeenCalledWith('/themes');
  });

  it('goes back to the screen it was opened from', async () => {
    await renderApp(<SettingsScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.common.back }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });
});

describe('the chevron of the rows', () => {
  it('shows one on the row that opens the privacy page', async () => {
    await renderApp(<SettingsScreen />);

    const privacy = screen.getByRole('button', { name: new RegExp(fr.privacy.row) });

    expect(within(privacy).getByTestId(CHEVRON_ICON_ID)).toBeOnTheScreen();
  });
});

describe('the help section', () => {
  it('stays when the app has no address to write to, for the guided tour it holds', async () => {
    await renderApp(<SettingsScreen />);

    expect(screen.getByRole('header', { name: fr.feedback.section })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: new RegExp(fr.feedback.tour) })).toHaveProp('accessibilityHint', fr.feedback.tourSub);
  });
});

describe('what the app may send', () => {
  it('shows nothing about sending errors or statistics while there is no server to send to', async () => {
    await renderApp(<SettingsScreen />);

    expect(screen.queryByRole('header', { name: fr.telemetry.section })).not.toBeOnTheScreen();
    expect(screen.queryByRole('switch', { name: fr.telemetry.errors })).not.toBeOnTheScreen();
  });

  it('is off until the user says so, then allowed and stopped by the same switch, each purpose on its own', async () => {
    testApp().telemetrySetup.url = 'https://telemetry.test';
    await renderApp(<SettingsScreen />);
    const errors = screen.getByRole('switch', { name: fr.telemetry.errors });
    const usage = screen.getByRole('switch', { name: fr.telemetry.usage });
    expect(errors).not.toBeChecked();
    expect(usage).not.toBeChecked();

    await userEvent.press(usage);
    expect(errors).not.toBeChecked();
    expect(usage).toBeChecked();

    await userEvent.press(errors);
    await userEvent.press(usage);
    expect(errors).toBeChecked();
    expect(usage).not.toBeChecked();
  });
});

describe('feedback', () => {
  beforeEach(() => {
    testApp().feedbackSetup.supportEmail = 'team@scorify.test';
  });

  it('gives the address under the help rows when no mail app can take the message, said as it appears', async () => {
    const said = heardAnnouncements();
    testApp().feedback.openMail = async () => 'noMailApp';
    await renderApp(<SettingsScreen />);

    await userEvent.press(screen.getByRole('button', { name: /Signaler un bug/ }));

    const label = `${fr.feedback.noMailTitle}. ${fr.feedback.noMailBody('team@scorify.test')}`;
    expect(await screen.findByLabelText(label)).toHaveProp('accessibilityRole', 'text');
    expect(said).toContain(label);
    expect(openDialogs(screen)).toEqual([]);
  });
});

describe('a notice laid out below the part of the settings that shows', () => {
  /** The page from 100 to 500 pt with its content starting at 40, and a notice whose last 20 pt are under it. */
  const NOTICE_UNDER_PAGE: Rects = { viewport: [0, 100, 360, 400], block: [0, 440, 360, 80] };

  afterEach(stopMeasuringPage);

  it('leaves the user where they scrolled when the page lays out again', async () => {
    const scrollTo = measurePageAt(NOTICE_UNDER_PAGE);
    testApp().backupFiles.next = { ok: false, error: 'invalid', cause: new Error('bad') };
    await renderApp(<SettingsScreen />);
    await userEvent.press(screen.getByRole('button', { name: /Importer une sauvegarde/ }));
    const notice = await screen.findByRole('alert', { name: fr.backup.errors.invalid });
    await layOutAround(notice);
    await waitFor(() => expect(scrollTo).toHaveBeenCalledTimes(1));

    await layOutAround(notice);
    await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));

    expect(scrollTo).toHaveBeenCalledTimes(1);
  });
});

describe('what the settings tell of their actions', () => {
  it('takes the notice down when the user starts another action of its section', async () => {
    await renderApp(<SettingsScreen />);
    await userEvent.press(screen.getByRole('button', { name: /Effacer toutes mes données/ }));
    await userEvent.press(await screen.findByRole('button', { name: fr.erase.confirm }));
    await screen.findByLabelText(`${fr.erase.done}. ${fr.erase.doneBody}`);

    await userEvent.press(screen.getByRole('button', { name: /Exporter mes données/ }));

    expect(screen.queryByLabelText(`${fr.erase.done}. ${fr.erase.doneBody}`)).not.toBeOnTheScreen();
  });

  it('disables sharing an empty error log, and says why on the row, with no dialog', async () => {
    await renderApp(<SettingsScreen />);

    const share = screen.getByRole('button', { name: new RegExp(fr.errorLog.title) });
    await userEvent.press(share);

    expect(share).toBeDisabled();
    expect(within(share).getByText(fr.errorLog.sub(0))).toBeOnTheScreen();
    expect(openDialogs(screen)).toEqual([]);
  });
});
