import React from 'react';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { act, screen, userEvent, waitFor } from '@testing-library/react-native';
import type { Preference } from '@/domain/preferences';
import { CONSENT_QUESTION, preferenceValue, SEND_ERRORS, SEND_USAGE } from '@/domain/preferences';
import fr from '@/i18n/fr';
import { openDialogs, requestCloseOf } from '@/test/a11y';
import { styleOf } from '@/test/hostElements';
import { measureViewsAt, stopMeasuringViews } from '@/test/measuredViews';
import { renderApp } from '@/test/render';
import { resetRouter, setSegments } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { TourOverHome } from '@/test/tourOverHome';

const HOME = ['(tabs)'];

/** Starts an app that has a server to send to. */
function startWithServer(options?: Parameters<typeof resetApp>[0]): void {
  resetApp(options).telemetrySetup.url = 'https://telemetry.test';
}

const kept = <T extends string>(preference: Preference<T>): T => preferenceValue(preference, testApp().storage.get(preference.key) ?? undefined);

const press = async (name: string): Promise<void> => userEvent.press(await screen.findByRole('button', { name }));

beforeEach(() => {
  startWithServer();
  resetRouter();
  setSegments(HOME);
  measureViewsAt({ x: 280, y: 40, width: 56, height: 56 });
});

afterEach(stopMeasuringViews);

describe('the question about what the app may send', () => {
  it('asks a user who answered the tour before the question existed', async () => {
    await renderApp(<TourOverHome />);

    expect(await screen.findByText(fr.telemetry.askMessage)).toBeOnTheScreen();
  });

  it('keeps a yes for the errors and the usage, and does not ask again', async () => {
    await renderApp(<TourOverHome />);

    await press(fr.telemetry.accept);

    await waitFor(() => expect([kept(CONSENT_QUESTION), kept(SEND_ERRORS), kept(SEND_USAGE)]).toEqual(['done', 'on', 'on']));
    expect(openDialogs(screen)).toEqual([]);
  });

  it('sends nothing after a no, and does not ask again', async () => {
    await renderApp(<TourOverHome />);

    await press(fr.telemetry.decline);

    await waitFor(() => expect([kept(CONSENT_QUESTION), kept(SEND_ERRORS), kept(SEND_USAGE)]).toEqual(['done', 'off', 'off']));
    expect(openDialogs(screen)).toEqual([]);
    expect(testApp().transport.posts).toEqual([]);
  });

  it('draws the yes and the no alike, so neither answer is pushed', async () => {
    await renderApp(<TourOverHome />);

    const yes = await screen.findByRole('button', { name: fr.telemetry.accept });
    const no = screen.getByRole('button', { name: fr.telemetry.decline });

    expect(styleOf(yes)).toEqual(styleOf(no));
  });

  it('is not asked of a user who already chose in the settings', async () => {
    testApp().services.telemetry.allow('errors', true);

    await renderApp(<TourOverHome />);

    expect(openDialogs(screen)).toEqual([]);
    expect([kept(SEND_ERRORS), kept(SEND_USAGE)]).toEqual(['on', 'off']);
  });

  it('takes a swipe down for a no', async () => {
    await renderApp(<TourOverHome />);
    const title = await screen.findByText(fr.telemetry.askTitle);

    await act(async () => requestCloseOf(title)());

    await waitFor(() => expect(kept(CONSENT_QUESTION)).toBe('done'));
    expect([kept(SEND_ERRORS), kept(SEND_USAGE)]).toEqual(['off', 'off']);
  });

  it('waits for the tour to be refused and its last bubble closed', async () => {
    startWithServer({ tourOffered: false });
    await renderApp(<TourOverHome />);
    await press(fr.tour.offerDecline);
    await screen.findByRole('header', { name: fr.tour.declinedTitle });
    expect(openDialogs(screen)).toEqual([]);

    await press(fr.common.ok);

    expect(await screen.findByText(fr.telemetry.askMessage)).toBeOnTheScreen();
  });

  it('waits for a tour under way to be quit', async () => {
    startWithServer({ tourOffered: false });
    await renderApp(<TourOverHome />);
    await press(fr.tour.offerAccept);
    await screen.findByRole('header', { name: fr.home.settings });
    expect(openDialogs(screen)).toEqual([]);

    await act(async () => testApp().services.tour.quit());

    expect(await screen.findByText(fr.telemetry.askMessage)).toBeOnTheScreen();
  });

  it('waits for the launch screen to go', async () => {
    const view = await renderApp(<TourOverHome isLaunched={false} />);
    expect(openDialogs(screen)).toEqual([]);

    await view.rerender(<TourOverHome isLaunched />);

    expect(await screen.findByText(fr.telemetry.askMessage)).toBeOnTheScreen();
  });

  it('is not asked on another screen', async () => {
    setSegments(['settings']);

    await renderApp(<TourOverHome />);

    expect(openDialogs(screen)).toEqual([]);
  });

  it('is not asked while there is no server to send to', async () => {
    resetApp();

    await renderApp(<TourOverHome />);

    expect(openDialogs(screen)).toEqual([]);
  });
});
