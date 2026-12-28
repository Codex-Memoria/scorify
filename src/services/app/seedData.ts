import { getCatalogGame, templateFromCatalog } from '@/catalog/entries';
import type { EpochMs } from '@/lib/epoch';
import { avatarPlace } from '@/domain/avatars/avatars';
import { checkEnd } from '@/domain/game/endConditions';
import { toGameId, toParticipantId, toPlayerId, toTemplateId } from '@/domain/game/ids';
import { templateRules } from '@/domain/game/templateRules';
import type { EndReason, Game, GameTemplate, Participant, Player } from '@/domain/game/types';
import type { DemoData } from '@/services/ports';
import { itemAt } from '@/lib/list';
import { seededRandom } from '@/lib/random';

const DAY_MS = 86_400_000;
/** Cap for games the rules never end on their own. */
const MAX_ROUNDS = 30;
const TAROT_DEALS = 10;

type Random = () => number;
type PlayedTemplateId = 't-mille' | 't-skyjo' | 't-7w' | 't-uno' | 't-tarot';

/** Template id, number of players, days ago. */
const PLAN: readonly (readonly [PlayedTemplateId, number, number])[] = [
  ['t-skyjo', 4, 150],
  ['t-mille', 3, 140],
  ['t-skyjo', 5, 100],
  ['t-7w', 4, 90],
  ['t-uno', 4, 80],
  ['t-tarot', 4, 60],
  ['t-skyjo', 3, 45],
  ['t-mille', 4, 30],
  ['t-7w', 4, 1],
];

/** One round of plain scores per game, for `seats` seats, following the catalogue's counting. */
const ROUND_SCORES: Readonly<Record<PlayedTemplateId, (random: Random, seats: number) => number[]>> = {
  't-mille': (random, seats) => Array.from({ length: seats }, () => between(random, 0, 8) * 100),
  't-skyjo': (random, seats) => Array.from({ length: seats }, () => between(random, -4, 26)),
  't-7w': (random, seats) => Array.from({ length: seats }, () => between(random, 35, 65)),
  // The round winner scores the cards left in the others' hands.
  't-uno': (random, seats) => {
    const winner = between(random, 0, seats - 1);
    return Array.from({ length: seats }, (_, k) => (k === winner ? between(random, 30, 120) : 0));
  },
  // (25 + gap) x multiplier (petite, garde, garde sans), paid by each defender to the taker or by the taker if the contract fails.
  't-tarot': (random, seats) => {
    const taker = between(random, 0, seats - 1);
    const share = (25 + between(random, 0, 30)) * 2 ** between(random, 0, 2) * (random() < 0.3 ? -1 : 1);
    return Array.from({ length: seats }, (_, k) => (k === taker ? share * (seats - 1) : -share));
  },
};

/** Sample players, games and played games for a development build's first launch, dated from `nowMs`. */
export function seedData(nowMs: EpochMs): DemoData {
  const t0 = nowMs - 200 * DAY_MS;
  const players = seedPlayers(t0);
  const mille = seedTemplate(t0, 't-mille', 'mille-sabords');
  const templates: GameTemplate[] = [
    mille,
    seedTemplate(t0, 't-skyjo', 'skyjo'),
    seedTemplate(t0, 't-yams', 'yams'),
    seedTemplate(t0, 't-7w', '7-wonders'),
    seedTemplate(t0, 't-uno', 'uno'),
    seedTemplate(t0, 't-tarot', 'tarot'),
  ];
  const random = seededRandom('demo');
  const played = PLAN.map(([templateId, count, daysAgo], index) => {
    const template = templates.find((t) => t.id === templateId);
    if (!template) throw new Error(`Seed plan names an unknown template: ${templateId}`);
    return playedGame({ template, templateId, players, count, daysAgo, index, nowMs, random });
  });
  return { players, templates, games: [...played, runningGame(mille, nowMs)] };
}

function seedPlayers(t0: EpochMs): Player[] {
  return [
    { id: toPlayerId('p-alex'), name: 'Alex', avatar: 'superhero', createdAt: t0 },
    { id: toPlayerId('p-robin'), name: 'Robin', avatar: 'cat', createdAt: t0 },
    { id: toPlayerId('p-noa'), name: 'Noa', avatar: 'fox', createdAt: t0 + DAY_MS },
    { id: toPlayerId('p-sacha'), name: 'Sacha', avatar: 'wizard', createdAt: t0 + 2 * DAY_MS },
    { id: toPlayerId('p-charlie'), name: 'Charlie', avatar: 'dragon', createdAt: t0 + 30 * DAY_MS },
  ];
}

/** Templates come from the catalogue so the demo games open the same sheets as real ones. */
function seedTemplate(t0: EpochMs, templateId: string, catalogId: string): GameTemplate {
  const entry = getCatalogGame(catalogId);
  if (!entry) throw new Error(`Seed names an unknown catalogue game: ${catalogId}`);
  return templateFromCatalog({ entry, id: toTemplateId(templateId), locale: 'fr', createdAtMs: t0 });
}

/** A game carries its template's entry as starting it does, so the demo counts each game once (decision 0032). */
function catalogIdField(template: GameTemplate): Pick<Game, 'catalogId'> {
  return template.catalogId === undefined ? {} : { catalogId: template.catalogId };
}

interface PlayedGameInput {
  readonly template: GameTemplate;
  readonly templateId: PlayedTemplateId;
  readonly players: readonly Player[];
  readonly count: number;
  readonly daysAgo: number;
  readonly index: number;
  readonly nowMs: EpochMs;
  readonly random: Random;
}

/** A game of `count` players, played until the rules end it (capped for games without an automatic end). */
function playedGame({ template, templateId, players, count, daysAgo, index, nowMs, random }: PlayedGameInput): Game {
  const participants: Participant[] = pick(random, players, count).map((p, k) => ({
    id: toParticipantId(`pt-${index}-${k}`),
    playerId: p.id,
    color: avatarPlace(p.avatar),
  }));
  let game: Game = {
    id: toGameId(`seed-${index}`),
    templateId: template.id,
    ...catalogIdField(template),
    name: template.name,
    rulesSnapshot: templateRules(template),
    participants,
    rounds: [],
    status: 'running',
    startedAt: nowMs - daysAgo * DAY_MS - 3 * 3_600_000,
  };
  const roundLimit = templateId === 't-tarot' ? TAROT_DEALS : MAX_ROUNDS;
  let endReason: EndReason | undefined;
  while (game.rounds.length < roundLimit) {
    const row = ROUND_SCORES[templateId](random, participants.length);
    const scores = Object.fromEntries(participants.map((p, k) => [p.id, itemAt(row, k, `Seed round of ${templateId}`)]));
    game = { ...game, rounds: [...game.rounds, { index: game.rounds.length + 1, scores }] };
    const end = checkEnd(game);
    if (end.ended) {
      endReason = end.reason;
      break;
    }
  }
  endReason ??= 'manual';
  return { ...game, status: 'finished', endedAt: game.startedAt + game.rounds.length * 4 * 60_000, endReason };
}

/** A game under way after six rounds: Mille Sabords, its target lowered to 3,000. */
function runningGame(mille: GameTemplate, nowMs: EpochMs): Game {
  const ids = ['r-robin', 'r-alex', 'r-noa', 'r-sacha', 'r-max'];
  return {
    id: toGameId('seed-running'),
    templateId: toTemplateId('t-mille'),
    ...catalogIdField(mille),
    name: 'Mille Sabords',
    rulesSnapshot: { ...templateRules(mille), targetScore: 3000 },
    participants: [
      { id: toParticipantId('r-robin'), playerId: toPlayerId('p-robin'), color: 1 },
      { id: toParticipantId('r-alex'), playerId: toPlayerId('p-alex'), color: 0 },
      { id: toParticipantId('r-noa'), playerId: toPlayerId('p-noa'), color: 2 },
      { id: toParticipantId('r-sacha'), playerId: toPlayerId('p-sacha'), color: 3 },
      { id: toParticipantId('r-max'), guestName: 'Max', color: 4 },
    ],
    rounds: [
      [300, 500, 200, 0, 100],
      [500, 100, 300, 400, 0],
      [300, 400, 400, 0, 200],
      [500, 300, 300, 300, 100],
      [400, 300, 0, 300, 100],
      [400, 300, 300, 100, 200],
    ].map((row, r) => ({
      index: r + 1,
      scores: Object.fromEntries(ids.map((id, k) => [id, itemAt(row, k, `Seed round ${r + 1}`)])),
    })),
    status: 'running',
    startedAt: nowMs - 20 * 60_000,
  };
}

/** A copy of `list` shuffled by `random`, cut to `n` items. */
function pick<T>(random: Random, list: readonly T[], n: number): T[] {
  return list
    .map((item) => ({ item, order: random() }))
    .sort((a, b) => a.order - b.order)
    .slice(0, n)
    .map(({ item }) => item);
}

/** A whole number from `min` to `max`, both included. */
function between(random: Random, min: number, max: number): number {
  return min + Math.round(random() * (max - min));
}
