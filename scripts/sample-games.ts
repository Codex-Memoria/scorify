/** The players and the games shown in the store captures: invented, and dated from the day they are asked for. */

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;

const KINDS = ['skyjo', 'belote', 'papayoo'] as const;

type GameKind = (typeof KINDS)[number];

/** A game to show, with one line of scores per seat and one column per round. */
interface SampleGame {
  readonly id: string;
  readonly kind: GameKind;
  readonly startedAgoMs: number;
  /** Absent while the game is running. */
  readonly end?: { readonly reason: 'target' | 'maxRounds'; readonly afterMs: number };
  readonly scores: readonly (readonly number[])[];
}

/** The records as the app stores them, for its own reader to check. */
interface SampleRecords {
  readonly players: readonly { readonly id: string; readonly name: string; readonly avatar: string; readonly createdAt: number }[];
  readonly templates: readonly { readonly id: string }[];
  readonly games: readonly { readonly id: string; readonly status: 'running' | 'finished'; readonly startedAt: number }[];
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
};
const NAMES: Readonly<Record<GameKind, string>> = { skyjo: 'Skyjo', belote: 'Belote', papayoo: 'Papayoo' };

const GAMES: readonly SampleGame[] = [
  {
    id: 'running',
    kind: 'skyjo',
    startedAgoMs: 26 * MINUTE_MS,
    scores: [
      [12, 5, -2, 18, 9, 4],
      [22, 8, 15, 6, 11, 20],
      [3, 17, 9, 12, -1, 14],
      [9, 14, 21, 3, 16, 8],
    ],
  },
  {
    id: 'finished',
    kind: 'skyjo',
    startedAgoMs: DAY_MS + 2 * 60 * MINUTE_MS,
    end: { reason: 'target', afterMs: 38 * MINUTE_MS },
    scores: [
      [8, 14, 3, -1, 11, 6, 2],
      [17, 9, 24, 12, 8, 15, 19],
      [5, 21, 7, 16, 10, 4, 12],
      [13, 6, 11, 9, 18, 14, 8],
    ],
  },
  {
    id: 'teams',
    kind: 'belote',
    startedAgoMs: 3 * DAY_MS,
    end: { reason: 'target', afterMs: 52 * MINUTE_MS },
    scores: [
      [162, 90, 0, 102, 162, 81, 130, 112, 162],
      [0, 72, 162, 60, 0, 81, 32, 50, 0],
    ],
  },
  {
    id: 'five-rounds',
    kind: 'papayoo',
    startedAgoMs: 6 * DAY_MS,
    end: { reason: 'maxRounds', afterMs: 34 * MINUTE_MS },
    scores: [
      [40, 12, 88, 31, 20],
      [95, 63, 22, 110, 71],
      [60, 105, 90, 44, 99],
      [55, 70, 50, 65, 60],
    ],
  },
];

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
function storedGame({ id, kind, startedAgoMs, end, scores }: SampleGame, nowMs: number): SampleRecords['games'][number] {
  const seats = seatsOf(id, kind === 'belote');
  const startedAt = nowMs - startedAgoMs;
  const game = {
    id,
    templateId: `t-${kind}`,
    catalogId: kind,
    name: NAMES[kind],
    rulesSnapshot: RULES[kind],
    participants: seats,
    rounds: (scores[0] ?? []).map((_, round) => ({
      index: round + 1,
      scores: Object.fromEntries(seats.map((seat, i) => [seat.id, scores[i]?.[round]])),
    })),
    firstDealerId: seats[0]?.id,
    startedAt,
  };

  return { ...game, ...(end && { endReason: end.reason, endedAt: startedAt + end.afterMs }), status: end ? 'finished' : 'running' };
}

/**
 * The records to fill the app with.
 * @param nowMs - the time of the capture, which dates the games
 */
export function sampleRecords(nowMs: number): SampleRecords {
  return {
    players: PLAYERS.map(({ id, name, avatar }, i) => ({ id, name, avatar, createdAt: nowMs - 60 * DAY_MS + i })),
    templates: KINDS.map((kind) => ({
      ...RULES[kind],
      id: `t-${kind}`,
      name: NAMES[kind],
      createdAt: nowMs - 50 * DAY_MS,
      catalogId: kind,
    })),
    games: GAMES.map((game) => storedGame(game, nowMs)),
  };
}
