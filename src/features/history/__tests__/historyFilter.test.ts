import { describe, expect, it } from '@jest/globals';
import { finishGame } from '@/domain/game/lifecycle';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { PlayerId } from '@/domain/game/ids';
import { toGameId, toParticipantId, toPlayerId, toTemplateId } from '@/domain/game/ids';
import { playedGameKey } from '@/domain/game/playedGameKey';
import type { FinishedGame, Game, Participant, RunningGame } from '@/domain/game/types';
import type { HistoryGameChoice } from '@/features/history/utils/historyFilter';
import { filterGames, historyChoices, isFiltering, NO_FILTER } from '@/features/history/utils/historyFilter';

const ana = toPlayerId('ana');
const ben = toPlayerId('ben');
/** 15 October 2026 at noon, local time: the history is read then. */
const NOW_MS = new Date(2026, 9, 15, 12).getTime();

const solo = (playerId: PlayerId, color: number): Participant => ({ id: toParticipantId(playerId), playerId, color });

function aRunningGame(id: string, name: string, startedAt: Date, participants: readonly Participant[] = [solo(ana, 0)]): RunningGame {
  return {
    id: toGameId(id),
    templateId: toTemplateId('saved'),
    name,
    rulesSnapshot: QUICK_RULES,
    participants: [...participants],
    rounds: [],
    status: 'running',
    startedAt: startedAt.getTime(),
  };
}

function aFinishedGame(id: string, name: string, endedAt: Date, participants: readonly Participant[] = [solo(ana, 0)]): FinishedGame {
  return finishGame(aRunningGame(id, name, new Date(0), participants), 'manual', endedAt.getTime());
}

const idsOf = (games: readonly Game[]): string[] => games.map((g) => g.id);

/** The game of a catalogue entry, whatever name it was played under. */
const fromCatalog = <G extends Game>(game: G, catalogId: string): G => ({ ...game, catalogId });

/** The choice of the games told by their name, as the games without a catalogue entry are. */
const namedChoice = (name: string): HistoryGameChoice => ({ gameKey: playedGameKey({ templateId: toTemplateId('saved'), name }), name });

/** The choice of the games of a catalogue entry, under the name of its newest game. */
const catalogChoice = (catalogId: string, name: string): HistoryGameChoice => ({
  gameKey: playedGameKey({ templateId: toTemplateId('saved'), catalogId, name }),
  name,
});

describe('isFiltering', () => {
  it('is false for the filter that keeps every game', () => {
    expect(isFiltering(NO_FILTER)).toBe(false);
  });

  it.each([{ period: 'month' }, { period: 'all', game: namedChoice('Uno') }, { period: 'all', playerId: ben }] as const)(
    'is true once %j narrows the games',
    (filter) => {
      expect(isFiltering(filter)).toBe(true);
    }
  );
});

describe('filterGames', () => {
  const firstOfMonth = aFinishedGame('first', 'Uno', new Date(2026, 9, 1, 0, 0));
  const lastMonth = aFinishedGame('september', 'Uno', new Date(2026, 8, 30, 23, 59));
  const lastYear = aFinishedGame('2025', 'Uno', new Date(2025, 9, 15));

  it('keeps every game without a filter', () => {
    expect(idsOf(filterGames([firstOfMonth, lastMonth, lastYear], NO_FILTER, NOW_MS))).toEqual(['first', 'september', '2025']);
  });

  it('keeps the games ended this month, from its first minute', () => {
    expect(idsOf(filterGames([firstOfMonth, lastMonth, lastYear], { period: 'month' }, NOW_MS))).toEqual(['first']);
  });

  it('keeps the games ended this year, leaving the same month of last year out', () => {
    expect(idsOf(filterGames([firstOfMonth, lastMonth, lastYear], { period: 'year' }, NOW_MS))).toEqual(['first', 'september']);
  });

  it('keeps the games of one name, when they come from no catalogue entry', () => {
    const skyjo = aFinishedGame('skyjo', 'Skyjo', new Date(2026, 9, 2));

    expect(idsOf(filterGames([firstOfMonth, skyjo], { period: 'all', game: namedChoice('Skyjo') }, NOW_MS))).toEqual(['skyjo']);
  });

  it('keeps the games of one catalogue entry under every name they were played under', () => {
    const belote = fromCatalog(aFinishedGame('belote', 'Belote', new Date(2026, 9, 2)), 'belote');
    const renamed = fromCatalog(aFinishedGame('renamed', 'Belote du jeudi', new Date(2026, 9, 3)), 'belote');

    const kept = filterGames([firstOfMonth, belote, renamed], { period: 'all', game: catalogChoice('belote', 'Belote du jeudi') }, NOW_MS);

    expect(idsOf(kept)).toEqual(['belote', 'renamed']);
  });

  it('leaves out a game without a catalogue entry that is named like the id of one', () => {
    const entry = fromCatalog(aFinishedGame('entry', 'belote', new Date(2026, 9, 2)), 'belote');
    const handMade = aFinishedGame('hand-made', 'belote', new Date(2026, 9, 3));

    expect(idsOf(filterGames([entry, handMade], { period: 'all', game: catalogChoice('belote', 'belote') }, NOW_MS))).toEqual(['entry']);
    expect(idsOf(filterGames([entry, handMade], { period: 'all', game: namedChoice('belote') }, NOW_MS))).toEqual(['hand-made']);
  });

  it('keeps the games of a player, alone or in a team', () => {
    const team: Participant = { id: toParticipantId('t'), color: 1, members: [{ playerId: ben }, { guestName: 'Max' }] };
    const inTeam = aFinishedGame('team', 'Belote', new Date(2026, 9, 3), [solo(ana, 0), team]);

    expect(idsOf(filterGames([firstOfMonth, inTeam], { period: 'all', playerId: ben }, NOW_MS))).toEqual(['team']);
  });

  it('combines the period, the game and the player', () => {
    const benUno = aFinishedGame('ben-uno', 'Uno', new Date(2026, 9, 4), [solo(ben, 0)]);
    const benSkyjo = aFinishedGame('ben-skyjo', 'Skyjo', new Date(2026, 9, 5), [solo(ben, 0)]);
    const oldBenUno = aFinishedGame('old', 'Uno', new Date(2026, 5, 5), [solo(ben, 0)]);

    const kept = filterGames([firstOfMonth, benUno, benSkyjo, oldBenUno], { period: 'month', game: namedChoice('Uno'), playerId: ben }, NOW_MS);

    expect(idsOf(kept)).toEqual(['ben-uno']);
  });

  describe('for games in progress', () => {
    const thisMonth = aRunningGame('now', 'Uno', new Date(2026, 9, 10));
    const lastMonth = aRunningGame('september', 'Uno', new Date(2026, 8, 30, 23, 59));
    const lastYear = aRunningGame('2025', 'Uno', new Date(2025, 9, 15));

    it('dates a game by its start, having no end', () => {
      expect(idsOf(filterGames([thisMonth, lastMonth, lastYear], { period: 'month' }, NOW_MS))).toEqual(['now']);
      expect(idsOf(filterGames([thisMonth, lastMonth, lastYear], { period: 'year' }, NOW_MS))).toEqual(['now', 'september']);
    });

    it('keeps the games of one name', () => {
      const skyjo = aRunningGame('skyjo', 'Skyjo', new Date(2026, 9, 11));

      expect(idsOf(filterGames([thisMonth, skyjo], { period: 'all', game: namedChoice('Skyjo') }, NOW_MS))).toEqual(['skyjo']);
    });

    it('keeps the games of a player, alone or in a team', () => {
      const team: Participant = { id: toParticipantId('t'), color: 1, members: [{ playerId: ben }, { guestName: 'Max' }] };
      const inTeam = aRunningGame('team', 'Belote', new Date(2026, 9, 12), [solo(ana, 0), team]);

      expect(idsOf(filterGames([thisMonth, inTeam], { period: 'all', playerId: ben }, NOW_MS))).toEqual(['team']);
    });

    it('filters running and finished games by the same rules', () => {
      const games = [thisMonth, aFinishedGame('done-now', 'Uno', new Date(2026, 9, 1)), aFinishedGame('done-old', 'Uno', new Date(2025, 0, 1))];

      expect(idsOf(filterGames(games, { period: 'year' }, NOW_MS))).toEqual(['now', 'done-now']);
    });
  });
});

describe('historyChoices', () => {
  it('offers the game names and the registered players, most played first', () => {
    const games = [
      aFinishedGame('1', 'Uno', new Date(2026, 9, 1), [solo(ana, 0)]),
      aFinishedGame('2', 'Skyjo', new Date(2026, 9, 2), [solo(ben, 0)]),
      aFinishedGame('3', 'Skyjo', new Date(2026, 9, 3), [solo(ben, 0), { id: toParticipantId('g'), guestName: 'Max', color: 1 }]),
    ];

    expect(historyChoices(games)).toEqual({ games: [namedChoice('Skyjo'), namedChoice('Uno')], playerIds: [ben, ana] });
  });

  it('offers the games and players of games in progress too', () => {
    const games = [aFinishedGame('1', 'Uno', new Date(2026, 9, 1), [solo(ana, 0)]), aRunningGame('2', 'Skyjo', new Date(2026, 9, 2), [solo(ben, 0)])];

    expect(historyChoices(games)).toEqual({ games: [namedChoice('Uno'), namedChoice('Skyjo')], playerIds: [ana, ben] });
  });

  it('offers the games of one catalogue entry as one choice, under the name of the newest, the games coming newest first', () => {
    const games = [
      fromCatalog(aFinishedGame('new', 'Belote du jeudi', new Date(2026, 9, 3)), 'belote'),
      fromCatalog(aFinishedGame('old', 'Belote', new Date(2026, 9, 1)), 'belote'),
    ];

    expect(historyChoices(games).games).toEqual([catalogChoice('belote', 'Belote du jeudi')]);
  });

  it('offers a game named like the id of a catalogue entry apart from that entry', () => {
    const games = [
      fromCatalog(aFinishedGame('entry', 'belote', new Date(2026, 9, 2)), 'belote'),
      aFinishedGame('hand-made', 'belote', new Date(2026, 9, 1)),
    ];

    expect(historyChoices(games).games).toEqual([catalogChoice('belote', 'belote'), namedChoice('belote')]);
  });

  it('offers the games without a catalogue entry and with one name as one choice', () => {
    const games = [aFinishedGame('1', 'Uno', new Date(2026, 9, 2)), aFinishedGame('2', 'Uno', new Date(2026, 9, 1))];

    expect(historyChoices(games).games).toEqual([namedChoice('Uno')]);
  });

  it('counts the games of a catalogue entry under all their names to order its choice', () => {
    const games = [
      aFinishedGame('uno', 'Uno', new Date(2026, 9, 4)),
      fromCatalog(aFinishedGame('a', 'Belote', new Date(2026, 9, 3)), 'belote'),
      fromCatalog(aFinishedGame('b', 'Belote du jeudi', new Date(2026, 9, 2)), 'belote'),
    ];

    expect(historyChoices(games).games).toEqual([catalogChoice('belote', 'Belote'), namedChoice('Uno')]);
  });
});
