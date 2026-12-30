import { expect, it } from '@jest/globals';
import { decodeTypedRound } from '@/domain/decode/decodeDrafts';
import { decodeGame } from '@/domain/decode/decodeGame';
import { decodePlayer } from '@/domain/decode/decodePlayer';
import { decodeTemplate } from '@/domain/decode/decodeTemplate';
import { sampleRecords } from '../sample-games';

it('gives records the app reads', () => {
  const { players, templates, games, typedRounds } = sampleRecords('fr', Date.UTC(2026, 0, 31));
  const readGames = games.map(decodeGame);
  const typed = readGames.flatMap((game) => {
    const round = game.ok && typedRounds[game.value.id];
    return round
      ? [
          decodeTypedRound(
            JSON.stringify(round),
            game.value.participants.map(({ id }) => id)
          ),
        ]
      : [];
  });
  const read = [...players.map(decodePlayer), ...templates.map(decodeTemplate), ...readGames, ...typed];

  expect(typed).toHaveLength(1);
  expect(read.filter(({ ok }) => !ok)).toEqual([]);
});
