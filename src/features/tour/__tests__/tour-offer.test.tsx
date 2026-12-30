import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { act, screen, userEvent } from '@testing-library/react-native';
import fr from '@/i18n/fr';
import { openDialogs } from '@/test/a11y';
import { measureViewsAt, stopMeasuringViews } from '@/test/measuredViews';
import { renderApp } from '@/test/render';
import { resetRouter, setSegments } from '@/test/router';
import { resetApp } from '@/test/testApp';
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
});
