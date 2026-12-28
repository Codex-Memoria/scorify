import React from 'react';
import type { TestInstance } from 'test-renderer';
import { describe, expect, it } from '@jest/globals';
import { fireEvent, screen, userEvent } from '@testing-library/react-native';
import { DEFAULT_WIN_TARGET, withCounting } from '@/domain/game/counting';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import { QuickRules } from '@/components/QuickRules';
import { rulesEditOf } from '@/utils/rulesEdit';
import fr from '@/i18n/fr';
import { styleOf } from '@/test/hostElements';
import { renderApp } from '@/test/render';

/** Renders the quick rules for `rules`, keeping the rules each change gives from them. */
async function renderQuickRules(rules: Rules): Promise<Rules[]> {
  const changes: Rules[] = [];
  await renderApp(<QuickRules edit={rulesEditOf(rules, QUICK_RULES, false, (change) => changes.push(change(rules)))} />);

  return changes;
}

/** The elements that hold `element`, nearest first. */
function ancestorsOf(element: TestInstance): TestInstance[] {
  return element.parent ? [element.parent, ...ancestorsOf(element.parent)] : [];
}

describe('quick rules', () => {
  it.each([
    ['points', fr.rules.countingPointsHint],
    ['wins', fr.rules.countingWinsHint],
    ['finishOrder', fr.rules.countingFinishOrderHint],
    ['perPoint', fr.rules.countingPerPointHint],
  ] as const)('says how a game counted by %s goes', async (counting, note) => {
    await renderQuickRules(withCounting(QUICK_RULES, counting));

    expect(screen.getByText(note)).toBeOnTheScreen();
  });

  it('counts the game in wins when that counting is chosen', async () => {
    const changes = await renderQuickRules(QUICK_RULES);

    await userEvent.press(screen.getByRole('radio', { name: fr.rules.countingWins }));

    expect(changes[0]?.calculator).toBe('wins');
  });

  it('counts the game in finish order when that counting is chosen', async () => {
    const changes = await renderQuickRules(QUICK_RULES);

    await userEvent.press(screen.getByRole('radio', { name: fr.rules.countingFinishOrder }));

    expect(changes[0]).toMatchObject({ calculator: 'finishOrder', winCondition: 'highest', allowNegative: false });
  });

  it('counts the game point by point when that counting is chosen, from a target of 10 for two to six players', async () => {
    const changes = await renderQuickRules(QUICK_RULES);

    await userEvent.press(screen.getByRole('radio', { name: fr.rules.countingPerPoint }));

    expect(changes[0]).toMatchObject({ calculator: 'perPoint', targetScore: 10, scoreStep: 1, minPlayers: 2, maxPlayers: 6 });
  });

  it('steps the target of a game counted point by point one point at a time, between 5 and 26, with its note and no round limit', async () => {
    const race = withCounting(QUICK_RULES, 'perPoint');
    const changes = await renderQuickRules(race);

    await userEvent.press(screen.getByRole('button', { name: fr.newGame.targetUp }));
    await userEvent.press(screen.getByRole('button', { name: fr.newGame.targetDown }));

    expect(changes.map((next) => next.targetScore)).toEqual([11, 9]);
    expect(screen.getByText(fr.rules.countingPerPointHint)).toBeOnTheScreen();
    expect(screen.getByText(fr.rules.perPointTargetHint(5, 26))).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.roundWords.round.oneMore })).not.toBeOnTheScreen();
  });

  it('lets a point race choose what a press is worth, its target following', async () => {
    const changes = await renderQuickRules(withCounting(QUICK_RULES, 'perPoint'));

    await userEvent.press(screen.getByRole('radio', { name: fr.rules.pressPoints(10) }));

    expect(changes[0]).toMatchObject({ scoreStep: 10, targetScore: 100 });
  });

  it.each([
    [5, 'targetDown'],
    [26, 'targetUp'],
  ] as const)('stops the target of a game counted point by point at %s', async (target, step) => {
    await renderQuickRules({ ...withCounting(QUICK_RULES, 'perPoint'), targetScore: target });

    expect(screen.getByRole('button', { name: fr.newGame[step] })).toBeDisabled();
  });

  it('sets nothing but its note for a game counted in finish order, which has no target, round limit or winner to choose', async () => {
    await renderQuickRules({ ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false });

    expect(screen.getByText(fr.rules.countingFinishOrderHint)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.newGame.targetUp })).not.toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.roundWords.round.oneMore })).not.toBeOnTheScreen();
    expect(screen.queryByRole('radiogroup', { name: fr.newGame.whoWins })).not.toBeOnTheScreen();
  });

  it('reads the dashes of a game with no round limit and no target as their absence', async () => {
    await renderQuickRules(QUICK_RULES);

    expect(screen.getByLabelText(fr.newGame.noLimit)).toBeOnTheScreen();
    expect(screen.getByLabelText(fr.newGame.noTarget)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.newGame.targetDown })).toBeDisabled();
  });

  it('switches a target on from its plus button', async () => {
    const changes = await renderQuickRules(QUICK_RULES);

    await userEvent.press(screen.getByRole('button', { name: fr.newGame.targetUp }));

    expect(changes[0]?.targetScore).toBe(1000);
  });

  it('sets the target to the number typed, which no step reaches', async () => {
    const changes = await renderQuickRules({ ...QUICK_RULES, targetScore: 1000 });

    await fireEvent.changeText(screen.getByLabelText(fr.newGame.targetA11y), '77');

    expect(changes.map((next) => next.targetScore)).toEqual([77]);
  });

  it('keeps the target as it is for a typed number that is not above zero', async () => {
    const changes = await renderQuickRules({ ...QUICK_RULES, targetScore: 1000 });

    await fireEvent.changeText(screen.getByLabelText(fr.newGame.targetA11y), '0');

    expect(changes).toEqual([]);
  });

  it('shows the target typed, then the one the game holds once the box is left', async () => {
    await renderQuickRules({ ...QUICK_RULES, targetScore: 1000 });
    const field = screen.getByLabelText(fr.newGame.targetA11y);

    await fireEvent.changeText(field, 'abc');
    expect(screen.getByLabelText(fr.newGame.targetA11y)).toHaveDisplayValue('abc');
    await fireEvent(field, 'endEditing');

    expect(screen.getByLabelText(fr.newGame.targetA11y)).toHaveDisplayValue(fr.format.score(1000));
  });

  it('leaves the round limit to its stepper', async () => {
    await renderQuickRules({ ...QUICK_RULES, maxRounds: 5 });

    expect(screen.getByText('5')).toBeOnTheScreen();
    expect(screen.queryByDisplayValue('5')).not.toBeOnTheScreen();
  });

  it.each([
    ['steps the target down', fr.newGame.targetDown, [950, 5]],
    ['steps the target up', fr.newGame.targetUp, [1500, 5]],
    ['steps the round limit down', fr.roundWords.round.oneLess, [1000, 4]],
    ['steps the round limit up', fr.roundWords.round.oneMore, [1000, 6]],
  ])('%s from where it is', async (_step, button, expected) => {
    const changes = await renderQuickRules({ ...QUICK_RULES, targetScore: 1000, maxRounds: 5 });

    await userEvent.press(screen.getByRole('button', { name: button }));

    expect(changes.map((next) => [next.targetScore, next.maxRounds])).toEqual([expected]);
  });

  it('switches a first target on from its plus button when counting wins, a few wins being the usual target', async () => {
    const changes = await renderQuickRules({ ...QUICK_RULES, calculator: 'wins' });

    expect(screen.getByLabelText(fr.newGame.noTarget)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.newGame.oneWinLess })).toBeDisabled();
    await userEvent.press(screen.getByRole('button', { name: fr.newGame.oneWinMore }));

    expect(changes[0]?.targetScore).toBe(DEFAULT_WIN_TARGET);
  });

  it('sets each choice under its title, never beside it, where its stretching segments would crush the title', async () => {
    await renderQuickRules(QUICK_RULES);

    for (const name of [fr.rules.countingTitle, fr.newGame.whoWins]) {
      const rows = ancestorsOf(screen.getByLabelText(name)).filter((el) => el.props.style !== undefined && styleOf(el).flexDirection === 'row');
      expect([name, rows.length]).toEqual([name, 0]);
    }
    expect(screen.getByText(fr.newGame.whoWinsHint)).toBeOnTheScreen();
  });

  describe('what reaching the target does', () => {
    const targeted = { ...QUICK_RULES, targetScore: 6000 };

    it('offers the three ends once a target is set, finishing the round being the default', async () => {
      await renderQuickRules(targeted);

      expect(screen.getByLabelText(fr.rules.targetEnd.title)).toHaveProp('accessibilityRole', 'radiogroup');
      expect(screen.getByRole('radio', { name: fr.rules.targetEnd.finishRound })).toBeChecked();
      expect(screen.getByRole('radio', { name: fr.rules.targetEnd.immediate })).not.toBeChecked();
      expect(screen.getByRole('radio', { name: fr.rules.targetEnd.oneMoreRound })).not.toBeChecked();
    });

    it('saves the end chosen into the game’s rules', async () => {
      const changes = await renderQuickRules(targeted);

      await userEvent.press(screen.getByRole('radio', { name: fr.rules.targetEnd.oneMoreRound }));

      expect(changes[0]).toEqual({ ...targeted, onTarget: 'oneMoreRound' });
    });

    it('shows the end the game holds', async () => {
      await renderQuickRules({ ...targeted, onTarget: 'immediate' });

      expect(screen.getByRole('radio', { name: fr.rules.targetEnd.immediate })).toBeChecked();
    });

    it('offers nothing without a target, or counted in wins', async () => {
      await renderQuickRules(QUICK_RULES);
      expect(screen.queryByLabelText(fr.rules.targetEnd.title)).not.toBeOnTheScreen();

      await renderQuickRules({ ...targeted, calculator: 'wins', targetScore: 3 });
      expect(screen.queryByLabelText(fr.rules.targetEnd.title)).not.toBeOnTheScreen();
    });
  });

  describe('the total that does not go below 0', () => {
    it('is off by default, and saved into the game’s rules when switched on', async () => {
      const changes = await renderQuickRules(QUICK_RULES);
      expect(screen.getByRole('switch', { name: fr.rules.floorAtZero })).not.toBeChecked();

      await userEvent.press(screen.getByRole('switch', { name: fr.rules.floorAtZero }));

      expect(changes[0]).toEqual({ ...QUICK_RULES, floorAtZero: true });
    });

    it('goes back to no choice at all when switched off', async () => {
      const changes = await renderQuickRules({ ...QUICK_RULES, floorAtZero: true });
      expect(screen.getByRole('switch', { name: fr.rules.floorAtZero })).toBeChecked();

      await userEvent.press(screen.getByRole('switch', { name: fr.rules.floorAtZero }));

      expect(changes[0]).toEqual(QUICK_RULES);
    });

    it('is not offered counted in wins', async () => {
      await renderQuickRules({ ...QUICK_RULES, calculator: 'wins', targetScore: 3 });

      expect(screen.queryByRole('switch', { name: fr.rules.floorAtZero })).not.toBeOnTheScreen();
    });
  });

  it('says how many wins end a game counted in wins, and that only the winner is named', async () => {
    await renderQuickRules({ ...QUICK_RULES, calculator: 'wins', targetScore: 3 });

    expect(screen.getByText(fr.rules.winsTargetHint(3))).toBeOnTheScreen();
    expect(screen.getByText(fr.rules.countingWinsHint)).toBeOnTheScreen();
    expect(screen.queryByText(fr.newGame.whoWins)).not.toBeOnTheScreen();
  });
});
