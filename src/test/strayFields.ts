import { RESTRICTED_FIELDS } from '@/domain/game/applicableRules';
import type { Calculator, Rules } from '@/domain/game/types';

/** A rules field only some calculators read; every other field is read whatever the calculator. */
type RestrictedField = keyof Rules;

/** The sheets whose round limit is read: a finish order ends with its one round, a darts round is a visit (checkEnd). */
const ROUND_LIMIT: readonly RestrictedField[] = ['maxRounds'];

/**
 * The restricted fields each calculator's readers look at, written from the readers: targetEndOf and
 * addToTotal for free entry, checkEnd for the round limit, the scoring of each sheet for its variants.
 */
const READ_BY: Readonly<Record<Calculator | 'free', readonly RestrictedField[]>> = {
  free: ['onTarget', 'floorAtZero', 'maxRounds'],
  tarot: ROUND_LIMIT,
  belote: [...ROUND_LIMIT, 'belote'],
  coinche: [...ROUND_LIMIT, 'coinche'],
  milleBornes: ROUND_LIMIT,
  uno: ROUND_LIMIT,
  skyjo: ROUND_LIMIT,
  hearts: [...ROUND_LIMIT, 'hearts'],
  manille: ROUND_LIMIT,
  unoFlip: ROUND_LIMIT,
  yams: ROUND_LIMIT,
  wins: ROUND_LIMIT,
  finishOrder: [],
  petanque: ROUND_LIMIT,
  palet: ROUND_LIMIT,
  babyfoot: [...ROUND_LIMIT, 'babyfoot'],
  pingPong: ROUND_LIMIT,
  perPoint: [],
  molkky: [...ROUND_LIMIT, 'molkky'],
  darts: ['darts'],
};

/** Restricted by another rule than the calculator, so every calculator reads it: the sheet's lines, of a game scored at the end. */
const READ_BY_ALL: readonly RestrictedField[] = ['sheetLines'];

/** The restricted fields some calculator reads, as the matrix lists them. */
export const FIELDS_IN_MATRIX: readonly RestrictedField[] = [...new Set([...Object.values(READ_BY).flat(), ...READ_BY_ALL])];

/** The restricted fields `calculator` reads (free entry when undefined). */
export function fieldsRead(calculator: Calculator | undefined): readonly RestrictedField[] {
  return [...READ_BY[calculator ?? 'free'], ...READ_BY_ALL];
}

/**
 * The fields `rules` holds that no reader looks at: the ones its calculator does not read, a target end
 * without a target, lines without a final sheet.
 */
export function strayFields(rules: Readonly<Rules>): string[] {
  const read = fieldsRead(rules.calculator);
  const stray: string[] = RESTRICTED_FIELDS.filter((field) => rules[field] !== undefined && !read.includes(field));
  if (rules.onTarget !== undefined && rules.targetScore === undefined) stray.push('onTarget without a target');
  if (rules.sheetLines !== undefined && !rules.finalScoring) stray.push('sheetLines without a final sheet');
  return stray;
}
