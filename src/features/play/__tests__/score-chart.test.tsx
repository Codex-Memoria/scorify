import React, { createRef } from 'react';
import type { HostInstance } from 'react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, screen, userEvent, waitFor, within } from '@testing-library/react-native';
import { toParticipantId } from '@/domain/game/ids';
import { withCounting } from '@/domain/game/counting';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game } from '@/domain/game/types';
import { ScoreChart } from '@/features/play/components/ScoreChart';
import { MAX_ROUND_LABELS } from '@/features/play/utils/chartGeometry';
import { zoomMatrix } from '@/features/play/utils/chartZoom';
import fr from '@/i18n/fr';
import { initials } from '@/lib/initials';
import { aGame } from '@/test/aGame';
import { animatedStyleOf } from '@/test/animatedStyle';
import { atLargestText } from '@/test/atLargestText';
import type { HostElement } from '@/test/hostElements';
import { hostChildren } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { firstOf, required } from '@/test/required';
import { resetRouter } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { chartGestures, chartTransform, plottedChart } from '@/test/victory.mock';

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

/** Three seats over three rounds: Ana leads each, Ben follows, Cleo trails. */
const TABLE_ROUNDS = [
  { Ana: 10, Ben: 5, Cleo: 1 },
  { Ana: 20, Ben: 9, Cleo: 2 },
  { Ana: 30, Ben: 12, Cleo: 3 },
];
const TABLE_SEATS = ['Ana', 'Ben', 'Cleo'];

/** What the plot drew of a kind of Skia shape, in drawing order. */
const drawn = (shape: string): HostElement[] => required(screen.root, 'the rendered tree').queryAll((node) => node.type === shape);

/** Whether a drawn line or path is dashed: it holds a dash effect. */
const isDashed = (shape: HostElement): boolean => hostChildren(shape).some((child) => child.type === 'SkiaDash');

/** The animated view that ends a seat's line: the one holding the seat's avatar, among those the plot keeps clear of touches. */
function lineEndOf(name: string): HostElement {
  const ends = required(screen.root, 'the rendered tree').queryAll((node) => node.props.pointerEvents === 'none');
  const end = ends.flatMap(hostChildren).find((child) => within(child).queryByText(initials(name), { includeHiddenElements: true }));

  return required(end, `the end of ${name}'s line`);
}

/** Whether the end of a seat's line shows, and how far down the plot it stands (undefined while it is hidden). */
function lineEndStyle(name: string): { readonly opacity: number; readonly y: number | string | undefined } {
  const { opacity, transform } = animatedStyleOf(lineEndOf(name));

  return { opacity, y: transform?.[0]?.['translateY'] };
}

/** A game of Ana and Ben, two rounds played. */
async function playedGame(): Promise<Game> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: QUICK_RULES,
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  const [ana, ben] = seatIdsOf(game, 2);
  await services.games.submitRound(game.id, { [ana]: 20, [ben]: -5 });
  return services.games.submitRound(game.id, { [ana]: 10, [ben]: 3 });
}

/** A point race of Ana and Ben, two points played. */
async function racedGame(): Promise<Game> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Partie rapide',
    rules: { ...withCounting(QUICK_RULES, 'perPoint'), targetScore: 5 },
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  const [ana, ben] = seatIdsOf(game, 2);
  await services.games.submitRound(game.id, { [ana]: 1, [ben]: 0 });
  return services.games.submitRound(game.id, { [ana]: 0, [ben]: 1 });
}

describe('score chart', () => {
  it('reads out the last round until another is chosen', async () => {
    const game = await playedGame();
    await renderApp(<ScoreChart game={game} />);

    expect(screen.getByRole('adjustable', { name: fr.roundWords.round.chartA11y(2) })).toHaveAccessibilityValue({
      text: fr.roundWords.round.scoresAt(2),
    });
    expect(screen.getByLabelText(fr.roundWords.round.rowA11y('Ana', 2, '10', '30'))).toBeOnTheScreen();
    expect(screen.getByLabelText(fr.roundWords.round.rowA11y('Ben', 2, '3', '−2'))).toBeOnTheScreen();
  });

  it('steps back a round for a screen reader, the readout giving the totals as they stood then', async () => {
    const game = await playedGame();
    await renderApp(<ScoreChart game={game} />);
    const chart = screen.getByRole('adjustable', { name: fr.roundWords.round.chartA11y(2) });

    await fireEvent(chart, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });

    expect(chart).toHaveAccessibilityValue({ text: fr.roundWords.round.scoresAt(1) });
    expect(screen.getByLabelText(fr.roundWords.round.rowA11y('Ben', 1, '−5', '−5'))).toBeOnTheScreen();
  });

  it('stops at the first and the last round', async () => {
    const game = await playedGame();
    await renderApp(<ScoreChart game={game} />);
    const chart = screen.getByRole('adjustable', { name: fr.roundWords.round.chartA11y(2) });

    await fireEvent(chart, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    expect(chart).toHaveAccessibilityValue({ text: fr.roundWords.round.scoresAt(2) });
    await fireEvent(chart, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    await fireEvent(chart, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    expect(chart).toHaveAccessibilityValue({ text: fr.roundWords.round.scoresAt(1) });
  });

  it('asks for no round past the last, nor before the first, though a running total has a point before it', async () => {
    const game = await playedGame();
    const asked: number[] = [];
    await renderApp(<ScoreChart game={game} selectedRound={1} onSelectRound={(at) => asked.push(at)} />);
    const chart = screen.getByRole('adjustable', { name: fr.roundWords.round.chartA11y(2) });

    await fireEvent(chart, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    await fireEvent(chart, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    await fireEvent(chart, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });

    expect(asked).toEqual([1, 0, 0]);
  });

  it('ends each line on its seat, as the readout shows it', async () => {
    const game = await playedGame();
    await renderApp(<ScoreChart game={game} />);

    // Badges are pictures, kept from screen readers: one ends a seat's line, the other leads its readout row.
    for (const name of ['Ana', 'Ben']) expect(screen.getAllByText(initials(name), { includeHiddenElements: true })).toHaveLength(2);
  });

  it('is the view the guided tour points at', async () => {
    const game = aGame({ rounds: [{ a: 1, b: 2, c: 3 }] });
    const ref = createRef<HostInstance>();

    await renderApp(<ScoreChart game={game} tourTarget={{ ref, collapsable: false, onLayout: jest.fn() }} />);

    expect(ref.current).not.toBeNull();
  });

  describe('drawing', () => {
    it('draws the leader last and thicker than the others', async () => {
      const game = aGame({ rounds: TABLE_ROUNDS, guests: TABLE_SEATS });
      await renderApp(<ScoreChart game={game} />);

      const [first, second, leader] = firstOf(
        drawn('SkiaPath').map((path) => Number(path.props.strokeWidth)),
        3,
        'the lines drawn'
      );

      expect(first).toBeLessThan(leader);
      expect(second).toBeLessThan(leader);
    });

    it('dashes the line of a seat whose colour is taken, and no other', async () => {
      const game = aGame({
        rounds: TABLE_ROUNDS,
        participants: TABLE_SEATS.map((name, i) => ({ id: toParticipantId(name), guestName: name, color: name === 'Cleo' ? 0 : i })),
      });
      await renderApp(<ScoreChart game={game} />);

      // Drawn Ben, Cleo, then the leader Ana.
      expect(drawn('SkiaPath').map(isDashed)).toEqual([false, true, false]);
    });

    it('draws the line of the seat first in the ranking last, whichever seat it is', async () => {
      const game = aGame({
        rounds: [{ Ana: 10, Ben: 20, Cleo: 30 }],
        participants: TABLE_SEATS.map((name, i) => ({ id: toParticipantId(name), guestName: name, color: name === 'Cleo' ? 0 : i })),
      });
      await renderApp(<ScoreChart game={game} />);

      // Cleo, whose colour is taken and whose line is dashed, leads from the last seat and stays last; the others keep their seats' order.
      expect(drawn('SkiaPath').map(isDashed)).toEqual([false, false, true]);
    });

    it('draws the target across the plot for the running totals', async () => {
      const game = aGame({ rounds: TABLE_ROUNDS, guests: TABLE_SEATS, rules: { targetScore: 100 } });
      await renderApp(<ScoreChart game={game} />);

      const [target] = firstOf(drawn('SkiaLine'), 1, 'the lines drawn');

      expect([target.props.p1.get().x, target.props.p2.get().x]).toEqual([10, 310]);
      expect(target.props.p1.get().y).toBe(target.props.p2.get().y);
      expect(drawn('SkiaText').map((text) => text.props.text)).toEqual([fr.chart.target(100)]);
    });

    it('draws no target for the points per round', async () => {
      const game = aGame({ rounds: TABLE_ROUNDS, guests: TABLE_SEATS, rules: { targetScore: 100 } });
      await renderApp(<ScoreChart game={game} />);

      await userEvent.press(within(screen.getByLabelText(fr.end.chart)).getByRole('radio', { name: fr.chart.perRound }));

      expect(drawn('SkiaText')).toHaveLength(0);
    });

    it('marks the round read out with a dashed upright at its place on the rounds axis', async () => {
      const game = aGame({ rounds: TABLE_ROUNDS, guests: TABLE_SEATS });
      await renderApp(<ScoreChart game={game} selectedRound={0} />);

      const marked = required(drawn('SkiaLine').at(-1), 'the marked round');

      expect(marked.props.p1.get().x).toBe(110);
      expect(isDashed(marked)).toBe(true);
    });
  });

  describe('touch', () => {
    it('marks the round under the finger, read through the zoom', async () => {
      const game = aGame({ rounds: TABLE_ROUNDS, guests: TABLE_SEATS });
      await renderApp(<ScoreChart game={game} />);
      await act(async () => {
        chartTransform().matrix.set(zoomMatrix(1.5, -150, 1, 0));
      });

      await act(async () => {
        chartGestures().tap({ x: 100, y: 100 });
      });

      expect(screen.getByRole('adjustable')).toHaveAccessibilityValue({ text: fr.roundWords.round.scoresAt(2) });
    });

    it('zooms in around the finger on a double tap', async () => {
      const game = aGame({ rounds: TABLE_ROUNDS, guests: TABLE_SEATS });
      await renderApp(<ScoreChart game={game} />);

      await act(async () => {
        chartGestures().doubleTap({ x: 160, y: 140 });
      });

      expect(chartTransform().matrix.get()).toEqual(zoomMatrix(1.5, -80, 2.5, -210));
    });

    it('zooms back out to the whole game on a double tap once zoomed in', async () => {
      const game = aGame({ rounds: TABLE_ROUNDS, guests: TABLE_SEATS });
      await renderApp(<ScoreChart game={game} />);
      await act(async () => {
        chartTransform().matrix.set(zoomMatrix(1.5, -80, 2.5, -210));
      });

      await act(async () => {
        chartGestures().doubleTap({ x: 160, y: 140 });
      });

      expect(chartTransform().matrix.get()).toEqual(zoomMatrix(1, 0, 1, 0));
    });
  });

  describe('round read out', () => {
    it('says the chart comes after the first round when none is played', async () => {
      const game = aGame({ guests: TABLE_SEATS });

      await renderApp(<ScoreChart game={game} />);

      expect(screen.getByText(fr.roundWords.round.chartEmpty)).toBeOnTheScreen();
    });

    it('offers nothing to read out when none is played', async () => {
      const game = aGame({ guests: TABLE_SEATS });

      await renderApp(<ScoreChart game={game} />);

      expect(screen.queryByRole('adjustable')).not.toBeOnTheScreen();
    });

    it('puts the scores of a seat under its name at the largest text size, where a name beside them is cut', async () => {
      const nameLines = (): unknown => screen.getByText('Ana').props.numberOfLines;
      const game = aGame({ rounds: TABLE_ROUNDS, guests: TABLE_SEATS });
      const view = await renderApp(<ScoreChart game={game} />);
      expect(nameLines()).toBe(1);
      await view.unmount();

      atLargestText();
      await renderApp(<ScoreChart game={game} />);

      expect(nameLines()).toBeUndefined();
      expect(screen.getByLabelText(fr.roundWords.round.rowA11y('Ana', 3, '30', '60'))).toHaveStyle({ flexWrap: 'wrap' });
    });

    it('reads out the last round when the round given is past it', async () => {
      const game = aGame({ rounds: TABLE_ROUNDS, guests: TABLE_SEATS });

      await renderApp(<ScoreChart game={game} selectedRound={9} />);

      expect(screen.getByRole('adjustable')).toHaveAccessibilityValue({ text: fr.roundWords.round.scoresAt(3) });
    });
  });

  describe('line ends', () => {
    it('puts each end level with its line, the leader highest', async () => {
      const game = aGame({ rounds: TABLE_ROUNDS, guests: TABLE_SEATS });
      await renderApp(<ScoreChart game={game} />);

      await waitFor(() => expect(TABLE_SEATS.map((name) => lineEndStyle(name).opacity)).toEqual([1, 1, 1]));

      const [ana, ben, cleo] = TABLE_SEATS.map((name) => lineEndStyle(name).y);
      expect(ana).toBeLessThan(Number(ben));
      expect(ben).toBeLessThan(Number(cleo));
    });

    it('keeps each end on its line where the plot cuts it once the rounds are zoomed', async () => {
      const game = aGame({ rounds: TABLE_ROUNDS, guests: TABLE_SEATS });
      await renderApp(<ScoreChart game={game} />);
      await waitFor(() => expect(lineEndStyle('Ana').opacity).toBe(1));
      const whole = Number(lineEndStyle('Ana').y);

      await act(async () => {
        chartTransform().matrix.set(zoomMatrix(1.5, -150, 1, 0));
      });

      // The plot's right edge cuts her line before its last point, lower than the last.
      await waitFor(() => expect(Number(lineEndStyle('Ana').y)).toBeGreaterThan(whole));
    });

    it('hides the end of a line that leaves the plot', async () => {
      const game = aGame({ rounds: TABLE_ROUNDS, guests: TABLE_SEATS });
      await renderApp(<ScoreChart game={game} />);
      await waitFor(() => expect(TABLE_SEATS.map((name) => lineEndStyle(name).opacity)).toEqual([1, 1, 1]));

      await act(async () => {
        chartTransform().matrix.set(zoomMatrix(1, 0, 4, -700));
      });

      await waitFor(() => expect(TABLE_SEATS.map((name) => lineEndStyle(name).opacity)).toEqual([0, 0, 1]));
    });
  });

  describe('zoom', () => {
    it('pinches and drags on both axes, the value labels following the zoom', async () => {
      const game = await playedGame();
      await renderApp(<ScoreChart game={game} />);

      expect(plottedChart().transformConfig).toEqual({ pinch: { dimensions: ['x', 'y'] }, pan: { dimensions: ['x', 'y'] } });
      expect(plottedChart().yAxis[0]?.enableRescaling).toBe(true);
    });

    it('keeps a zoom on the values, which a game of two rounds cannot zoom on its rounds', async () => {
      const game = await playedGame();
      await renderApp(<ScoreChart game={game} />);

      chartTransform().matrix.set(zoomMatrix(3, 0, 2, 0));

      await waitFor(() => expect(chartTransform().matrix.get()[0]).toBe(1));
      expect(chartTransform().matrix.get()[5]).toBe(2);
    });

    it('takes the values back to the whole game for the points per round, whose band is another', async () => {
      const game = await playedGame();
      await renderApp(<ScoreChart game={game} />);
      chartTransform().matrix.set(zoomMatrix(1, 0, 2, -100));

      await userEvent.press(within(screen.getByLabelText(fr.end.chart)).getByRole('radio', { name: fr.chart.perRound }));

      expect(chartTransform().matrix.get()[5]).toBe(1);
    });
  });

  describe('rounds axis', () => {
    it('starts each running total from 0 at round 0, before the first round', async () => {
      const game = await playedGame();
      const [ana, ben] = seatIdsOf(game, 2);
      await renderApp(<ScoreChart game={game} />);

      expect(plottedChart().data).toEqual([
        { round: 0, [ana]: 0, [ben]: 0 },
        { round: 1, [ana]: 20, [ben]: -5 },
        { round: 2, [ana]: 30, [ben]: -2 },
      ]);
      expect(plottedChart().domain.x).toEqual([0, 2]);
    });

    it('starts the points per round at the first round, which has no round 0 to read', async () => {
      const game = await playedGame();
      const [ana, ben] = seatIdsOf(game, 2);
      await renderApp(<ScoreChart game={game} />);

      await userEvent.press(within(screen.getByLabelText(fr.end.chart)).getByRole('radio', { name: fr.chart.perRound }));

      expect(plottedChart().data).toEqual([
        { round: 1, [ana]: 20, [ben]: -5 },
        { round: 2, [ana]: 10, [ben]: 3 },
      ]);
      expect(plottedChart().domain.x).toEqual([1, 2]);
    });

    it('labels whole rounds only, none of them thinned out by Victory', async () => {
      const game = await playedGame();
      await renderApp(<ScoreChart game={game} />);

      expect(plottedChart().xAxis.tickValues).toEqual([0, 1, 2]);
      expect(plottedChart().xAxis.tickCount).toBe(MAX_ROUND_LABELS);
    });

    it('writes the rounds as ticks and the values short', async () => {
      const game = await playedGame();
      await renderApp(<ScoreChart game={game} />);

      expect(plottedChart().xAxis.formatXLabel(3)).toBe(fr.roundWords.round.tick(3));
      expect(plottedChart().yAxis[0]?.formatYLabel(1500)).toBe(fr.format.short(1500));
    });

    it('writes the points of a point race as plain numbers on the axis', async () => {
      await renderApp(<ScoreChart game={await racedGame()} />);

      expect(plottedChart().xAxis.formatXLabel(3)).toBe(fr.format.short(3));
    });

    it('offers the points per round for a game of turns', async () => {
      await renderApp(<ScoreChart game={await playedGame()} />);

      expect(screen.getByRole('radio', { name: fr.chart.perRound })).toBeOnTheScreen();
    });

    it('does not offer them for a point race, whose round is a point and the same either way', async () => {
      await renderApp(<ScoreChart game={await racedGame()} />);

      expect(screen.queryByRole('radio', { name: fr.chart.perRound })).not.toBeOnTheScreen();
    });

    it('labels rounds 1 and 2 alone for the points per round', async () => {
      const game = await playedGame();
      await renderApp(<ScoreChart game={game} />);

      await userEvent.press(within(screen.getByLabelText(fr.end.chart)).getByRole('radio', { name: fr.chart.perRound }));

      expect(plottedChart().xAxis.tickValues).toEqual([1, 2]);
    });
  });
});
