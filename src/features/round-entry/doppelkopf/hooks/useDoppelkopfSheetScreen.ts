import { restingDealer } from '@/domain/game/dealer';
import type { ParticipantId } from '@/domain/game/ids';
import type { TeamIndex } from '@/domain/game/seats';
import type { DoppelkopfAnnounced, DoppelkopfResult, DoppelkopfSide } from '@/domain/rulesets/doppelkopf/doppelkopf';
import { DEAL_POINTS, doppelkopfScore } from '@/domain/rulesets/doppelkopf/doppelkopf';
import type { CardPointsCardProps } from '@/features/round-entry/components/CardPointsCard';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useLatestState } from '@/hooks/useLatestState';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';

/** What the Doppelkopf sheet shows, and what its controls do. */
export interface DoppelkopfSheetView {
  /** Where the sheet's cancel and free-entry links go. */
  readonly exits: SheetExits;
  readonly title: string;
  readonly saving: boolean;
  readonly canValidate: boolean;
  readonly validate: () => void;
  readonly players: readonly DoppelkopfPlayer[];
  /** That the dealer plays no card, at a table of five. */
  readonly sitsOut: string | undefined;
  /** Puts a player on the Re side, or takes them off it; a third one takes the place of the first. */
  readonly toggleRe: (playerId: ParticipantId) => void;
  readonly split: CardPointsCardProps;
  readonly announced: DealEntry['announced'];
  readonly announce: (side: DoppelkopfSide, announced: DoppelkopfAnnounced) => void;
  /** Each side's extras, which a solo does not have. */
  readonly extras: DealEntry['extras'] | undefined;
  /** Gives a side one extra more (1) or fewer (−1). */
  readonly stepExtra: (side: DoppelkopfSide, delta: 1 | -1) => void;
  /** Whether the deal counts twice; undefined at a table without Bock rounds. */
  readonly bock: boolean | undefined;
  readonly toggleBock: () => void;
  readonly verdict: DealVerdictView;
}

/** A player who holds cards this deal, and whether they are on the Re side. */
export interface DoppelkopfPlayer {
  readonly id: ParticipantId;
  readonly name: string;
  readonly isRe: boolean;
}

/** The deal as entered: the Re side, one player for a solo, the card points and what was announced and won. */
interface DealEntry {
  readonly reIds: readonly ParticipantId[];
  readonly rePoints: number;
  readonly sweep: DoppelkopfSide | 'none';
  readonly announced: Readonly<Record<DoppelkopfSide, DoppelkopfAnnounced>>;
  readonly extras: Readonly<Record<DoppelkopfSide, number>>;
  readonly bock: boolean;
}

/** Changes part of the deal, from the deal as it stands at the press. */
type ChangeDeal = (next: (now: DealEntry) => Partial<DealEntry>) => void;

/** Who holds cards: a table of five rests its dealer. */
const PLAYING = 4;
/** The queens of clubs, one to a player unless the deal is a solo. */
const MOST_RE = 2;
/** The sides as the split of the card points shows them, left first. */
const SIDES = ['re', 'kontra'] as const;

const INITIAL_DEAL: DealEntry = {
  reIds: [],
  rePoints: DEAL_POINTS / 2,
  sweep: 'none',
  announced: { re: 'none', kontra: 'none' },
  extras: { re: 0, kontra: 0 },
  bock: false,
};

/** The Doppelkopf sheet of the route's game: the Re side, the card points, the announcements and the extras in; each player's score out. */
export function useDoppelkopfSheetScreen(): DoppelkopfSheetView | UnavailableSheetView {
  const tr = useT();
  const { game, submit, saving, exits, unavailableView } = useCalculatorSheet('doppelkopf');
  const name = useParticipantName();
  const { drawn: entry, latest, set } = useLatestState<DealEntry>(() => INITIAL_DEAL);
  if (!game) return unavailableView;

  const change: ChangeDeal = (next) => set({ ...latest(), ...next(latest()) });
  const resting = restingDealer(game, PLAYING);
  const result = resultOf(entry);

  return {
    exits,
    title: tr.belote.title(game.rounds.length + 1),
    saving,
    canValidate: result !== undefined,
    validate: () => {
      // The deal as it stands at the press, which can come before the last change is drawn.
      const pressed = latest();
      const scored = resultOf(pressed);
      if (!scored) return;
      const scoreOf = (id: ParticipantId): number => (pressed.reIds.includes(id) ? scored.re : scored.kontra);
      submit(Object.fromEntries(game.participants.map(({ id }) => [id, id === resting?.id ? 0 : scoreOf(id)])));
    },
    players: game.participants
      .filter(({ id }) => id !== resting?.id)
      .map((seat) => ({ id: seat.id, name: name(seat), isRe: entry.reIds.includes(seat.id) })),
    sitsOut: resting && tr.skat.sitsOut(name(resting)),
    toggleRe: (playerId) => change(({ reIds }) => ({ reIds: withToggledRe(reIds, playerId) })),
    split: splitOf(tr, entry, change),
    announced: entry.announced,
    announce: (side, announced) => change((now) => ({ announced: { ...now.announced, [side]: announced } })),
    extras: isSolo(entry) ? undefined : entry.extras,
    stepExtra: (side, delta) => change(({ extras }) => ({ extras: { ...extras, [side]: Math.max(0, extras[side] + delta) } })),
    bock: game.rulesSnapshot.doppelkopf?.bock ? entry.bock : undefined,
    toggleBock: () => change(({ bock }) => ({ bock: !bock })),
    verdict: verdictOf(tr, result),
  };
}

/** The Re side with `playerId` on it or off it, the earliest pick leaving when it grows past two. */
function withToggledRe(reIds: readonly ParticipantId[], playerId: ParticipantId): readonly ParticipantId[] {
  return reIds.includes(playerId) ? reIds.filter((id) => id !== playerId) : [...reIds, playerId].slice(-MOST_RE);
}

function isSolo({ reIds }: DealEntry): boolean {
  return reIds.length === 1;
}

/** The deal's result, none until somebody is on the Re side. */
function resultOf(entry: DealEntry): DoppelkopfResult | undefined {
  return entry.reIds.length === 0 ? undefined : doppelkopfScore({ ...entry, solo: isSolo(entry) });
}

/** The split of the card points, and the sweep, which gives a side all of them. */
function splitOf(tr: Dict, { rePoints, sweep }: DealEntry, change: ChangeDeal): CardPointsCardProps {
  const capot: TeamIndex = sweep === 're' ? 0 : 1;

  return {
    teams: [
      { name: tr.doppelkopf.sides.re, color: 0 },
      { name: tr.doppelkopf.sides.kontra, color: 1 },
    ],
    total: DEAL_POINTS,
    left: rePoints,
    onChange: (left) => change(() => ({ rePoints: left })),
    onStep: (delta) => change((now) => ({ rePoints: Math.min(DEAL_POINTS, Math.max(0, now.rePoints + delta)) })),
    capot: sweep === 'none' ? undefined : capot,
    onToggleCapot: (team) => change((now) => ({ sweep: now.sweep === SIDES[team] ? 'none' : SIDES[team] })),
    capotOf: tr.doppelkopf.sweepOf,
  };
}

/** What each player of both sides scores, and who won, or that the Re side is still to pick. */
function verdictOf(tr: Dict, result: DoppelkopfResult | undefined): DealVerdictView {
  if (!result) return { text: tr.doppelkopf.pickRe, tone: 'muted' };
  const { re, kontra, winner } = result;
  const end = winner === undefined ? tr.doppelkopf.nobodyWins : tr.doppelkopf.wins(tr.doppelkopf.sides[winner]);

  return { text: `${end} ${tr.doppelkopf.scored(tr.format.delta(re), tr.format.delta(kontra))}`, tone: winner === undefined ? 'plain' : 'success' };
}
