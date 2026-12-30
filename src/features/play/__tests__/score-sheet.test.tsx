import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, within } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, Rules } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter } from '@/test/router';
import { ScoreSheetOf } from '@/test/ScoreSheetOf';
import { resetApp, testApp } from '@/test/testApp';

/** Draws the sheet of a game of Ana and Ben that played `rounds` rounds, each scored `[ana, ben]`. */
async function sheetWith(rules: Partial<Rules>, rounds: readonly (readonly [ana: number, ben: number])[]): Promise<void> {
  await renderApp(<ScoreSheetOf game={await gameWith(rules, rounds)} />);
}

/** A game of Ana and Ben that played `rounds` rounds, each scored `[ana, ben]`. */
async function gameWith(rules: Partial<Rules>, rounds: readonly (readonly [ana: number, ben: number])[]): Promise<Game> {
  const { services } = testApp();
  const started = await services.games.start({
    templateId: null,
    name: 'Test',
    rules: { ...QUICK_RULES, ...rules },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  const [ana, ben] = started.participants.map((p) => p.id);
  for (const [anaScore, benScore] of rounds) {
    await services.games.submitRound(started.id, { [required(ana, 'Ana')]: anaScore, [required(ben, 'Ben')]: benScore });
  }
  return required(
    testApp()
      .store.getState()
      .games.find((g) => g.id === started.id),
    'started game'
  );
}

/** A text as Testing Library compares it with a pattern: its runs of spaces, no-break ones included, made one space. */
const spaced = (text: string): string => text.replace(/\s+/g, ' ');

/** The line of `name` at `rank`, found by its accessible name, which starts with the place and the name. */
function rowOf(rank: number, name: string): ReturnType<typeof screen.getByLabelText> {
  return screen.getByLabelText(new RegExp(`^${spaced(fr.common.rankLabel(fr.format.ordinal(rank), name))}`));
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('score sheet rows', () => {
  it('say only the last round for seats tied at the top', async () => {
    await sheetWith({}, [[10, 10]]);

    expect(within(rowOf(1, 'Ana')).getByText(fr.roundWords.round.last('10'))).toBeOnTheScreen();
    expect(within(rowOf(1, 'Ben')).getByText(fr.roundWords.round.last('10'))).toBeOnTheScreen();
  });

  it('badge the seat that deals the next round, and only that one', async () => {
    await sheetWith({ rotatingDealer: true }, [[10, 20]]);

    expect(screen.getAllByLabelText(fr.dealer.a11y)).toHaveLength(1);
    expect(within(rowOf(1, 'Ben')).getByLabelText(fr.dealer.a11y)).toBeOnTheScreen();
  });
});
