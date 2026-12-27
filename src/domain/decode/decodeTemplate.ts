import { rulesIn } from './decodeRules';
import { decoded, field, optional, readMoment, readString, recordOf } from './reader';
import type { Decoded } from './reader';
import { toTemplateId } from '@/domain/game/ids';
import type { GameTemplate } from '@/domain/game/types';

/** A saved game rebuilt from its known fields, or the refusal. */
export const decodeTemplate = (v: unknown): Decoded<GameTemplate> => decoded(templateOf, v);

/** A saved game rebuilt from its known fields; throws the refusal, for a record that encloses it. */
export function templateOf(v: unknown): GameTemplate {
  return recordOf(v, (t) => ({
    ...rulesIn(t),
    id: field(t, 'id', (id) => toTemplateId(readString(id))),
    name: field(t, 'name', readString),
    createdAt: field(t, 'createdAt', readMoment),
    ...optional(t, 'catalogId', readString),
  }));
}
