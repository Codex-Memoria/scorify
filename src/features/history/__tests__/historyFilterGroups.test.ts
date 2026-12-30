import { describe, expect, it } from '@jest/globals';
import { toPlayerId } from '@/domain/game/ids';
import type { Player } from '@/domain/game/types';
import type { HistoryFilter, HistoryGameChoice } from '@/features/history/utils/historyFilter';
import { NO_FILTER } from '@/features/history/utils/historyFilter';
import type { HistoryGroupKey } from '@/features/history/utils/historyFilterGroups';
import { chooseHistoryFilter, historyFilterGroups } from '@/features/history/utils/historyFilterGroups';
import fr from '@/i18n/fr';
import { activeFilters } from '@/lib/filterGroups';

const camille: Player = { id: toPlayerId('camille'), name: 'Camille', avatar: 'superhero', createdAt: 0 };
const dan: Player = { id: toPlayerId('dan'), name: 'Dan', avatar: 'superhero', createdAt: 0 };

const skyjo: HistoryGameChoice = { gameKey: 'catalog:skyjo', name: 'Skyjo' };
const uno: HistoryGameChoice = { gameKey: 'name:Uno', name: 'Uno' };
const tarotChoice: HistoryGameChoice = { gameKey: 'name:Tarot', name: 'Tarot' };
const choices = [skyjo, uno, tarotChoice];

const keysOf = (groups: ReturnType<typeof historyFilterGroups>): string[] => groups.map((group) => group.key);

describe('historyFilterGroups', () => {
  it('offers the game and the player only when there are two to tell apart', () => {
    expect(keysOf(historyFilterGroups(fr, NO_FILTER, { games: [skyjo], players: [camille] }))).toEqual(['period']);
    expect(keysOf(historyFilterGroups(fr, NO_FILTER, { games: [skyjo, uno], players: [camille, dan] }))).toEqual(['period', 'game', 'player']);
  });

  it('keeps the group of a filter in force, so it can be lifted, whatever the choices left', () => {
    const filter = { period: 'all', game: skyjo, playerId: camille.id } as const;

    const groups = historyFilterGroups(fr, filter, { games: [], players: [camille] });

    expect(keysOf(groups)).toEqual(['period', 'game', 'player']);
    expect(activeFilters(groups)).toEqual([
      { groupKey: 'game', label: 'Skyjo' },
      { groupKey: 'player', label: 'Camille' },
    ]);
  });

  it('names the game in force by the name its choice has now', () => {
    const filter = { period: 'all', game: skyjo } as const;

    const groups = historyFilterGroups(fr, filter, { games: [{ ...skyjo, name: 'Skyjo du soir' }, uno], players: [] });

    expect(activeFilters(groups)).toEqual([{ groupKey: 'game', label: 'Skyjo du soir' }]);
  });

  it('names a player who was deleted as such', () => {
    const groups = historyFilterGroups(fr, { period: 'all', playerId: toPlayerId('gone') }, { games: [], players: [] });

    expect(activeFilters(groups)).toEqual([{ groupKey: 'player', label: fr.common.deletedPlayer }]);
  });
});

describe('chooseHistoryFilter', () => {
  it('lifts the filter of the group only', () => {
    const filter = { period: 'year', game: tarotChoice, playerId: dan.id } as const;

    const lifted = (group: HistoryGroupKey): HistoryFilter => chooseHistoryFilter(filter, { group, optionKey: undefined }, choices);

    expect(lifted('period')).toEqual({ period: 'all', game: tarotChoice, playerId: dan.id });
    expect(lifted('game')).toEqual({ period: 'year', game: undefined, playerId: dan.id });
    expect(lifted('player')).toEqual({ period: 'year', game: tarotChoice, playerId: undefined });
  });
});
