import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import EndScreen from '@/features/play/screens/EndScreen';
import type { GameId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { classic } from '@/theme/themes';
import { withAlpha } from '@/theme/color';

/** A finished game of guests, the first score going to the first name; the end screen's route is set to it. */
async function finishedGame(names: readonly string[], scores: readonly number[]): Promise<GameId> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: QUICK_RULES,
    participants: names.map((guestName, color) => ({ guestName, color })),
  });
  await services.games.submitRound(game.id, Object.fromEntries(seatIdsOf(game, names.length).map((id, i) => [id, scores[i] ?? 0])));
  await services.games.finish(game.id);
  setParams({ id: game.id });
  return game.id;
}

/** The ranking line of a seat, a button whose name starts with its place and name. */
const lineOf = (place: string, name: string) => screen.getByRole('button', { name: new RegExp(`^${place} : ${name}`) });

/** A seat's avatar on the podium, a button named by the seat: hidden from screen readers, as the whole podium is. */
const podiumAvatarOf = (name: string) => screen.getByRole('button', { name, includeHiddenElements: true });

const GLOW = withAlpha(classic.colors.stage.highlight, 0.12);

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('end screen ranking list', () => {
  it('gives the avatars’ width to the names at ×2', async () => {
    atLargestText();
    await finishedGame(['Ana', 'Ben', 'Cléo', 'Dan'], [40, 30, 20, 10]);
    await renderApp(<EndScreen />);

    expect(lineOf('1er', 'Ana')).toBeOnTheScreen();
    // A guest's avatar shows their initials, hidden from screen readers.
    expect(within(lineOf('1er', 'Ana')).queryByText('AN', { includeHiddenElements: true })).not.toBeOnTheScreen();
  });

  it('glows on every line ranked first, a tie included, and on no other', async () => {
    await finishedGame(['Ana', 'Ben', 'Cléo'], [30, 30, 10]);
    await renderApp(<EndScreen />);

    expect(lineOf('1er', 'Ana')).toHaveStyle({ backgroundColor: GLOW });
    expect(lineOf('1er', 'Ben')).toHaveStyle({ backgroundColor: GLOW });
    expect(lineOf('3e', 'Cléo')).not.toHaveStyle({ backgroundColor: GLOW });
  });

  it('opens the same detail sheet from a seat’s avatar on the podium as from its line', async () => {
    await finishedGame(['Ana', 'Ben', 'Cléo'], [30, 20, 10]);
    await renderApp(<EndScreen />);

    await userEvent.press(podiumAvatarOf('Ben'));

    expect(screen.getByRole('header', { name: 'Ben' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.common.close })).toBeOnTheScreen();
  });
});
