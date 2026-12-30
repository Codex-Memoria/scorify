import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { RoundRemovedBanner } from '@/components/RoundRemovedBanner';
import type { RemovedRoundModel } from '@/hooks/useRemovedRound';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { resetRouter } from '@/test/router';
import { resetApp } from '@/test/testApp';

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('round removed banner given its model', () => {
  const removed = (shown: number | undefined): RemovedRoundModel => ({ shown, restoring: false, restore: () => {}, dismiss: () => {} });

  it('renders nothing while no round is deleted', async () => {
    const { toJSON } = await renderApp(<></>);
    const bare = toJSON();
    await screen.unmount();

    await renderApp(<RoundRemovedBanner removed={removed(undefined)} rules={{ calculator: 'finishOrder' }} />);

    expect(screen.toJSON()).toEqual(bare);
  });
});
