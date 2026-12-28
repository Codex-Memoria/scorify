import React, { useState } from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { RulesCard } from '@/components/RulesCard';
import type { EndOpening } from '@/domain/game/rulesAmendment';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { rulesEditOf } from '@/utils/rulesEdit';

pressOnFakeClock();

afterEach(() => {
  jest.restoreAllMocks();
});

interface HostProps {
  readonly own: Rules;
  readonly isSaved: boolean;
  readonly end: EndOpening | undefined;
  readonly onRules: (rules: Rules) => void;
}

/** A screen that holds the rules the card sets. */
function Host({ own, isSaved, end, onRules }: Readonly<HostProps>): React.JSX.Element {
  const [rules, setRules] = useState(own);
  onRules(rules);

  return <RulesCard edit={rulesEditOf(rules, own, isSaved, setRules)} end={end} />;
}

/** Shows the card of a game of these rules, and gives back how to read those it has set. */
async function showCard(rules: Partial<Rules>, options: Readonly<{ isSaved?: boolean; end?: EndOpening }> = {}): Promise<() => Rules> {
  let latest: Rules = QUICK_RULES;
  const keep = (next: Rules): void => {
    latest = next;
  };
  await renderApp(<Host own={{ ...QUICK_RULES, ...rules }} isSaved={options.isSaved ?? true} end={options.end} onRules={keep} />);

  return () => latest;
}

const press = (name: string) => userEvent.press(screen.getByRole('button', { name }));
const choose = (name: string) => userEvent.press(screen.getByRole('radio', { name }));
const round = fr.roundWords.round;

describe('the rules card of a saved game', () => {
  it('steps the target and the round limit, and says the game gets longer', async () => {
    const rules = await showCard({ targetScore: 200, maxRounds: 3 });
    expect(screen.queryByText(fr.newGame.longer, { exact: false })).toBeNull();

    await press(fr.newGame.targetUp);
    await press(round.oneMore);
    await press(round.oneMore);
    await press(round.oneLess);

    expect(rules()).toMatchObject({ targetScore: 250, maxRounds: 4 });
    expect(screen.getByText(fr.newGame.longer, { exact: false })).toBeOnTheScreen();
  });

  it('goes back to the target of the game, whether stepped or typed', async () => {
    const rules = await showCard({ targetScore: 200 });
    await press(fr.newGame.targetDown);
    await fireEvent.changeText(screen.getByLabelText(fr.newGame.targetA11y), '77');
    expect(rules().targetScore).toBe(77);

    await press(fr.newGame.reset);

    expect(rules().targetScore).toBe(200);
    expect(screen.queryByRole('button', { name: fr.newGame.reset })).toBeNull();
  });

  it('adds a target and a round limit to a game without them', async () => {
    const rules = await showCard({});

    await press(fr.common.add);
    await press(fr.newGame.modify);

    expect(rules().targetScore).toBeDefined();
    expect(rules().maxRounds).toBeDefined();
  });

  it.each([
    { game: 'a finish order', rules: { calculator: 'finishOrder' }, note: fr.rules.finishOrderNote },
    { game: 'a game counted at the end', rules: { finalScoring: true }, note: fr.template.finalScoringSub },
  ] as const)('only explains $game, which has nothing to set', async ({ rules, note }) => {
    await showCard(rules);

    expect(screen.getByText(note)).toBeOnTheScreen();
    expect(screen.queryByText(fr.newGame.target)).toBeNull();
  });

  it('sets how a darts game is entered, limited and helped', async () => {
    const rules = await showCard({ calculator: 'darts', targetScore: 501 });

    const [entry] = screen.getAllByRole('radio', { name: fr.darts.entries.double });
    await userEvent.press(required(entry, 'the double to start scoring'));
    await choose('10');
    await userEvent.press(screen.getByRole('switch', { name: fr.darts.help }));
    expect(rules().darts).toMatchObject({ entry: 'double', visits: 10, help: false });

    await choose(fr.darts.noVisitLimit);

    expect(rules().darts).not.toHaveProperty('visits');
  });

  it('says a darts game opens on the keypad while a screen reader runs', async () => {
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true);

    await showCard({ calculator: 'darts', targetScore: 501 });

    expect(await screen.findByText(fr.darts.inputScreenReaderHint)).toBeOnTheScreen();
    expect(screen.queryByText(fr.darts.inputHint)).not.toBeOnTheScreen();
  });
});

describe('the rules card of a quick game', () => {
  it('sets who wins, and what reaching the target does', async () => {
    const rules = await showCard({ targetScore: 200 }, { isSaved: false });

    await choose(fr.rules.lowestShort);
    await press(round.oneMore);

    expect(rules()).toMatchObject({ winCondition: 'lowest', targetScore: 200 });
    expect(rules().maxRounds).toBeDefined();
  });

  it('counts in wins, up to a number of them', async () => {
    const rules = await showCard({}, { isSaved: false });

    await choose(fr.rules.countingWins);
    await press(fr.newGame.oneWinMore);
    await press(fr.newGame.oneWinMore);

    expect(rules().targetScore).toBe(4);
    expect(screen.getByText(fr.rules.winsTargetHint(4))).toBeOnTheScreen();
  });

  it('leaves nothing else to set once it is a finish order', async () => {
    await showCard({}, { isSaved: false });

    await choose(fr.rules.countingFinishOrder);

    expect(screen.queryByText(fr.newGame.pointsTarget)).toBeNull();
  });
});

describe('the rules card of a game under way', () => {
  it.each([
    { ends: 'its target alone', end: { target: true, roundLimit: false }, target: true, limit: false },
    { ends: 'its round limit alone', end: { target: false, roundLimit: true }, target: false, limit: true },
    { ends: 'both', end: { target: true, roundLimit: true }, target: true, limit: true },
  ])('shows $ends when only that can still change', async ({ end, target, limit }) => {
    await showCard({ targetScore: 200, maxRounds: 10 }, { end: { kind: 'end', ...end } });

    expect(screen.queryByText(fr.newGame.target) !== null).toBe(target);
    expect(screen.queryByText(round.limit) !== null).toBe(limit);
  });

  it('keeps what a press is worth in a point race out of reach', async () => {
    await showCard({ calculator: 'perPoint', scoreStep: 1, targetScore: 11 }, { end: { kind: 'end', target: true, roundLimit: false } });

    expect(screen.getByText(fr.newGame.pointsTarget)).toBeOnTheScreen();
    expect(screen.queryByText(fr.rules.pressWorth)).toBeNull();
  });
});
