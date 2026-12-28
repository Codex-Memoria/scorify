import { describe, expect, it } from '@jest/globals';
import { StyleSheet } from 'react-native';
import { screen, within } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import type { Title } from '@/domain/awards/awardTitles';
import fr from '@/i18n/fr';
import { hostChildren, styleOf } from '@/test/hostElements';
import { required } from '@/test/required';
import { ShareCard } from '@/features/play/components/ShareCard';
import { QUICK_RULES, ranking } from '@/domain/game/scoring';
import type { FinishedGame } from '@/domain/game/types';
import { renderApp } from '@/test/render';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { bySeat } from '@/test/seats';
import { classic } from '@/theme/themes';

const game: FinishedGame = {
  id: toGameId('g'),
  templateId: null,
  name: 'Mille Sabords',
  rulesSnapshot: QUICK_RULES,
  participants: ['Ana', 'Ben', 'Cléo', 'Dan'].map((guestName, i) => ({ id: toParticipantId(`p${i}`), guestName, color: i })),
  rounds: [{ index: 1, scores: bySeat({ p0: 6200, p1: 4100, p2: 3000, p3: 900 }) }],
  status: 'finished',
  endReason: 'manual',
  startedAt: 0,
  endedAt: 0,
};

/** The title a seat earned, built by hand: the card only draws what the end screen already worked out. */
const aTitle = (seat: string, id: Title['id']): Title => ({ id, rarity: 'common', participantId: toParticipantId(seat) });

/** The texts a host element writes, in reading order. */
const textsIn = (host: TestInstance): unknown[] =>
  within(host)
    .getAllByText(/./)
    .map((text) => text.props.children);

/** What a seat writes: the column of its step, or its line in the list, both holding the name and the title in one group. */
const textsOfSeat = (name: string): unknown[] => textsIn(required(screen.getByText(name).parent?.parent, `the block of ${name}`));

describe('share card', () => {
  it('shows the game, the podium and the other players with their scores', async () => {
    await renderApp(<ShareCard game={game} ranking={ranking(game)} titles={[]} />);
    expect(screen.getByText('Mille Sabords')).toBeOnTheScreen();
    for (const name of ['Ana', 'Ben', 'Cléo', 'Dan']) expect(screen.getAllByText(name).length).toBeGreaterThan(0);
    expect(screen.getByText('6 200')).toBeOnTheScreen();
    expect(screen.getByText('900')).toBeOnTheScreen();
    expect(screen.getByText('Compté avec Scorify')).toBeOnTheScreen();
  });

  it('signs the image with the logo, in the ink of its ground', async () => {
    await renderApp(<ShareCard game={game} ranking={ranking(game)} titles={[]} />);

    const [, name] = hostChildren(screen.getByRole('header', { name: 'Scorify' }));

    expect(styleOf(required(name, 'the name')).color).toBe(classic.colors.onHero);
  });

  it('keeps three steps for two seats, the third empty and hidden from screen readers', async () => {
    const twoSeats: FinishedGame = {
      ...game,
      participants: game.participants.slice(0, 2),
      rounds: [{ index: 1, scores: bySeat({ p0: 30, p1: 20 }) }],
    };
    await renderApp(<ShareCard game={twoSeats} ranking={ranking(twoSeats)} titles={[]} />);

    let row = screen.getAllByText('Ana')[0]?.parent;
    while (row && !(StyleSheet.flatten(row.props.style)?.justifyContent === 'center' && hostChildren(row).length === 3)) row = row.parent;

    const [, , empty] = hostChildren(required(row, 'the row of steps'));
    expect(required(empty, 'the empty step').props['aria-hidden']).toBe(true);
    expect(within(required(empty, 'the empty step')).queryByText(/./, { includeHiddenElements: true })).not.toBeOnTheScreen();
  });

  it('writes the totals of a game of points as bare figures, on the steps and in the list', async () => {
    await renderApp(<ShareCard game={game} ranking={ranking(game)} titles={[]} />);

    for (const total of ['6 200', '4 100', '3 000', '900']) expect(screen.getByText(total)).toBeOnTheScreen();
    expect(screen.queryByText(fr.common.points(6200))).not.toBeOnTheScreen();
  });

  it('writes the ranking points of a finish order with their unit under the place of each step, and in the list', async () => {
    const ranked: FinishedGame = { ...game, rulesSnapshot: { ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false } };

    await renderApp(<ShareCard game={ranked} ranking={ranking(ranked)} titles={[]} />);

    for (const total of [6200, 4100, 3000, 900]) expect(screen.getByText(fr.common.points(total))).toBeOnTheScreen();
    expect(screen.queryByText('6 200')).not.toBeOnTheScreen();
  });

  it('writes a seat’s title under its name, above its step', async () => {
    const titles = [aTitle('p0', 'champion')];

    await renderApp(<ShareCard game={game} ranking={ranking(game)} titles={titles} />);

    expect(textsOfSeat('Ana')).toEqual(['Ana', fr.titles.names.champion, '1er', fr.format.score(6200)]);
  });

  it('writes a title under the name of a seat after the podium', async () => {
    const titles = [aTitle('p3', 'woodenSpoon')];

    await renderApp(<ShareCard game={game} ranking={ranking(game)} titles={titles} />);

    expect(textsOfSeat('Dan')).toEqual(['4e', 'Dan', fr.titles.names.woodenSpoon, '900']);
  });

  it('writes no title for a seat that earned none, on a step or in the list', async () => {
    const titles = [aTitle('p1', 'silver')];

    await renderApp(<ShareCard game={game} ranking={ranking(game)} titles={titles} />);

    expect(textsOfSeat('Ana')).toEqual(['Ana', '1er', fr.format.score(6200)]);
    expect(textsOfSeat('Dan')).toEqual(['4e', 'Dan', '900']);
    expect(screen.getAllByText(fr.titles.names.silver)).toHaveLength(1);
  });

  it('sets the title’s text size apart from the phone’s, on a step and in the list', async () => {
    const titles = [aTitle('p0', 'champion'), aTitle('p3', 'woodenSpoon')];

    await renderApp(<ShareCard game={game} ranking={ranking(game)} titles={titles} />);

    for (const id of ['champion', 'woodenSpoon'] as const) {
      expect(screen.getByText(fr.titles.names[id]).props.maxFontSizeMultiplier).toBe(1);
    }
  });

  it('sets the date, the names and the totals apart from the phone’s text size too', async () => {
    await renderApp(<ShareCard game={game} ranking={ranking(game)} titles={[]} />);

    const texts = [fr.format.shortDate(0), 'Ana', 'Dan', '6 200', '900'].flatMap((shown) => screen.getAllByText(shown));
    expect(texts.map((text) => text.props.maxFontSizeMultiplier)).toEqual(texts.map(() => 1));
  });

  it('writes the title of a finish order beside the points it writes with their unit', async () => {
    const ranked: FinishedGame = { ...game, rulesSnapshot: { ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false } };
    const titles = [aTitle('p0', 'champion'), aTitle('p3', 'woodenSpoon')];

    await renderApp(<ShareCard game={ranked} ranking={ranking(ranked)} titles={titles} />);

    expect(textsOfSeat('Ana')).toEqual(['Ana', fr.titles.names.champion, '1er', fr.common.points(6200)]);
    expect(textsOfSeat('Dan')).toEqual(['4e', 'Dan', fr.titles.names.woodenSpoon, fr.common.points(900)]);
  });
});
