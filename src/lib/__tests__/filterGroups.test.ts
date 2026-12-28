import { describe, expect, it } from '@jest/globals';
import type { FilterGroup } from '@/lib/filterGroups';
import { activeFilters } from '@/lib/filterGroups';

const tarot = { key: 'tarot', label: 'Tarot' };
const camille = { key: 'camille', label: 'Camille' };

function aGroup(key: 'game' | 'player', selected: FilterGroup<'game' | 'player'>['selected']): FilterGroup<'game' | 'player'> {
  return { key, label: key, allLabel: 'Tous', options: [tarot, camille], selected };
}

describe('activeFilters', () => {
  it.each([
    [
      tarot,
      camille,
      [
        { groupKey: 'game', label: 'Tarot' },
        { groupKey: 'player', label: 'Camille' },
      ],
    ],
    [undefined, camille, [{ groupKey: 'player', label: 'Camille' }]],
    [undefined, undefined, []],
  ])('names the choice made in each group that has one, in the order of the groups: %j, %j', (game, player, expected) => {
    expect(activeFilters([aGroup('game', game), aGroup('player', player)])).toEqual(expected);
  });

  it('names a choice the group no longer lists, so the filter can still be lifted', () => {
    const gone = { key: 'deleted', label: 'Joueur supprimé' };

    expect(activeFilters([aGroup('player', gone)])).toEqual([{ groupKey: 'player', label: 'Joueur supprimé' }]);
  });
});
