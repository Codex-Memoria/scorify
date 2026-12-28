import React, { useState } from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent, within } from '@testing-library/react-native';
import { AccessibilityInfo, Dimensions } from 'react-native';
import type { TestInstance } from 'test-renderer';
import { RulesCard } from '@/components/RulesCard';
import type { EndOpening } from '@/domain/game/rulesAmendment';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import { PER_POINT_TARGETS } from '@/domain/rulesets/match/perPoint';
import fr from '@/i18n/fr';
import { styleOf } from '@/test/hostElements';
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

/** The elements that hold `element`, nearest first. */
function ancestorsOf(element: TestInstance): TestInstance[] {
  return element.parent ? [element.parent, ...ancestorsOf(element.parent)] : [];
}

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

  it('says a shorter target makes the game shorter, and that the rules change for this game only', async () => {
    await showCard({ targetScore: 200 });

    await press(fr.newGame.targetDown);

    expect(screen.getByText(fr.newGame.shorter, { exact: false })).toBeOnTheScreen();
    expect(screen.getByText(fr.newGame.modifiedNote, { exact: false })).toBeOnTheScreen();
    expect(screen.queryByText(fr.newGame.longer, { exact: false })).toBeNull();
  });

  it('puts the target of the game and its reset link on a line across the card, under the stepper', async () => {
    await showCard({ targetScore: 200 });
    await press(fr.newGame.targetDown);

    const aroundStepper = ancestorsOf(screen.getByRole('button', { name: fr.newGame.targetUp }));
    const aroundReset = ancestorsOf(screen.getByRole('button', { name: fr.newGame.reset }));
    const shared = required(
      aroundReset.find((ancestor) => aroundStepper.includes(ancestor)),
      'a shared ancestor'
    );

    expect(styleOf(shared).flexDirection).toBe('column');
    expect(styleOf(required(screen.getByText(fr.newGame.defaultPrefix).parent, 'the line of the target')).flexWrap).toBe('wrap');
  });

  it('shows a dash for a missing target and round limit, read aloud as their absence', async () => {
    await showCard({});

    expect(screen.getAllByText('–')).toHaveLength(2);
    expect(screen.getByLabelText(fr.newGame.noDefault)).toBeOnTheScreen();
    expect(screen.getByLabelText(fr.newGame.none)).toBeOnTheScreen();
  });

  it('keeps the target of a point race within its bounds, and offers it no round limit', async () => {
    await showCard({ calculator: 'perPoint', targetScore: PER_POINT_TARGETS.max, minPlayers: 2 });

    expect(screen.getByRole('button', { name: fr.newGame.targetUp })).toBeDisabled();
    expect(screen.queryByText(round.limit)).toBeNull();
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

  it('sets the start, the exit and the first input of a darts game, saying what each asks', async () => {
    const rules = await showCard({ calculator: 'darts', targetScore: 501 });
    expect(screen.getByRole('radio', { name: '501' })).toBeChecked();
    expect(screen.getByText(fr.darts.entryHints.straight)).toBeOnTheScreen();
    expect(screen.getByText(fr.darts.exitHints.double)).toBeOnTheScreen();
    expect(screen.getByText(fr.darts.inputHint)).toBeOnTheScreen();

    await choose('301');
    await choose(fr.darts.exitChoices.master);
    await choose(fr.darts.keypad);

    expect(rules()).toMatchObject({ targetScore: 301, darts: { exit: 'master', input: 'keypad' } });
  });

  it('offers a darts game its own start and no round limit, a round being one visit', async () => {
    await showCard({ calculator: 'darts', targetScore: 1001, maxRounds: 12, darts: { visits: 5 } });

    expect(screen.getByRole('radio', { name: '1001' })).toBeChecked();
    expect(within(screen.getByLabelText(fr.darts.visitsTitle)).getByRole('radio', { name: '5' })).toBeChecked();
    expect(screen.queryByText(round.limit)).toBeNull();
  });

  it('stacks the starts of a darts game from large text', async () => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({ width: 375, height: 812, scale: 3, fontScale: 1.3 });

    await showCard({ calculator: 'darts', targetScore: 1001 });

    expect(screen.getByLabelText(fr.darts.startTitle)).toHaveStyle({ flexDirection: 'column' });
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
