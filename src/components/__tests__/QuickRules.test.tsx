import type { TestInstance } from 'test-renderer';
import { describe, expect, it } from '@jest/globals';
import { fireEvent, screen, userEvent } from '@testing-library/react-native';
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
  it('sets nothing but its note for a game counted in finish order, which has no target, round limit or winner to choose', async () => {
    await renderQuickRules({ ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false });

    expect(screen.getByText(fr.rules.countingFinishOrderHint)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.newGame.targetUp })).not.toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.roundWords.round.oneMore })).not.toBeOnTheScreen();
    expect(screen.queryByRole('radiogroup', { name: fr.newGame.whoWins })).not.toBeOnTheScreen();
  });

  it('switches a target on from its plus button', async () => {
    const changes = await renderQuickRules(QUICK_RULES);

    await userEvent.press(screen.getByRole('button', { name: fr.newGame.targetUp }));

    expect(changes[0]?.targetScore).toBe(1000);
  });

  it('shows the target typed, then the one the game holds once the box is left', async () => {
    await renderQuickRules({ ...QUICK_RULES, targetScore: 1000 });
    const field = screen.getByLabelText(fr.newGame.targetA11y);

    await fireEvent.changeText(field, 'abc');
    expect(screen.getByLabelText(fr.newGame.targetA11y)).toHaveDisplayValue('abc');
    await fireEvent(field, 'endEditing');

    expect(screen.getByLabelText(fr.newGame.targetA11y)).toHaveDisplayValue(fr.format.score(1000));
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

    it('saves the end chosen into the game’s rules', async () => {
      const changes = await renderQuickRules(targeted);

      await userEvent.press(screen.getByRole('radio', { name: fr.rules.targetEnd.oneMoreRound }));

      expect(changes[0]).toEqual({ ...targeted, onTarget: 'oneMoreRound' });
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
  });
});
