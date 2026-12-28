import { sameName } from '@/domain/game/playerNames';

/** The names of the trial game's other seats: two registered players and a guest. */
export interface TrialCast {
  readonly first: string;
  readonly second: string;
  readonly guest: string;
}

/** The names the trial game wants. */
const WANTED: Readonly<TrialCast> = { first: 'Alice', second: 'Bob', guest: 'Eve' };

/**
 * The classic characters of cryptography, in their order, the same in every language: the ones other than the three
 * wanted names stand in for a name a real player already has.
 */
const SERIES: readonly string[] = [
  'Alice',
  'Bob',
  'Carol',
  'Dave',
  'Eve',
  'Frank',
  'Grace',
  'Heidi',
  'Ivan',
  'Judy',
  'Mallory',
  'Niaj',
  'Olivia',
  'Peggy',
  'Rupert',
  'Sybil',
  'Trent',
  'Victor',
  'Walter',
];

/**
 * The names of the trial game's seats: Alice, Bob and, as a guest, Eve. One a registered player already has, whatever its
 * case, is replaced by the first name of the series that nobody has and the others do not want.
 * @param taken - the names of the registered players.
 * @throws Error when the series has no name left, which no one registers that many players to reach.
 */
export function trialCast(taken: readonly string[]): TrialCast {
  const given: string[] = [];
  const isFree = (name: string): boolean => !taken.some((other) => sameName(other, name)) && !given.includes(name);
  const give = (wanted: string): string => {
    const wantedNames = Object.values(WANTED);
    const name = isFree(wanted) ? wanted : SERIES.find((next) => isFree(next) && !wantedNames.includes(next));
    if (name === undefined) throw new Error('The trial game has no free name left in its series');
    given.push(name);
    return name;
  };
  return { first: give(WANTED.first), second: give(WANTED.second), guest: give(WANTED.guest) };
}
