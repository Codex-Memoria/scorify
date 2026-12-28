import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { StyleSheet } from 'react-native';
import { screen, within } from '@testing-library/react-native';
import { hostChildren } from '@/test/hostElements';
import { podiumSlotsOf } from '@/test/podiumSlots';
import { required } from '@/test/required';
import { QUICK_RULES, ranking } from '@/domain/game/scoring';
import type { FinishedGame } from '@/domain/game/types';
import { classic } from '@/theme/themes';
import { PodiumStage } from '@/features/play/components/PodiumStage';
import { PodiumSteps } from '@/features/play/components/PodiumSteps';
import { podiumEntries, STEP_FILLS } from '@/features/play/utils/podiumPlaces';
import fr from '@/i18n/fr';
import { renderInTheme } from '@/test/renderInTheme';
import { toGameId, toParticipantId, toPlayerId } from '@/domain/game/ids';
import { bySeat } from '@/test/seats';

const game: FinishedGame = {
  id: toGameId('g'),
  templateId: null,
  name: 'Skyjo',
  rulesSnapshot: QUICK_RULES,
  participants: [
    { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
    { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
    { id: toParticipantId('c'), guestName: 'Cléo', color: 2 },
    { id: toParticipantId('d'), guestName: 'Dan', color: 3 },
    { id: toParticipantId('e'), guestName: 'Eva', color: 4 },
  ],
  rounds: [{ index: 1, scores: bySeat({ a: 30, b: 20, c: 10, d: 5, e: 1 }) }],
  status: 'finished',
  endReason: 'manual',
  endedAt: 0,
  startedAt: 0,
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe('podium steps', () => {
  it('opens nothing during a game: its avatars are no buttons', async () => {
    await renderInTheme('classic', <PodiumSteps entries={podiumEntries(fr, ranking(game), game.rulesSnapshot)} />);

    expect(screen.queryAllByRole('button', { includeHiddenElements: true })).toEqual([]);
  });

  it('reads each step as its rank and player', async () => {
    await renderInTheme('classic', <PodiumSteps entries={podiumEntries(fr, ranking(game), game.rulesSnapshot)} />);
    for (const label of ['1er : Ana', '2e : Ben', '3e : Cléo']) expect(screen.getByLabelText(label).props.accessible).toBe(true);
  });

  it('keeps the steps low enough for the ranking list to show under the podium on a 740 pt screen, each place lower than the one before', async () => {
    await renderInTheme('classic', <PodiumSteps entries={podiumEntries(fr, ranking(game), game.rulesSnapshot)} />);

    const heights = ['1er : Ana', '2e : Ben', '3e : Cléo'].map((label) => StyleSheet.flatten(screen.getByLabelText(label).props.style).minHeight);
    expect(heights).toEqual([128, 100, 84]);
  });

  it('stands tied winners on the same step, the next seat ranked third', async () => {
    const tie: FinishedGame = { ...game, rounds: [{ index: 1, scores: bySeat({ a: 30, b: 30, c: 10, d: 5, e: 1 }) }] };
    await renderInTheme('classic', <PodiumSteps entries={podiumEntries(fr, ranking(tie), tie.rulesSnapshot)} />);

    const first = screen.getByLabelText('1er : Ana');
    expect(screen.getByLabelText('1er : Ben')).toHaveStyle({ minHeight: StyleSheet.flatten(first.props.style).minHeight });
    expect(screen.getByLabelText('3e : Cléo')).toBeOnTheScreen();
  });

  it('numbers the places after the podium by their rank', async () => {
    const far: FinishedGame = { ...game, rounds: [{ index: 1, scores: bySeat({ a: 90, b: 80, c: 70, d: 60, e: 50 }) }] };
    await renderInTheme('classic', <PodiumSteps entries={podiumEntries(fr, ranking(far), far.rulesSnapshot)} />);

    for (const rank of ['4', '5']) expect(screen.getByText(rank)).toBeOnTheScreen();
  });

  it('tags a guest after the podium as one, and no saved player', async () => {
    const mixed: FinishedGame = {
      ...game,
      participants: game.participants.map((p) => (p.id === toParticipantId('d') ? { id: p.id, playerId: toPlayerId('gone'), color: p.color } : p)),
    };
    await renderInTheme('classic', <PodiumSteps entries={podiumEntries(fr, ranking(mixed), mixed.rulesSnapshot)} />);

    expect(screen.getAllByText(new RegExp(`^· ${fr.common.guest}$`))).toHaveLength(1);
  });

  it('marks the leader, with each other seat’s gap to the first place', async () => {
    await renderInTheme('classic', <PodiumSteps entries={podiumEntries(fr, ranking(game), game.rulesSnapshot)} />);

    expect(screen.getByText(fr.game.leading)).toBeOnTheScreen();
    for (const gap of ['10 pts derrière', '20 pts derrière', '25 pts derrière', '29 pts derrière']) {
      expect(screen.getByText(gap)).toBeOnTheScreen();
    }
  });

  it('shows each seat of the first three places by its avatar', async () => {
    await renderInTheme('classic', <PodiumSteps entries={podiumEntries(fr, ranking(game), game.rulesSnapshot)} />);

    // The avatar is decorative: the step's label names the seat.
    for (const initials of ['AN', 'BE', 'CL']) expect(screen.getByText(initials, { includeHiddenElements: true })).toBeTruthy();
  });

  it('writes the total under the place on the steps of a game of points, and the place alone for a finish order, whose list below keeps the points', async () => {
    const ranked: FinishedGame = { ...game, rulesSnapshot: { ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false } };
    await renderInTheme('classic', <PodiumSteps entries={podiumEntries(fr, ranking(game), game.rulesSnapshot)} />);
    for (const total of ['30', '20', '10']) expect(screen.getByText(total)).toBeOnTheScreen();
    await screen.unmount();

    await renderInTheme('classic', <PodiumSteps entries={podiumEntries(fr, ranking(ranked), ranked.rulesSnapshot)} />);

    for (const total of ['30', '20', '10']) expect(screen.queryByText(total)).not.toBeOnTheScreen();
    expect(screen.getByLabelText('1er : Ana')).toBeOnTheScreen();
    // The list keeps the totals: « 5 » is the fourth seat's total and the fifth seat's place.
    expect(screen.getAllByText('5')).toHaveLength(2);
  });

  describe('with fewer than three seats', () => {
    const twoSeats: FinishedGame = { ...game, participants: game.participants.slice(0, 2), rounds: [{ index: 1, scores: bySeat({ a: 30, b: 20 }) }] };

    /** The three slots of the stage's row, found from the step of `label`. */
    const slotsOf = (label: string) => podiumSlotsOf(screen.getByLabelText(label));

    it('keeps three steps for two seats, the third greyed, empty and hidden from screen readers', async () => {
      await renderInTheme('classic', <PodiumStage entries={podiumEntries(fr, ranking(game), game.rulesSnapshot)} phase="final" />);
      const thirdHeight = StyleSheet.flatten(screen.getByLabelText('3e : Cléo').props.style).minHeight;
      await screen.unmount();

      await renderInTheme('classic', <PodiumStage entries={podiumEntries(fr, ranking(twoSeats), twoSeats.rulesSnapshot)} phase="final" />);

      const slots = slotsOf('1er : Ana');
      const empty = required(slots[2], 'the empty step');
      expect(slots.slice(0, 2).some((slot) => slot.props['aria-hidden'] === true)).toBe(false);
      expect(empty.props['aria-hidden']).toBe(true);
      expect(within(empty).queryByText(/./, { includeHiddenElements: true })).not.toBeOnTheScreen();
      expect(screen.queryByLabelText(/^3e/)).not.toBeOnTheScreen();
      const step = StyleSheet.flatten(hostChildren(empty)[0]?.props.style);
      expect(step.minHeight).toBe(thirdHeight);
      // The fill the third step has, quieter by the theme's disabled opacity: it sits back against the lit steps.
      expect(step.backgroundColor).toBe(STEP_FILLS[2]);
      expect(step.opacity).toBe(classic.opacity.disabled);
    });

    it('leaves the places of a lone seat clear, the rule being for a podium of two', async () => {
      const lone: FinishedGame = { ...game, participants: game.participants.slice(0, 1), rounds: [{ index: 1, scores: bySeat({ a: 30 }) }] };
      await renderInTheme('classic', <PodiumStage entries={podiumEntries(fr, ranking(lone), lone.rulesSnapshot)} phase="final" />);

      expect(slotsOf('1er : Ana').some((slot) => slot.props['aria-hidden'] === true)).toBe(false);
    });

    it('leaves a podium of three seats as it was: no step empty or hidden', async () => {
      await renderInTheme('classic', <PodiumStage entries={podiumEntries(fr, ranking(game), game.rulesSnapshot)} phase="final" />);

      expect(slotsOf('1er : Ana').some((slot) => slot.props['aria-hidden'] === true)).toBe(false);
      expect(screen.getByLabelText('3e : Cléo')).toBeOnTheScreen();
    });
  });

  it('stands the first three places of a longer ranking on steps and no other', async () => {
    await renderInTheme('classic', <PodiumStage entries={podiumEntries(fr, ranking(game), game.rulesSnapshot)} phase="final" />);

    expect(screen.getAllByLabelText(/^\d+(er|e) : /)).toHaveLength(3);
    expect(screen.queryByLabelText('4e : Dan')).not.toBeOnTheScreen();
  });

  it('lets the final podium’s steps and totals speak alone', async () => {
    await renderInTheme('classic', <PodiumStage entries={podiumEntries(fr, ranking(game), game.rulesSnapshot)} phase="final" />);

    expect(screen.queryByText(fr.game.leading)).not.toBeOnTheScreen();
    expect(screen.queryByText(/derrière|d’avance/)).not.toBeOnTheScreen();
  });
});
