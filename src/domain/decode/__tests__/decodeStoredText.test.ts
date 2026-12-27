import { describe, expect, it } from '@jest/globals';
import type { Decoded } from '@/domain/decode/reader';
import { decodeBabyfootDraft, decodeFinishOrder, decodeMatchDraft, decodeTypedRound } from '@/domain/decode/decodeDrafts';
import { toParticipantId } from '@/domain/game/ids';

const ids = [toParticipantId('a'), toParticipantId('b')];

describe('decoders of stored text', () => {
  it.each<[string, string, (raw: string) => Decoded<unknown>]>([
    ['a match draft', 'Match draft is not JSON', (raw) => decodeMatchDraft(raw, ids)],
    ['a finish order', 'Finish order is not JSON', (raw) => decodeFinishOrder(raw, ids)],
    ['a typed round', 'Typed round is not JSON', (raw) => decodeTypedRound(raw, ids)],
    ['a baby-foot draft', 'Baby-foot draft is not JSON', (raw) => decodeBabyfootDraft(raw, ids)],
  ])('names %s that is not JSON and keeps the parser error as its cause', (_, message, decode) => {
    expect(decode('{')).toEqual({ ok: false, error: expect.objectContaining({ message, cause: expect.any(SyntaxError) }) });
  });
});
