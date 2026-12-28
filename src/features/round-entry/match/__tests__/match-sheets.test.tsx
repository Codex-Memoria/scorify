import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import type { TestInstance } from 'test-renderer';
import { screen, userEvent, waitFor, within } from '@testing-library/react-native';
import BabyfootSheet from '@/features/round-entry/match/screens/BabyfootSheetScreen';
import PingPongSheet from '@/features/round-entry/match/screens/PingPongSheetScreen';
import type { BabyfootVariants } from '@/domain/game/types';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { modalOf } from '@/test/a11y';
import { atTextSize } from '@/test/atTextSize';
import { styleOf } from '@/test/hostElements';
import { required } from '@/test/required';
import { endConfirmation } from '@/test/endConfirmation';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { pressOnFakeClock } from '@/test/pressClock';

async function startGame(calculator: 'babyfoot' | 'pingPong', names: readonly [string, string], targetScore?: number, babyfoot?: BabyfootVariants) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: calculator,
    rules: { ...QUICK_RULES, calculator, ...(targetScore === undefined ? {} : { targetScore }), ...(babyfoot && { babyfoot }) },
    participants: names.map((guestName, color) => ({ guestName, color: color * 2 })),
  });
  setParams({ id: game.id });
  return game;
}

const press = async (label: string, times = 1) => {
  for (let i = 0; i < times; i++) await userEvent.press(screen.getByRole('button', { name: label }));
};

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('Match sheets', () => {
  it.each([
    {
      match: 'baby-foot',
      calculator: 'babyfoot',
      Sheet: BabyfootSheet,
      names: ['Bleus', 'Oranges'],
      length: '5',
      scorer: 'But · Bleus',
      presses: [5],
      winner: 'Bleus',
    },
    {
      match: 'ping-pong',
      calculator: 'pingPong',
      Sheet: PingPongSheet,
      names: ['Alice', 'Bruno'],
      length: '3 manches',
      scorer: 'Point · Alice',
      presses: [11, 11],
      winner: 'Alice',
    },
  ] as const)(
    'asks before a $match match that ends the game, naming the winner, and ends it once confirmed',
    async ({ calculator, Sheet, names, length, scorer, presses, winner }) => {
      await startGame(calculator, names, 1);
      await renderApp(<Sheet />);
      await userEvent.press(screen.getByRole('radio', { name: length }));
      for (const times of presses) await press(scorer, times);
      await userEvent.press(screen.getByRole('button', { name: 'Valider le match' }));

      expect((await endConfirmation()).getByText(`${winner} gagne avec 1.`)).toBeOnTheScreen();
      await roundAddedBy(async () => userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' })));
      expect(testApp().store.getState().games[0]?.status).toBe('finished');
    }
  );
});

const stopConfirmation = async (): Promise<ReturnType<typeof within>> => within(modalOf(await screen.findByText(fr.match.stopTitle)));

describe('Closing a match before its end', () => {
  it('keeps the footer button disabled until something is played', async () => {
    await startGame('babyfoot', ['Bleus', 'Oranges']);
    await renderApp(<BabyfootSheet />);
    expect(screen.getByRole('button', { name: fr.match.finishNow })).toBeDisabled();

    await press('But · Oranges');

    expect(screen.getByRole('button', { name: fr.match.finishNow })).toBeEnabled();
  });

  it('asks, naming the side ahead, then saves a baby-foot match at its score as that side’s win', async () => {
    const game = await startGame('babyfoot', ['Bleus', 'Oranges']);
    await renderApp(<BabyfootSheet />);
    await press('But · Bleus', 3);
    await press('But · Oranges');

    await userEvent.press(screen.getByRole('button', { name: fr.match.finishNow }));

    expect((await stopConfirmation()).getByText(fr.match.stopWinner('Bleus'))).toBeOnTheScreen();
    const round = await roundAddedBy(async () => userEvent.press((await stopConfirmation()).getByRole('button', { name: fr.match.stopConfirm })));
    const [blue, orange] = seatIdsOf(game, 2);
    expect(round).toEqual({ index: 1, scores: { [blue]: 1, [orange]: 0 }, match: [{ [blue]: 3, [orange]: 1 }] });
    await waitFor(() => expect(testApp().storage.get(`match:${game.id}`)).toBeNull());
  });

  it('saves a match with the sides level as a draw, nobody winning it', async () => {
    const game = await startGame('babyfoot', ['Bleus', 'Oranges']);
    await renderApp(<BabyfootSheet />);
    await press('But · Bleus', 2);
    await press('But · Oranges', 2);

    await userEvent.press(screen.getByRole('button', { name: fr.match.finishNow }));

    expect((await stopConfirmation()).getByText(fr.match.stopDraw)).toBeOnTheScreen();
    const round = await roundAddedBy(async () => userEvent.press((await stopConfirmation()).getByRole('button', { name: fr.match.stopConfirm })));
    const [blue, orange] = seatIdsOf(game, 2);
    expect(round.scores).toEqual({ [blue]: 0, [orange]: 0 });
  });

  it('saves nothing and keeps the match when the confirmation is declined', async () => {
    const game = await startGame('babyfoot', ['Bleus', 'Oranges']);
    await renderApp(<BabyfootSheet />);
    await press('But · Bleus');

    await userEvent.press(screen.getByRole('button', { name: fr.match.finishNow }));
    await userEvent.press((await stopConfirmation()).getByRole('button', { name: fr.match.stopCancel }));

    expect(
      testApp()
        .store.getState()
        .games.find((g) => g.id === game.id)?.rounds
    ).toHaveLength(0);
    expect(screen.getByRole('button', { name: fr.match.finishNow })).toBeEnabled();
  });

  it('saves a ping-pong match with the set in progress, the side with more sets winning it', async () => {
    const game = await startGame('pingPong', ['Alice', 'Bruno']);
    await renderApp(<PingPongSheet />);
    await userEvent.press(screen.getByRole('radio', { name: '3 manches' }));
    await press('Point · Alice', 11);
    await press('Point · Bruno', 3);

    await userEvent.press(screen.getByRole('button', { name: fr.match.finishNow }));

    expect((await stopConfirmation()).getByText(fr.match.stopWinner('Alice'))).toBeOnTheScreen();
    const round = await roundAddedBy(async () => userEvent.press((await stopConfirmation()).getByRole('button', { name: fr.match.stopConfirm })));
    const [alice, bruno] = seatIdsOf(game, 2);
    expect(round.scores).toEqual({ [alice]: 1, [bruno]: 0 });
    expect(round.match).toEqual([
      { [alice]: 11, [bruno]: 0 },
      { [alice]: 0, [bruno]: 3 },
    ]);
  });

  it('gives a ping-pong match with level sets to the side ahead in the set in progress', async () => {
    const game = await startGame('pingPong', ['Alice', 'Bruno']);
    await renderApp(<PingPongSheet />);
    await userEvent.press(screen.getByRole('radio', { name: '3 manches' }));
    await press('Point · Alice', 11);
    await press('Point · Bruno', 11);
    await press('Point · Bruno', 2);

    await userEvent.press(screen.getByRole('button', { name: fr.match.finishNow }));

    expect((await stopConfirmation()).getByText(fr.match.stopWinner('Bruno'))).toBeOnTheScreen();
    const round = await roundAddedBy(async () => userEvent.press((await stopConfirmation()).getByRole('button', { name: fr.match.stopConfirm })));
    expect(round.scores).toEqual({ [seatIdsOf(game, 2)[0]]: 0, [seatIdsOf(game, 2)[1]]: 1 });
  });
});

describe('Baby-foot sheet', () => {
  it('counts goals to the target and saves the match as a win with its score', async () => {
    const game = await startGame('babyfoot', ['Bleus', 'Oranges']);
    await renderApp(<BabyfootSheet />);
    await userEvent.press(screen.getByRole('radio', { name: '5' }));
    expect(screen.getByText('Premier à 5')).toBeOnTheScreen();
    await press('But · Oranges', 2);
    await press('But · Bleus', 5);
    expect(screen.getByText('Bleus gagne 5 à 2')).toBeOnTheScreen();
    expect(screen.getByLabelText('But · Bleus')).toBeDisabled();

    const round = await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider le match' })));
    const [blue, orange] = seatIdsOf(game, 2);
    expect(round).toEqual({ index: 1, scores: { [blue]: 1, [orange]: 0 }, match: [{ [blue]: 5, [orange]: 2 }] });
    await waitFor(() => expect(testApp().storage.get(`match:${game.id}`)).toBeNull());
  });

  it('takes a goal back, and keeps the match when the sheet is closed', async () => {
    const game = await startGame('babyfoot', ['Bleus', 'Oranges']);
    await renderApp(<BabyfootSheet />);
    await press('But · Bleus', 3);
    await press('Annuler : but Bleus');
    expect(screen.getByText('2 actions, dans l’ordre du match.')).toBeOnTheScreen();
    await screen.unmount();

    await renderApp(<BabyfootSheet />);
    expect(screen.getByText('2 actions, dans l’ordre du match.')).toBeOnTheScreen();
    expect(testApp().storage.get(`match:${game.id}`)).not.toBeNull();
  });

  it('shows the points in suspense after a demi, until the next goal takes them', async () => {
    await startGame('babyfoot', ['Bleus', 'Oranges'], undefined, { demi: 'pending' });
    await renderApp(<BabyfootSheet />);

    await press('Demi · Bleus');
    expect(screen.getByText(fr.match.pending(1))).toBeOnTheScreen();
    await press('But · Oranges');

    expect(screen.queryByText(fr.match.pending(1))).not.toBeOnTheScreen();
  });

  it('keeps the demi marker whole at the largest text size while the line beside it wraps', async () => {
    atTextSize(2);
    await startGame('babyfoot', ['Bleus', 'Oranges'], undefined, { demi: 'pending' });
    await renderApp(<BabyfootSheet />);

    await press('Demi · Bleus');

    const bead = required(screen.getByText('½', { includeHiddenElements: true }).parent, 'the demi marker');
    const line = required(screen.getByText(fr.match.pending(1)).parent, 'the box of the line');
    expect([styleOf(bead).flexShrink, styleOf(line).flexShrink]).toEqual([0, 1]);
  });

  it('keeps the take-back button disabled until an event is in, then names it', async () => {
    await startGame('babyfoot', ['Bleus', 'Oranges']);
    await renderApp(<BabyfootSheet />);
    expect(screen.getByRole('button', { name: 'Rien à annuler' })).toBeDisabled();

    await press('But · Oranges');

    expect(screen.getByRole('button', { name: 'Annuler : but Oranges' })).toBeEnabled();
  });

  it.each([
    [1, 'row'],
    [1.3, 'row'],
    [2, 'column'],
  ] as const)('puts a side’s demi and gamelle on one line, or one above the other at the largest text size, at ×%s', async (fontScale, direction) => {
    atTextSize(fontScale);
    await startGame('babyfoot', ['Bleus', 'Oranges'], undefined, { demi: 'pending', gamelle: true });
    await renderApp(<BabyfootSheet />);

    let line: TestInstance | null = screen.getByRole('button', { name: 'Demi · Bleus' });
    while (line && !within(line).queryByRole('button', { name: 'Gamelle subie · Bleus' })) line = line.parent;

    expect(styleOf(required(line, 'the box of both buttons'))).toMatchObject({ flexDirection: direction });
  });

  it('fills a side’s segments from the left as it scores', async () => {
    await startGame('babyfoot', ['Bleus', 'Oranges']);
    await renderApp(<BabyfootSheet />);
    await userEvent.press(screen.getByRole('radio', { name: '5' }));
    await press('But · Bleus', 2);

    const segments = screen.getAllByTestId('goal-segment', { includeHiddenElements: true });
    const [bleus, oranges] = [segments.slice(0, 5), segments.slice(5)];

    expect(bleus.map((segment) => styleOf(segment).backgroundColor === styleOf(required(oranges[0], 'a segment')).backgroundColor)).toEqual([
      false,
      false,
      true,
      true,
      true,
    ]);
  });

  it('starts a second lap over the first segments when a demi’s points carry a side past the target', async () => {
    await startGame('babyfoot', ['Bleus', 'Oranges'], undefined, { demi: 'pending' });
    await renderApp(<BabyfootSheet />);
    await userEvent.press(screen.getByRole('radio', { name: '5' }));
    await press('But · Bleus', 4);
    await press('Demi · Oranges');
    expect(screen.queryAllByTestId('goal-segment-dot', { includeHiddenElements: true })).toHaveLength(0);

    await press('But · Bleus');

    expect(screen.getAllByTestId('goal-segment-dot', { includeHiddenElements: true })).toHaveLength(1);
  });

  it.each(['5', '10', '11'])('draws as many segments per side as goals win a match in %s', async (length) => {
    await startGame('babyfoot', ['Bleus', 'Oranges']);
    await renderApp(<BabyfootSheet />);
    await userEvent.press(screen.getByRole('radio', { name: length }));

    expect(screen.getAllByTestId('goal-segment', { includeHiddenElements: true })).toHaveLength(2 * Number(length));
  });

  it('shows what the next goal is worth, one more for each demi in play', async () => {
    await startGame('babyfoot', ['Bleus', 'Oranges'], undefined, { demi: 'pending' });
    await renderApp(<BabyfootSheet />);
    expect(screen.getAllByText('+1')).toHaveLength(2);

    await press('Demi · Bleus');

    expect(screen.getAllByText('+2')).toHaveLength(2);
  });

  it('starts a new match over a damaged draft, and logs the damaged draft as an error', async () => {
    const game = await startGame('babyfoot', ['Bleus', 'Oranges']);
    testApp().storage.set(`match:${game.id}`, '{"points": [');
    await renderApp(<BabyfootSheet />);
    expect(screen.getByText('Aucun but pour l’instant.')).toBeOnTheScreen();
    expect(testApp().errorLog.count()).toBe(1);
  });
});

describe('Match sheets of teams', () => {
  async function startTeams(calculator: 'babyfoot' | 'pingPong') {
    const game = await testApp().services.games.start({
      templateId: null,
      name: calculator,
      rules: { ...QUICK_RULES, calculator, teamPlay: true },
      participants: ['Les Bleus', 'Les Rouges'].map((teamName, color) => ({
        teamName,
        color: color * 2,
        members: [{ guestName: `${teamName} 1` }, { guestName: `${teamName} 2` }],
      })),
    });
    setParams({ id: game.id });
  }

  it.each([
    {
      match: 'baby-foot',
      calculator: 'babyfoot',
      Sheet: BabyfootSheet,
      length: '5',
      scorer: 'But · Les Bleus',
      presses: 5,
      verdict: 'Victoire : Les Bleus, 5 à 0',
    },
    {
      match: 'ping-pong',
      calculator: 'pingPong',
      Sheet: PingPongSheet,
      length: '3 manches',
      scorer: 'Point · Les Bleus',
      presses: 22,
      verdict: 'Victoire au match : Les Bleus, 2 manches à 0',
    },
  ] as const)(
    'names the $match winner with no verb that would agree with the team name',
    async ({ calculator, Sheet, length, scorer, presses, verdict }) => {
      await startTeams(calculator);
      await renderApp(<Sheet />);
      await userEvent.press(screen.getByRole('radio', { name: length }));

      await press(scorer, presses);

      expect(screen.getByText(verdict)).toBeOnTheScreen();
    }
  );
});

describe('Ping-pong sheet', () => {
  it('follows the service, the sets and the match, and saves each set’s score', async () => {
    const game = await startGame('pingPong', ['Alice', 'Bruno']);
    await renderApp(<PingPongSheet />);
    await userEvent.press(screen.getByRole('radio', { name: '3 manches' }));
    expect(screen.getByText('Manche 1 · Alice au service')).toBeOnTheScreen();
    await press('Point · Alice', 2);
    expect(screen.getByText('Manche 1 · Bruno au service')).toBeOnTheScreen();
    await press('Point · Alice', 8);
    expect(screen.getByText('Balle de manche · Alice')).toBeOnTheScreen();
    await press('Point · Bruno', 10);
    expect(screen.getByText('Égalité 10–10 : il faut 2 points d’écart')).toBeOnTheScreen();
    await press('Point · Alice', 2);
    expect(screen.getByText('M1 · 12–10')).toBeOnTheScreen();
    expect(screen.getByText('Manche 2 · Bruno au service')).toBeOnTheScreen();
    await press('Point · Alice', 11);
    expect(screen.getByText('Alice gagne le match 2 manches à 0')).toBeOnTheScreen();

    const round = await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider le match' })));
    const [alice, bruno] = seatIdsOf(game, 2);
    expect(round.match).toEqual([
      { [alice]: 12, [bruno]: 10 },
      { [alice]: 11, [bruno]: 0 },
    ]);
  });

  it('names the second side as the winner of the match, and saves the match as its win', async () => {
    const game = await startGame('pingPong', ['Alice', 'Bruno']);
    await renderApp(<PingPongSheet />);
    await userEvent.press(screen.getByRole('radio', { name: '3 manches' }));

    await press('Point · Bruno', 22);

    expect(screen.getByText('Bruno gagne le match 2 manches à 0')).toBeOnTheScreen();
    const round = await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider le match' })));
    const [alice, bruno] = seatIdsOf(game, 2);
    expect(round.scores).toEqual({ [alice]: 0, [bruno]: 1 });
  });

  it('checks the server chosen and no other', async () => {
    await startGame('pingPong', ['Alice', 'Bruno']);
    await renderApp(<PingPongSheet />);

    await userEvent.press(screen.getByRole('radio', { name: 'Bruno' }));

    expect(screen.getByRole('radio', { name: 'Bruno' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Alice' })).not.toBeChecked();
  });

  it('gives each side’s sets and points as the name of its dots', async () => {
    await startGame('pingPong', ['Alice', 'Bruno']);
    await renderApp(<PingPongSheet />);

    await press('Point · Alice');

    expect(screen.getByLabelText('Alice, 0 manche, 1 point')).toBeOnTheScreen();
    expect(screen.getByLabelText('Bruno, 0 manche, 0 point')).toBeOnTheScreen();
  });

  it('draws the points of the set as 11 segments a side, filled from the left', async () => {
    await startGame('pingPong', ['Alice', 'Bruno']);
    await renderApp(<PingPongSheet />);
    expect(screen.getAllByTestId('goal-segment', { includeHiddenElements: true })).toHaveLength(22);

    await press('Point · Alice', 3);

    const [alice, bruno] = [
      screen.getAllByTestId('goal-segment', { includeHiddenElements: true }).slice(0, 11),
      screen.getAllByTestId('goal-segment', { includeHiddenElements: true })[11],
    ];
    const empty = styleOf(required(bruno, 'a segment')).backgroundColor;
    expect(alice.map((segment) => styleOf(segment).backgroundColor === empty)).toEqual(Array.from({ length: 11 }, (_, i) => i >= 3));
  });

  it('starts over from the first segment past 11 points, with a dot on it', async () => {
    await startGame('pingPong', ['Alice', 'Bruno']);
    await renderApp(<PingPongSheet />);
    await press('Point · Bruno', 10);
    await press('Point · Alice', 10);
    await press('Point · Alice');
    await press('Point · Bruno');
    expect(screen.queryAllByTestId('goal-segment-dot', { includeHiddenElements: true })).toHaveLength(0);

    await press('Point · Alice');

    expect(screen.getAllByTestId('goal-segment-dot', { includeHiddenElements: true })).toHaveLength(1);
  });

  it('marks the side that serves in its band, and no other', async () => {
    await startGame('pingPong', ['Alice', 'Bruno']);
    await renderApp(<PingPongSheet />);
    await userEvent.press(screen.getByRole('radio', { name: 'Bruno' }));

    expect(screen.getAllByText('Au service')).toHaveLength(1);
  });

  it('lets the first server be chosen and a point be taken back', async () => {
    await startGame('pingPong', ['Alice', 'Bruno']);
    await renderApp(<PingPongSheet />);
    await userEvent.press(screen.getByRole('radio', { name: 'Bruno' }));
    expect(screen.getByText('Manche 1 · Bruno au service')).toBeOnTheScreen();
    await press('Point · Alice');
    expect(screen.queryByText('Qui sert en premier ?')).toBeNull();
    await userEvent.press(screen.getByRole('button', { name: 'Annuler : point Alice' }));
    expect(screen.getByText('Qui sert en premier ?')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Rien à annuler' })).toBeDisabled();
  });

  it('locks the match length once the first point is played', async () => {
    await startGame('pingPong', ['Alice', 'Bruno']);
    await renderApp(<PingPongSheet />);
    await press('Point · Alice');
    expect(screen.queryByText('3 manches')).toBeNull();
    expect(screen.getByText('5 manches')).toBeOnTheScreen();
  });
});
