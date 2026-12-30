import { describe, expect, it } from '@jest/globals';
import { screen, within } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import type { Title } from '@/domain/awards/awardTitles';
import fr from '@/i18n/fr';
import { required } from '@/test/required';
import { ShareCard } from '@/features/play/components/ShareCard';
import { QUICK_RULES, ranking } from '@/domain/game/scoring';
import type { FinishedGame } from '@/domain/game/types';
import { renderApp } from '@/test/render';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import { bySeat } from '@/test/seats';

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
  it('writes the title of a finish order beside the points it writes with their unit', async () => {
    const ranked: FinishedGame = { ...game, rulesSnapshot: { ...QUICK_RULES, calculator: 'finishOrder', allowNegative: false } };
    const titles = [aTitle('p0', 'champion'), aTitle('p3', 'woodenSpoon')];

    await renderApp(<ShareCard game={ranked} ranking={ranking(ranked)} titles={titles} />);

    expect(textsOfSeat('Ana')).toEqual(['Ana', fr.titles.names.champion, '1er', fr.common.points(6200)]);
    expect(textsOfSeat('Dan')).toEqual(['4e', 'Dan', fr.titles.names.woodenSpoon, fr.common.points(900)]);
  });
});
