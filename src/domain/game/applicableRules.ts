import type { Traits } from './calculators';
import { traitsOf } from './calculators';
import { canChooseTargetEnd } from './targetEnd';
import type { Rules } from './types';

/** Whether a game with these rules and the traits of its calculator keeps the field. */
type Keeps = (rules: Readonly<Rules>, traits: Traits) => boolean;

const always: Keeps = () => true;

/**
 * Every field of `Rules` and when a game keeps it, so a field added to `Rules` without a line here fails
 * to compile. Teams and dealer are `always`: every calculator reads them.
 */
const KEEPS: Readonly<Record<keyof Rules, Keeps>> = {
  winCondition: always,
  targetScore: always,
  onTarget: (rules) => canChooseTargetEnd(rules),
  maxRounds: (_rules, { roundLimit }) => roundLimit,
  roundTotal: always,
  teamPlay: always,
  teamCount: always,
  calculator: always,
  belote: (_rules, { variants }) => variants === 'belote',
  coinche: (_rules, { variants }) => variants === 'coinche',
  hearts: (_rules, { variants }) => variants === 'hearts',
  manille: (_rules, { variants }) => variants === 'manille',
  klaverjas: (_rules, { variants }) => variants === 'klaverjas',
  skat: (_rules, { variants }) => variants === 'skat',
  doppelkopf: (_rules, { variants }) => variants === 'doppelkopf',
  molkky: (_rules, { variants }) => variants === 'molkky',
  darts: (_rules, { variants }) => variants === 'darts',
  babyfoot: (_rules, { variants }) => variants === 'babyfoot',
  rotatingDealer: always,
  finalScoring: always,
  sheetLines: (rules) => rules.finalScoring === true,
  allowNegative: always,
  floorAtZero: (_rules, { floorsTotals }) => floorsTotals,
  scoreStep: always,
  quickButtons: always,
  minPlayers: always,
  maxPlayers: always,
};

/**
 * `rules` without the fields their calculator never reads: a target end without a target or of a game
 * that cannot choose it, the floor on totals, the round limit of a game without rounds to count, the
 * variants of another calculator. A record that holds more than rules, a saved game, keeps the rest.
 */
export function applicableRules<R extends Rules>(rules: Readonly<R>): R {
  const asRules: Readonly<Rules> = rules;
  const traits = traitsOf(asRules);
  const keeps = ([field]: readonly [string, unknown]): boolean => !isRulesField(field) || KEEPS[field](asRules, traits);
  // Only optional fields can be dropped, so what is left still holds every field `R` requires.
  return Object.fromEntries(Object.entries(rules).filter(keeps)) as R;
}

const isRulesField = (field: string): field is keyof Rules => Object.hasOwn(KEEPS, field);
