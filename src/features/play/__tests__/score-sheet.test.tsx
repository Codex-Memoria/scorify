import { StyleSheet } from 'react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, within } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, Rules } from '@/domain/game/types';
import { molkkyState, throwScores } from '@/domain/rulesets/molkky/molkky';
import fr from '@/i18n/fr';
import { atTextSize } from '@/test/atTextSize';
import { seatIdsOf } from '@/test/seats';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter } from '@/test/router';
import { ScoreSheetOf } from '@/test/ScoreSheetOf';
import { resetApp, testApp } from '@/test/testApp';
import { renderInTheme } from '@/test/renderInTheme';
import { themes } from '@/theme/themes';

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

describe('score sheet', () => {
  it('shows the rounds played out of the planned number', async () => {
    await sheetWith({ maxRounds: 5 }, [
      [10, 10],
      [10, 10],
    ]);

    expect(screen.getByText('Tour 2 / 5')).toBeOnTheScreen();
  });

  it('counts a darts game limited in visits in the visits each player has thrown', async () => {
    const { services } = testApp();
    const game = await services.games.start({
      templateId: null,
      name: 'Fléchettes',
      rules: { ...QUICK_RULES, calculator: 'darts', darts: { visits: 10 } },
      participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
    });
    for (const seat of [0, 1, 0]) {
      const by = required(game.participants[seat], 'thrower').id;
      await services.games.submitRound(game.id, {}, { darts: { by, darts: [{ sector: 20, ring: 'single' }] } });
    }
    await renderApp(<ScoreSheetOf game={required(testApp().store.getState().games[0], 'darts game')} />);

    expect(screen.getByText('Volées 1 / 10')).toBeOnTheScreen();
    expect(screen.getByLabelText('1 volée jouée sur 10 par joueur')).toBeOnTheScreen();
  });

  it('leaves out a darts game’s round limit, which never ends it', async () => {
    await sheetWith({ calculator: 'darts', maxRounds: 2 }, []);
    expect(screen.getByText('Tour 0 / ∞')).toBeOnTheScreen();
  });

  it('keeps the round counter on one line, so it never breaks mid-word', async () => {
    await sheetWith({}, []);

    expect(screen.getByText('Tour 0 / ∞').props.numberOfLines).toBe(1);
  });

  it('writes the round counter in the page’s muted ink on the game screen, which is dark in some themes', async () => {
    await renderInTheme('cards', <ScoreSheetOf game={await gameWith({}, [[30, 10]])} tone="page" />);

    expect(StyleSheet.flatten(screen.getByText('Tour 1 / ∞').props.style).color).toBe(themes.cards.colors.onBgMuted);
  });

  it('writes the round counter in the card’s muted ink on a card, as on the end screen', async () => {
    await renderInTheme('cards', <ScoreSheetOf game={await gameWith({}, [[30, 10]])} />);

    expect(StyleSheet.flatten(screen.getByText('Tour 1 / ∞').props.style).color).toBe(themes.cards.colors.textMuted);
  });

  it('has no title above the list: the selected view or tab names it', async () => {
    await sheetWith({}, [[30, 10]]);

    expect(screen.queryByText('Feuille de marque')).not.toBeOnTheScreen();
    expect(screen.getByText('Tour 1 / ∞')).toBeOnTheScreen();
  });
});

describe('score sheet at any text size', () => {
  it.each([1, 1.3, 2])('is the ranked list, with no grid of rounds, at ×%s', async (fontScale) => {
    atTextSize(fontScale);
    await sheetWith({}, [[30, 10]]);

    expect(rowOf(1, 'Ana')).toBeOnTheScreen();
    expect(screen.queryByText('T1')).not.toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /Inverser|Trier par total/ })).not.toBeOnTheScreen();
  });
});

describe('score sheet rows in a game of one thrower per round', () => {
  async function molkkyGame(throws: readonly (readonly [by: 0 | 1, pins: number])[]): Promise<void> {
    const { games } = testApp().services;
    const started = await games.start({
      templateId: null,
      name: 'Mölkky',
      rules: { ...QUICK_RULES, calculator: 'molkky' },
      participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
    });
    const ids = seatIdsOf(started, 2);
    for (const [by, pins] of throws) {
      const game = required(
        testApp()
          .store.getState()
          .games.find((g) => g.id === started.id),
        'started game'
      );
      const molkky = { by: ids[by], pins: [pins] };
      await games.submitRound(
        game.id,
        throwScores({
          ids,
          state: molkkyState(ids, game.rounds),
          throwing: molkky,
        }),
        { molkky }
      );
    }
    const game = required(
      testApp()
        .store.getState()
        .games.find((g) => g.id === started.id),
      'started game'
    );
    await renderApp(<ScoreSheetOf game={game} />);
  }

  it('say nothing of a last turn for a seat that has not thrown yet', async () => {
    await molkkyGame([[0, 5]]);

    expect(within(rowOf(1, 'Ana')).getByText(`${fr.roundWords.round.last('5')}`, { exact: false })).toBeOnTheScreen();
    expect(within(rowOf(2, 'Ben')).queryByText(/Dernier tour/)).not.toBeOnTheScreen();
  });

  it('say each seat’s own last throw, not the last round’s zero', async () => {
    await molkkyGame([
      [0, 5],
      [1, 3],
      [0, 2],
    ]);

    expect(within(rowOf(1, 'Ana')).getByText(fr.roundWords.round.last('2'), { exact: false })).toBeOnTheScreen();
    expect(within(rowOf(2, 'Ben')).getByText(fr.roundWords.round.last('3'), { exact: false })).toBeOnTheScreen();
  });
});

describe('score sheet rows', () => {
  it('say the gap to the leader and the last round’s score under the name', async () => {
    await sheetWith({}, [
      [30, 10],
      [5, 20],
    ]);

    expect(within(rowOf(1, 'Ana')).getByText(`${fr.game.ahead(5)} · ${fr.roundWords.round.last('5')}`)).toBeOnTheScreen();
    expect(within(rowOf(2, 'Ben')).getByText(`${fr.game.behind(5)} · ${fr.roundWords.round.last('20')}`)).toBeOnTheScreen();
  });

  it('say only the last round for seats tied at the top', async () => {
    await sheetWith({}, [[10, 10]]);

    expect(within(rowOf(1, 'Ana')).getByText(fr.roundWords.round.last('10'))).toBeOnTheScreen();
    expect(within(rowOf(1, 'Ben')).getByText(fr.roundWords.round.last('10'))).toBeOnTheScreen();
  });

  it('say nothing under the name before the first round', async () => {
    await sheetWith({}, []);

    expect(screen.queryByText(/Dernier tour/)).not.toBeOnTheScreen();
  });

  it('read the note aloud with the place and the total', async () => {
    await sheetWith({}, [[30, 10]]);

    expect(screen.getByLabelText(new RegExp(`${spaced(fr.roundWords.round.last('30'))}$`))).toBeOnTheScreen();
  });

  it('badge the seat that deals the next round, and only that one', async () => {
    await sheetWith({ rotatingDealer: true }, [[10, 20]]);

    expect(screen.getAllByLabelText(fr.dealer.a11y)).toHaveLength(1);
    expect(within(rowOf(1, 'Ben')).getByLabelText(fr.dealer.a11y)).toBeOnTheScreen();
  });
});
