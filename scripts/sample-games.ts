import type { YamsBox } from '@/domain/game/types';
import type { Locale } from '@/lib/format';

/** The players and the games shown in the store captures: invented, and dated from the day they are asked for. */

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;

const KINDS = ['skyjo', 'belote', 'papayoo', 'yams'] as const;

type GameKind = (typeof KINDS)[number];

/** A game to show, with one line of scores per seat and one column per round. */
interface SampleGame {
  readonly id: string;
  readonly kind: GameKind;
  readonly startedAgoMs: number;
  /** Absent while the game is running. */
  readonly end?: { readonly reason: 'target' | 'maxRounds'; readonly afterMs: number };
  readonly scores: readonly (readonly number[])[];
  /** At Yams, the box each score was written in. */
  readonly boxes?: readonly (readonly YamsBox[])[];
}

/** The records as the app stores them, for its own reader to check. */
interface SampleRecords {
  readonly players: readonly { readonly id: string; readonly name: string; readonly avatar: string; readonly createdAt: number }[];
  readonly templates: readonly { readonly id: string }[];
  readonly games: readonly { readonly id: string; readonly status: 'running' | 'finished'; readonly startedAt: number }[];
  /** The round being typed, by game. */
  readonly typedRounds: Readonly<Record<string, { readonly roundNumber: number }>>;
}

const PLAYERS = [
  { id: 'p-lea', name: 'Léa', avatar: 'fox', color: 2 },
  { id: 'p-tom', name: 'Tom', avatar: 'rocket', color: 6 },
  { id: 'p-ines', name: 'Inès', avatar: 'dino', color: 1 },
  { id: 'p-hugo', name: 'Hugo', avatar: 'wizard', color: 3 },
];

const SCORING = { allowNegative: false, scoreStep: 1, quickButtons: false, rotatingDealer: true };
const RULES = {
  skyjo: {
    ...SCORING,
    winCondition: 'lowest',
    allowNegative: true,
    targetScore: 100,
    minPlayers: 2,
    maxPlayers: 8,
    calculator: 'skyjo',
  },
  belote: {
    ...SCORING,
    winCondition: 'highest',
    scoreStep: 10,
    targetScore: 1000,
    roundTotal: 162,
    teamPlay: true,
    minPlayers: 4,
    maxPlayers: 4,
    calculator: 'belote',
  },
  papayoo: { ...SCORING, winCondition: 'lowest', maxRounds: 5, roundTotal: 250, minPlayers: 3, maxPlayers: 8 },
  yams: { ...SCORING, winCondition: 'highest', rotatingDealer: false, maxRounds: 13, minPlayers: 1, maxPlayers: 8, calculator: 'yams' },
};

/** The names the app gives the games when they are added: only the dice game changes with the language. */
function nameOf(kind: GameKind, locale: Locale): string {
  if (kind !== 'yams') return { skyjo: 'Skyjo', belote: 'Belote', papayoo: 'Papayoo' }[kind];
  if (locale === 'fr') return 'Yams';

  return locale === 'de' ? 'Kniffel' : 'Yahtzee';
}

/** From the latest: every player wins some of them. */
const GAMES: readonly SampleGame[] = [
  {
    id: 'running',
    kind: 'papayoo',
    startedAgoMs: 26 * MINUTE_MS,
    scores: [
      [35, 88, 41],
      [92, 20, 63],
      [48, 67, 110],
      [75, 75, 36],
    ],
  },
  {
    id: 'dice',
    kind: 'yams',
    startedAgoMs: 41 * MINUTE_MS,
    scores: [
      [9, 22, 25, 18, 6, 30, 24, 2],
      [15, 30, 22, 8, 19, 0, 6, 24],
      [12, 40, 12, 21, 3, 25, 20, 17],
      [24, 12, 50, 8, 0, 10, 18, 4],
    ],
    boxes: [
      ['threes', 'chance', 'fullHouse', 'sixes', 'twos', 'smallStraight', 'threeKind', 'ones'],
      ['fives', 'smallStraight', 'fourKind', 'twos', 'chance', 'yams', 'threes', 'sixes'],
      ['sixes', 'largeStraight', 'fours', 'threeKind', 'ones', 'fullHouse', 'fives', 'chance'],
      ['chance', 'threes', 'yams', 'fours', 'fullHouse', 'fives', 'threeKind', 'twos'],
    ],
  },
  {
    id: 'finished',
    kind: 'skyjo',
    startedAgoMs: DAY_MS + 2 * 60 * MINUTE_MS,
    end: { reason: 'target', afterMs: 38 * MINUTE_MS },
    scores: [
      [5, 21, 7, 16, 10, 4, 12],
      [17, 9, 24, 12, 8, 15, 19],
      [8, 14, 3, -1, 11, 6, 2],
      [13, 6, 11, 9, 18, 14, 8],
    ],
  },
  {
    id: 'belote-1',
    kind: 'belote',
    startedAgoMs: 3 * DAY_MS,
    end: { reason: 'target', afterMs: 52 * MINUTE_MS },
    scores: [
      [162, 90, 0, 102, 95, 162, 71, 130, 112, 98],
      [0, 72, 162, 60, 67, 0, 91, 32, 50, 64],
    ],
  },
  {
    id: 'papayoo-1',
    kind: 'papayoo',
    startedAgoMs: 6 * DAY_MS,
    end: { reason: 'maxRounds', afterMs: 34 * MINUTE_MS },
    scores: [
      [60, 105, 90, 44, 99],
      [95, 63, 22, 110, 71],
      [55, 70, 50, 65, 60],
      [40, 12, 88, 31, 20],
    ],
  },
  {
    id: 'skyjo-1',
    kind: 'skyjo',
    startedAgoMs: 9 * DAY_MS,
    end: { reason: 'target', afterMs: 31 * MINUTE_MS },
    scores: [
      [4, 12, 9, -2, 15, 7],
      [11, 8, 19, 14, 6, 13],
      [16, 5, 12, 21, 9, 17],
      [23, 14, 10, 18, 20, 22],
    ],
  },
  {
    id: 'belote-2',
    kind: 'belote',
    startedAgoMs: 12 * DAY_MS,
    end: { reason: 'target', afterMs: 57 * MINUTE_MS },
    scores: [
      [62, 0, 98, 70, 0, 104, 58, 0, 84, 66],
      [100, 162, 64, 92, 162, 58, 104, 162, 78, 96],
    ],
  },
  {
    id: 'papayoo-2',
    kind: 'papayoo',
    startedAgoMs: 15 * DAY_MS,
    end: { reason: 'maxRounds', afterMs: 36 * MINUTE_MS },
    scores: [
      [28, 47, 15, 66, 39],
      [72, 58, 101, 20, 83],
      [110, 45, 64, 92, 50],
      [40, 100, 70, 72, 78],
    ],
  },
  {
    id: 'skyjo-2',
    kind: 'skyjo',
    startedAgoMs: 20 * DAY_MS,
    end: { reason: 'target', afterMs: 33 * MINUTE_MS },
    scores: [
      [15, 9, 22, 7, 18, 31],
      [6, 3, 14, -4, 12, 10],
      [19, 12, 8, 16, 5, 11],
      [10, 20, 6, 13, 24, 9],
    ],
  },
];

/** The fourth round of the running game: its last score is left for the app to deduce from the 250 points of a round. */
const TYPED_ROUND = {
  roundNumber: 4,
  editing: false,
  values: { 'running-s0': '72', 'running-s1': '28', 'running-s2': '54', 'running-s3': '0' },
  entered: ['running-s0', 'running-s1', 'running-s2'],
};

/** The seats of a game in the order of play; in teams, the first two players against the last two. */
function seatsOf(gameId: string, inTeams: boolean): readonly { readonly id: string; readonly color: number }[] {
  if (!inTeams) return PLAYERS.map(({ id, color }, i) => ({ id: `${gameId}-s${i}`, color, playerId: id }));

  return [PLAYERS.slice(0, 2), PLAYERS.slice(2)].map((pair, i) => ({
    id: `${gameId}-s${i}`,
    color: i,
    members: pair.map(({ id }) => ({ playerId: id })),
  }));
}

/** The record of a game that started some time before `nowMs`. */
function storedGame({ id, kind, startedAgoMs, end, scores, boxes }: SampleGame, name: string, nowMs: number): SampleRecords['games'][number] {
  const seats = seatsOf(id, kind === 'belote');
  const startedAt = nowMs - startedAgoMs;
  const game = {
    id,
    templateId: `t-${kind}`,
    catalogId: kind,
    name,
    rulesSnapshot: RULES[kind],
    participants: seats,
    rounds: (scores[0] ?? []).map((_, round) => ({
      index: round + 1,
      scores: Object.fromEntries(seats.map((seat, i) => [seat.id, scores[i]?.[round]])),
      ...(boxes && { yams: Object.fromEntries(seats.map((seat, i) => [seat.id, { box: boxes[i]?.[round], points: scores[i]?.[round] }])) }),
    })),
    firstDealerId: seats[0]?.id,
    startedAt,
  };

  return { ...game, ...(end && { endReason: end.reason, endedAt: startedAt + end.afterMs }), status: end ? 'finished' : 'running' };
}

/**
 * The records to fill the app with.
 * @param locale - the language of the app, in which it named the games when they were added
 * @param nowMs - the time of the capture, which dates the games
 */
export function sampleRecords(locale: Locale, nowMs: number): SampleRecords {
  return {
    players: PLAYERS.map(({ id, name, avatar }, i) => ({ id, name, avatar, createdAt: nowMs - 60 * DAY_MS + i })),
    templates: KINDS.map((kind) => ({
      ...RULES[kind],
      id: `t-${kind}`,
      name: nameOf(kind, locale),
      createdAt: nowMs - 50 * DAY_MS,
      catalogId: kind,
    })),
    games: GAMES.map((game) => storedGame(game, nameOf(game.kind, locale), nowMs)),
    typedRounds: { running: TYPED_ROUND },
  };
}
