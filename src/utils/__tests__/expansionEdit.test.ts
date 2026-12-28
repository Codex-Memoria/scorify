import { describe, expect, it } from '@jest/globals';
import { sevenWondersDuel } from '@/catalog/games/7-wonders-duel.game';
import { harmonies } from '@/catalog/games/harmonies.game';
import type { CatalogExpansion } from '@/catalog/types';
import { MAX_SHEET_BOXES } from '@/domain/game/sheetLines';
import type { Rules } from '@/domain/game/types';
import { expansionEditsOf } from '@/utils/expansionEdit';
import { required } from '@/test/required';

/** The rules given back once the expansion `name` is chosen or not, from `from`. */
function chosen(from: Rules, expansions: readonly CatalogExpansion[], name: string, isPlayed: boolean): Rules {
  const changes: Rules[] = [];
  const edits = expansionEditsOf(from, expansions, (change) => changes.push(change(from)));
  required(
    edits.find((edit) => edit.name.en === name),
    'the choice'
  ).choose(isPlayed);

  return required(changes[0], 'the rules');
}

describe('the expansions of Harmonies', () => {
  const { rules, expansions = [] } = harmonies;

  it('adds the lines of Crescendo after the game’s own, and takes them off again', () => {
    const played = chosen(rules, expansions, 'Crescendo', true);

    expect(played.sheetLines).toEqual([...(rules.sheetLines ?? []), ...expansions.flatMap(({ lines }) => lines)]);
    expect(expansionEditsOf(played, expansions, () => {})).toMatchObject([{ name: { en: 'Crescendo' }, isPlayed: true }]);
    expect(chosen(played, expansions, 'Crescendo', false)).toEqual(rules);
  });

  it.each([
    ['a game that enters one total', { ...rules, sheetLines: [] }],
    ['a sheet the player filled up', { ...rules, sheetLines: [{ id: 'custom-1', name: 'L', boxes: MAX_SHEET_BOXES }] }],
  ])('offers nothing for %s', (_name, own) => {
    expect(expansionEditsOf(own, expansions, () => {})).toEqual([]);
  });
});

describe('the expansions of 7 Wonders Duel', () => {
  const { rules, expansions = [] } = sevenWondersDuel;
  const choose = (from: Rules, name: string, isPlayed: boolean) => chosen(from, expansions, name, isPlayed);
  const idsOf = ({ sheetLines = [] }: Rules) => sheetLines.map(({ id }) => id);
  const pantheon = choose(rules, 'Pantheon', true);
  const both = choose(pantheon, 'Agora', true);

  it('puts the lines of Pantheon where the guilds were, and the guilds back once it is not played', () => {
    expect(idsOf(pantheon)).toEqual([
      'civic',
      'science',
      'commercial',
      'grandTemples',
      'divinities',
      'wonders',
      'progressTokens',
      'coins',
      'military',
    ]);
    expect(choose(pantheon, 'Pantheon', false)).toEqual(rules);
  });

  it('plays both together, whichever is chosen first, and drops one without the other', () => {
    expect(idsOf(both)).toEqual([...idsOf(pantheon), 'senate']);
    expect(choose(choose(rules, 'Agora', true), 'Pantheon', true)).toEqual(both);
    expect(choose(both, 'Agora', false)).toEqual(pantheon);
    expect(idsOf(choose(both, 'Pantheon', false))).toEqual([...idsOf(rules), 'senate']);
  });

  it('changes nothing when the choice is already made', () => {
    expect(choose(both, 'Pantheon', true)).toEqual(both);
    expect(choose(rules, 'Agora', false)).toEqual(rules);
  });
});
