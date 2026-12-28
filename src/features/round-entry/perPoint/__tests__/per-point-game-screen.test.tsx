import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import PerPointGame from '@/features/round-entry/perPoint/screens/PerPointGameScreen';
import fr from '@/i18n/fr';
import { withCounting } from '@/domain/game/counting';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { GameId } from '@/domain/game/ids';
import type { TestInstance } from 'test-renderer';
import { atTextSize } from '@/test/atTextSize';
import { endConfirmation } from '@/test/endConfirmation';
import { styleOf } from '@/test/hostElements';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { redirected, resetRouter, router, setParams } from '@/test/router';
import { seatIdsOf } from '@/test/seats';
import { resetApp, testApp } from '@/test/testApp';

const NAMES = ['Alice', 'Bruno', 'Chloé'] as const;

/** A game counted to `target`, a press worth `step` points, its counter open. */
async function openSheet(
  target = 5,
  { step = 1, allowNegative = true, ...params }: { readonly step?: number; readonly allowNegative?: boolean; readonly reopened?: string } = {}
) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Partie rapide',
    rules: { ...withCounting(QUICK_RULES, 'perPoint'), allowNegative, scoreStep: step, targetScore: target },
    participants: NAMES.map((guestName, color) => ({ guestName, color: color * 2 })),
  });
  setParams({ id: game.id, ...params });
  await renderApp(<PerPointGame />);
  return game;
}

const button = (name: string) => screen.getByRole('button', { name });
const press = async (label: string, times = 1) => {
  for (let i = 0; i < times; i++) await userEvent.press(button(label));
};
const add = (name: string, times = 1) => press(fr.perPoint.addA11y(1, name), times);
const remove = (name: string, times = 1) => press(fr.perPoint.removeA11y(1, name), times);
const check = (name: string) => press(fr.perPoint.validateA11y(name));
const cancel = (name: string) => press(fr.perPoint.cancelA11y(name));
/** Points added to a seat and checked: one round. */
const score = async (name: string, times = 1) => {
  await add(name, times);
  await check(name);
};
/** The score a seat shows, its points not checked yet included. */
const waiting = (name: string, points: number) => screen.getByLabelText(`${fr.common.labelled(name, String(points))}, ${fr.perPoint.waiting}`);
const saved = (name: string, points: number) => screen.getByLabelText(fr.common.labelled(name, String(points)));

/** The points each round of the game `id` gave its seats, in the seats' order. */
const roundsOf = (id: GameId) => {
  const game = required(gameOf(id), 'the game');
  return game.rounds.map((round) => game.participants.map((p) => round.scores[p.id]));
};

const gameOf = (id: GameId) =>
  testApp()
    .store.getState()
    .games.find((g) => g.id === id);

/** The boxes between `element` and the scrolling view that holds it; none when no scrolling view does. */
function boxesInScroll(element: TestInstance): readonly TestInstance[] | undefined {
  const boxes: TestInstance[] = [];
  for (let node = element.parent; node; node = node.parent) {
    if (node.type === 'RCTScrollView') return boxes;
    boxes.push(node);
  }
  return undefined;
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('Point counter screen', () => {
  it('says the target, and draws one segment a point to win for each seat', async () => {
    await openSheet(7);

    expect(screen.getByText('Premier à 7 points')).toBeOnTheScreen();
    expect(screen.getAllByTestId('goal-segment', { includeHiddenElements: true })).toHaveLength(21);
  });

  it('saves the points checked together as one round', async () => {
    const { id } = await openSheet();
    await add('Alice', 3);
    expect(waiting('Alice', 3)).toBeOnTheScreen();
    expect(roundsOf(id)).toEqual([]);

    await check('Alice');

    expect(roundsOf(id)).toEqual([[3, 0, 0]]);
    expect(saved('Alice', 3)).toBeOnTheScreen();
    expect(button(fr.perPoint.validateA11y('Alice'))).toBeDisabled();
  });

  it('counts every press of a burst, faster than the screen draws', async () => {
    await openSheet();
    const plus = button(fr.perPoint.addA11y(1, 'Alice'));

    await act(async () => {
      for (const timestamp of [1000, 1130, 1260]) void fireEvent.press(plus, { nativeEvent: { timestamp } });
    });

    expect(waiting('Alice', 3)).toBeOnTheScreen();
  });

  describe('when another seat scores while points wait', () => {
    const scoreElsewhere = async (points = 2, target = 5) => {
      const { id } = await openSheet(target);
      await add('Alice', points);
      await add('Bruno');
      await screen.findByText(fr.perPoint.waitingFirst('Alice'));

      return id;
    };

    it('counts nothing for it and says whose points to settle first', async () => {
      const id = await scoreElsewhere();

      await userEvent.press(await screen.findByRole('button', { name: fr.common.back }));

      expect(roundsOf(id)).toEqual([]);
      expect(waiting('Alice', 2)).toBeOnTheScreen();
      expect(saved('Bruno', 0)).toBeOnTheScreen();
      expect(button(fr.perPoint.validateA11y('Bruno'))).toBeDisabled();
      expect(button(fr.perPoint.cancelA11y('Bruno'))).toBeDisabled();
    });

    it('checks the points waiting from the message, and lets the other seat score', async () => {
      const id = await scoreElsewhere();

      await userEvent.press(await screen.findByRole('button', { name: fr.perPoint.validate }));
      await waitFor(() => expect(roundsOf(id)).toEqual([[2, 0, 0]]));
      await add('Bruno');

      expect(waiting('Bruno', 1)).toBeOnTheScreen();
    });

    it('asks to end the game when the points checked from the message win', async () => {
      const id = await scoreElsewhere(3, 3);

      await userEvent.press(await screen.findByRole('button', { name: fr.perPoint.validate }));

      expect(await screen.findByText('Alice gagne avec 3.')).toBeOnTheScreen();
      expect(gameOf(id)?.status).toBe('running');
    });

    it('lets the other seat score once the points are cancelled', async () => {
      await openSheet();
      await add('Alice', 2);
      await cancel('Alice');

      await add('Bruno');

      expect(waiting('Bruno', 1)).toBeOnTheScreen();
    });
  });

  it('drops the points waiting on a seat at one press of its cross, and no other point', async () => {
    const { id } = await openSheet();
    await score('Alice', 2);
    await add('Alice', 2);

    await cancel('Alice');

    expect(saved('Alice', 2)).toBeOnTheScreen();
    expect(roundsOf(id)).toEqual([[2, 0, 0]]);
    expect(button(fr.perPoint.cancelA11y('Alice'))).toBeDisabled();
  });

  it('counts by what a press is worth, one segment a press', async () => {
    const { id } = await openSheet(100, { step: 10 });
    expect(screen.getAllByTestId('goal-segment', { includeHiddenElements: true })).toHaveLength(30);

    await press(fr.perPoint.addA11y(10, 'Alice'), 3);
    await check('Alice');

    expect(roundsOf(id)).toEqual([[30, 0, 0]]);
  });

  it('takes points off in a round of their own, never below 0', async () => {
    const { id } = await openSheet();
    expect(button(fr.perPoint.removeA11y(1, 'Alice'))).toBeDisabled();
    await score('Alice', 2);

    await remove('Alice', 2);
    expect(button(fr.perPoint.removeA11y(1, 'Alice'))).toBeDisabled();
    await check('Alice');

    expect(roundsOf(id)).toEqual([
      [2, 0, 0],
      [-2, 0, 0],
    ]);
    expect(saved('Alice', 0)).toBeOnTheScreen();
  });

  it('takes no more points off than the seat holds, in a burst faster than the screen draws', async () => {
    await openSheet();
    await score('Alice', 1);
    const minus = button(fr.perPoint.removeA11y(1, 'Alice'));

    await act(async () => {
      for (const timestamp of [1000, 1130]) void fireEvent.press(minus, { nativeEvent: { timestamp } });
    });

    expect(waiting('Alice', 0)).toBeOnTheScreen();
  });

  it('takes points off in a game started when a point race allowed no negative score', async () => {
    const { id } = await openSheet(5, { allowNegative: false });
    await score('Alice', 2);

    await remove('Alice', 2);
    await check('Alice');

    expect(roundsOf(id)).toEqual([
      [2, 0, 0],
      [-2, 0, 0],
    ]);
  });

  it('fills the segments of a seat from the left, those waiting for the check left hollow', async () => {
    await openSheet(5);
    await score('Alice', 2);
    await add('Alice');

    const looks = screen.getAllByTestId('goal-segment', { includeHiddenElements: true }).slice(0, 4).map(styleOf);
    const [first, second, hollow, empty] = looks.map((look) => look.backgroundColor);

    expect(second).toBe(first);
    expect(new Set([first, hollow, empty]).size).toBe(3);
  });

  it('asks before the check that reaches the target, and keeps its points waiting if the player goes back', async () => {
    const { id } = await openSheet(3);
    await score('Bruno', 2);
    await add('Bruno');

    await check('Bruno');
    const confirmation = await endConfirmation();
    expect(await confirmation.findByText('Bruno gagne avec 3.')).toBeOnTheScreen();
    await userEvent.press(confirmation.getByRole('button', { name: fr.perPoint.backToCounter }));

    expect(roundsOf(id)).toEqual([[0, 2, 0]]);
    expect(waiting('Bruno', 3)).toBeOnTheScreen();
    expect(gameOf(id)?.status).toBe('running');
  });

  it('ends the game with the check that reaches the target once confirmed, and opens the end screen without going back', async () => {
    const game = await openSheet(3);
    await score('Bruno', 2);
    await score('Bruno');

    await userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' }));

    await waitFor(() => expect(redirected).toHaveBeenCalledWith({ pathname: '/game/[id]/end', params: { id: game.id } }));
    expect(gameOf(game.id)).toMatchObject({ status: 'finished', endReason: 'target' });
    expect(roundsOf(game.id)).toEqual([
      [0, 2, 0],
      [0, 1, 0],
    ]);
    expect(router.back).not.toHaveBeenCalled();
  });

  it('closes ahead of the target for the seat in front, or for the seats level at the top together', async () => {
    const game = await openSheet(10);
    expect(screen.getByRole('button', { name: 'Terminer maintenant' })).toBeDisabled();
    await score('Alice', 2);
    await score('Bruno', 2);

    await userEvent.press(screen.getByRole('button', { name: 'Terminer maintenant' }));
    await userEvent.press(await screen.findByRole('button', { name: fr.game.finish }));

    await waitFor(() => expect(gameOf(game.id)?.status).toBe('finished'));
    expect(gameOf(game.id)?.rounds).toHaveLength(2);
  });

  describe('when the game is ended with points waiting', () => {
    const finishWithPointsWaiting = async () => {
      const { id } = await openSheet(10);
      await score('Alice', 2);
      await add('Bruno', 4);
      await userEvent.press(screen.getByRole('button', { name: fr.match.finishNow }));
      await screen.findByText(fr.perPoint.waitingIgnored);

      return id;
    };

    it('says they will not count, and leaves them waiting if the player goes back', async () => {
      const id = await finishWithPointsWaiting();

      await userEvent.press(await screen.findByRole('button', { name: fr.common.back }));

      expect(gameOf(id)?.status).toBe('running');
      expect(waiting('Bruno', 4)).toBeOnTheScreen();
    });

    it('says so of a point pressed just before, though the screen is not drawn again in between', async () => {
      await openSheet();
      await score('Alice', 2);
      const [plus, end] = [button(fr.perPoint.addA11y(1, 'Alice')), button(fr.match.finishNow)];

      await act(async () => {
        void fireEvent.press(plus);
        void fireEvent.press(end);
      });

      expect(await screen.findByText(fr.perPoint.waitingIgnored)).toBeOnTheScreen();
    });

    it('leaves them out of the ranking once confirmed, and forgets them', async () => {
      const id = await finishWithPointsWaiting();

      await userEvent.press(await screen.findByRole('button', { name: fr.game.finish }));

      await waitFor(() => expect(gameOf(id)?.status).toBe('finished'));
      expect(roundsOf(id)).toEqual([[2, 0, 0]]);
      await waitFor(() => expect(testApp().storage.values.has(`points:${id}`)).toBe(false));
    });
  });

  it('keeps the points when the counter is left and opened again, checked or not', async () => {
    await openSheet();
    await score('Chloé', 2);
    await add('Alice', 3);
    await userEvent.press(screen.getByRole('button', { name: fr.game.backHome }));
    await screen.unmount();

    await renderApp(<PerPointGame />);

    expect(router.replace).toHaveBeenCalledWith('/');
    expect(saved('Chloé', 2)).toBeOnTheScreen();
    expect(waiting('Alice', 3)).toBeOnTheScreen();
  });

  it('is the game’s own screen: a way home and a menu, no cancel to go back to a board, and no typed score', async () => {
    await openSheet();

    expect(screen.queryByRole('button', { name: 'Annuler' })).not.toBeOnTheScreen();
    expect(screen.queryByText(fr.tarot.freeEntry)).not.toBeOnTheScreen();
  });

  it.each([
    ['the seat order', fr.game.order, '/game/[id]/order'],
    ['its rules', fr.gameRules.title, '/game/[id]/rules'],
  ])('opens %s from its menu', async (_sheet, entry, pathname) => {
    const game = await openSheet();
    await userEvent.press(screen.getByRole('button', { name: fr.game.options }));

    await userEvent.press(screen.getByRole('menuitem', { name: entry }));

    expect(router.push).toHaveBeenCalledWith({ pathname, params: { id: game.id } });
  });

  it('deletes the game from its menu once confirmed, and goes home', async () => {
    const game = await openSheet();
    await userEvent.press(screen.getByRole('button', { name: fr.game.options }));
    await userEvent.press(screen.getByRole('menuitem', { name: fr.game.deleteGame }));

    await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/'));
    expect(gameOf(game.id)).toBeUndefined();
  });

  it('keeps the game when its deletion is cancelled', async () => {
    const game = await openSheet();
    await userEvent.press(screen.getByRole('button', { name: fr.game.options }));
    await userEvent.press(screen.getByRole('menuitem', { name: fr.game.deleteGame }));

    await userEvent.press(await screen.findByRole('button', { name: fr.common.cancel }));

    expect(gameOf(game.id)).toBeDefined();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it.each([1, 2])('keeps the buttons to the height of a touch target, with no padding beyond it, at ×%s', async (fontScale) => {
    atTextSize(fontScale);
    await openSheet();

    const buttons = [fr.perPoint.cancelA11y, fr.perPoint.validateA11y].map((label) => styleOf(button(label('Alice'))));
    const scoring = [fr.perPoint.addA11y, fr.perPoint.removeA11y].map((label) => styleOf(button(label(1, 'Alice'))));

    expect([...buttons, ...scoring].map(({ minHeight }) => minHeight)).toEqual([48, 48, 48, 48]);
  });
});

describe('Point counter notices', () => {
  it('says why a game sent back by the end screen plays on, until the next point', async () => {
    await openSheet(5, { reopened: 'target' });

    expect(screen.getByText(fr.end.reopenedTitle)).toBeOnTheScreen();

    await add('Alice');

    expect(screen.queryByText(fr.end.reopenedTitle)).not.toBeOnTheScreen();
  });

  it('scrolls both its notices with the lanes, adding no side margin to theirs', async () => {
    const { id } = await openSheet(5, { reopened: 'target' });
    const [alice, bruno, chloe] = seatIdsOf(required(gameOf(id), 'the game'), 3);
    await act(async () => {
      await testApp().services.games.submitRound(id, { [alice]: 1, [bruno]: 0, [chloe]: 0 });
      await testApp().services.games.deleteRound(id, 1);
    });

    for (const notice of [screen.getByText(fr.end.reopenedTitle), screen.getByText(fr.roundWords.round.removed(1))]) {
      const margins = boxesInScroll(notice)?.flatMap((box) => styleOf(box).paddingHorizontal ?? []);
      expect(margins).toEqual([]);
    }
  });

  it('takes its notices down when the menu opens', async () => {
    await openSheet(5, { reopened: 'target' });

    await userEvent.press(screen.getByRole('button', { name: fr.game.options }));

    expect(screen.queryByText(fr.end.reopenedTitle)).not.toBeOnTheScreen();
  });

  it('offers to put back a point deleted from the end screen', async () => {
    const game = await openSheet();
    const { id } = game;
    const [alice, bruno, chloe] = seatIdsOf(game, 3);
    await act(async () => {
      await testApp().services.games.submitRound(id, { [alice]: 1, [bruno]: 0, [chloe]: 0 });
      await testApp().services.games.deleteRound(id, 1);
    });

    await userEvent.press(screen.getByRole('button', { name: fr.rounds.restore }));

    expect(gameOf(id)?.rounds.map((r) => r.scores[alice])).toEqual([1]);
  });
});
