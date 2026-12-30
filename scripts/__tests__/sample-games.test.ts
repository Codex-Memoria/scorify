import { expect, it } from '@jest/globals';
import { decodeGame } from '@/domain/decode/decodeGame';
import { decodePlayer } from '@/domain/decode/decodePlayer';
import { decodeTemplate } from '@/domain/decode/decodeTemplate';
import { sampleRecords } from '../sample-games';

it('gives records the app reads', () => {
  const { players, templates, games } = sampleRecords(Date.UTC(2026, 0, 31));
  const read = [...players.map(decodePlayer), ...templates.map(decodeTemplate), ...games.map(decodeGame)];

  expect(read.filter(({ ok }) => !ok)).toEqual([]);
});
