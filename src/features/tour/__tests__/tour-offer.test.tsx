import React from 'react';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { act, screen, userEvent, waitFor } from '@testing-library/react-native';
import { TOUR_OFFERED } from '@/domain/preferences';
import fr from '@/i18n/fr';
import { openDialogs, requestCloseOf } from '@/test/a11y';
import { measureViewsAt, stopMeasuringViews } from '@/test/measuredViews';
import { renderApp } from '@/test/render';
import { resetRouter, setSegments } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { TOUR_STEP_COUNT, TourOverHome } from '@/test/tourOverHome';

const HOME = ['(tabs)'];

const offerButton = (name: string) => screen.findByRole('button', { name });

beforeEach(() => {
  resetApp({ tourOffered: false });
  resetRouter();
  setSegments(HOME);
  measureViewsAt({ x: 280, y: 40, width: 56, height: 56 });
});

afterEach(stopMeasuringViews);

describe('the offer of the guided tour', () => {
  it('asks once the launch screen is gone and the home shows, with the words of the offer', async () => {
    await renderApp(<TourOverHome />);

    expect(await screen.findByText(fr.tour.offerTitle)).toBeOnTheScreen();
    expect(screen.getByText(fr.tour.offerMessage)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.tour.offerAccept })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.tour.offerDecline })).toBeOnTheScreen();
  });

  it('waits for the launch screen to go', async () => {
    const view = await renderApp(<TourOverHome isLaunched={false} />);
    expect(openDialogs(screen)).toEqual([]);

    await view.rerender(<TourOverHome isLaunched />);

    expect(await screen.findByText(fr.tour.offerTitle)).toBeOnTheScreen();
  });

  it('waits for the home', async () => {
    setSegments(['settings']);

    await renderApp(<TourOverHome />);

    expect(openDialogs(screen)).toEqual([]);
  });

  it('asks only once, however often the home is back while the question is open', async () => {
    await renderApp(<TourOverHome />);
    await screen.findByText(fr.tour.offerTitle);
    await act(async () => setSegments(['players']));
    await act(async () => setSegments(HOME));

    await userEvent.press(await offerButton(fr.tour.offerAccept));

    // A second question, queued behind the first, would be on screen now.
    await screen.findByText(fr.tour.counter(1, TOUR_STEP_COUNT));
    expect(openDialogs(screen)).toEqual([]);
  });

  it('starts the tour on an acceptance, and does not ask again', async () => {
    await renderApp(<TourOverHome />);

    await userEvent.press(await offerButton(fr.tour.offerAccept));

    expect(await screen.findByText(fr.tour.counter(1, TOUR_STEP_COUNT))).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: fr.home.settings })).toBeOnTheScreen();
    expect(testApp().storage.get(TOUR_OFFERED.key)).toBe('done');
  });

  it('leaves the refusal bubble on the settings button after a refusal', async () => {
    await renderApp(<TourOverHome />);

    await userEvent.press(await offerButton(fr.tour.offerDecline));

    expect(await screen.findByRole('header', { name: fr.tour.declinedTitle })).toBeOnTheScreen();
    expect(screen.getByText(fr.tour.declinedText(fr.home.settings, fr.feedback.section))).toBeOnTheScreen();
    expect(screen.queryByText(fr.tour.counter(1, 1))).toBeNull();
    expect(screen.queryByRole('button', { name: fr.tour.quitA11y })).toBeNull();
    expect(testApp().storage.get(TOUR_OFFERED.key)).toBe('done');
  });

  it('logs the failure when the answer cannot be carried out, which no one waits on', async () => {
    testApp().services.tour.start = () => {
      throw new Error('no trial game');
    };
    await renderApp(<TourOverHome />);

    await userEvent.press(await offerButton(fr.tour.offerAccept));

    await waitFor(() => expect(testApp().errorLog.entries.map((entry) => String(entry.error))).toEqual(['Error: no trial game']));
  });

  it('takes a tap outside the sheet, a swipe down or Back for a refusal', async () => {
    await renderApp(<TourOverHome />);
    const title = await screen.findByText(fr.tour.offerTitle);

    await act(async () => requestCloseOf(title)());

    expect(await screen.findByRole('header', { name: fr.tour.declinedTitle })).toBeOnTheScreen();
  });

  it('closes the refusal bubble with its one button', async () => {
    await renderApp(<TourOverHome />);
    await userEvent.press(await offerButton(fr.tour.offerDecline));

    await userEvent.press(await screen.findByRole('button', { name: fr.common.ok }));

    expect(screen.queryByRole('header', { name: fr.tour.declinedTitle })).toBeNull();
  });

  it('does not ask again on a later launch', async () => {
    testApp().storage.set(TOUR_OFFERED.key, 'done');
    testApp().services.preferences.load();

    await renderApp(<TourOverHome />);

    expect(openDialogs(screen)).toEqual([]);
  });
});
