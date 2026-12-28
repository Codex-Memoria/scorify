import { cutterFor, dealerFor } from '@/domain/game/dealer';
import type { ParticipantId } from '@/domain/game/ids';
import type { NameOf } from '@/domain/game/participants';
import { totalOf, totals } from '@/domain/game/scoring';
import type { Game, Participant } from '@/domain/game/types';
import type { TarotDeal, TarotHandful, TarotOudler, TarotSide, TarotSlam, TarotSlamSide } from '@/domain/rulesets/tarot/tarot';
import { clampedPoints, contractGap, contractMade, dealValue, HANDFUL_TRUMPS, pointsNeeded, TOTAL_POINTS } from '@/domain/rulesets/tarot/tarot';
import type { TarotLineup, TarotRole } from '@/domain/rulesets/tarot/tarotLineup';
import { tarotRole, tarotStage } from '@/domain/rulesets/tarot/tarotLineup';
import type { Dict } from '@/i18n';
import type { LineupAction } from './lineupReducer';
import type { TarotEntry } from './tarotEntry';
import { attackPoints, entrySlam, hasAllTricks, slamSideToConfirm, toggled } from './tarotEntry';

/** What the Tarot deal sheet's cards show, worked out from the line-up and the deal (decision 0009). */

/** « Who plays with whom »: who deals and cuts, the next step, each player's line and both sides. */
export interface TarotLineupView {
  readonly dealer: string | undefined;
  readonly cutter: string | undefined;
  readonly nextDealer: string | undefined;
  readonly prompt: string;
  readonly lines: readonly TarotLine[];
  /** Five players: the taker calls a partner. */
  readonly canCall: boolean;
  readonly selfCalled: boolean;
  readonly attack: readonly string[];
  readonly defense: readonly string[];
  readonly dispatch: (action: LineupAction) => void;
}

/** A player's line: what they do this deal, and the state of their pills. */
export interface TarotLine {
  readonly seat: Participant;
  readonly name: string;
  readonly note: string;
  readonly inAttack: boolean;
  readonly isTaker: boolean;
  readonly isCalled: boolean;
  readonly callable: boolean;
}

/** The attack's tricks: its oudlers and points, and whether they make the contract. */
export interface TarotTricksView {
  readonly oudlers: ReadonlySet<TarotOudler>;
  readonly toggleOudler: (oudler: TarotOudler) => void;
  readonly needed: number;
  readonly pointsText: string;
  readonly typePoints: (text: string) => void;
  /** Rewrites the typed points as the sheet reads them, once the field is left. */
  readonly settlePoints: () => void;
  readonly addPoints: (delta: number) => void;
  readonly points: number;
  readonly defensePoints: string;
  readonly made: boolean;
  /** « Fait de 3 », « Chuté de 1 ». */
  readonly outcome: string;
}

/** The bonuses of the deal, called primes in French: petit au bout, handful and slam. */
export interface TarotPrimesView {
  readonly petitAuBout: TarotSide;
  readonly setPetitAuBout: (side: TarotSide) => void;
  readonly handful: TarotHandful;
  readonly setHandful: (handful: TarotHandful) => void;
  /** The trumps of a simple, double and triple handful at this table. */
  readonly handfulTrumps: readonly [number, number, number] | undefined;
  readonly slamAnnounced: boolean;
  readonly toggleSlamAnnounced: () => void;
  /** The side whose points may be a slam, to confirm it took every trick. */
  readonly slamSideToConfirm: TarotSlamSide | undefined;
  readonly allTricks: boolean;
  readonly toggleAllTricks: () => void;
  readonly slam: TarotSlam;
  /** What the slam is worth, empty without one. */
  readonly slamText: string;
}

/** The deal's outcome and each player's score, or what is still missing. */
export interface TarotResultView {
  readonly scored: boolean;
  readonly made: boolean;
  readonly title: string;
  readonly note: string;
  readonly rows: readonly TarotResultLine[];
}

/** A player's part, total before the deal and score for it. */
export interface TarotResultLine {
  readonly seat: Participant;
  readonly name: string;
  readonly role: string;
  readonly before: number;
  readonly delta: number | undefined;
}

/** What the line-up card is built from. */
export interface LineupInput {
  readonly tr: Dict;
  readonly name: NameOf;
  readonly game: Game;
  readonly roundNumber: number;
  readonly lineup: TarotLineup;
  readonly dispatch: (action: LineupAction) => void;
}

/** What the bonuses card is built from. */
export interface PrimesInput {
  readonly entry: TarotEntry;
  readonly seats: number;
  readonly change: ChangeEntry;
}

/** What the result card is built from. */
export interface ResultInput {
  readonly tr: Dict;
  readonly name: NameOf;
  readonly game: Game;
  readonly lineup: TarotLineup;
  readonly deal: TarotDeal | undefined;
  readonly scores: Readonly<Record<ParticipantId, number>> | undefined;
  readonly tricks: TarotTricksView;
}

/** Changes the entry by what `next` works out from it as it stands at the press. */
export type ChangeEntry = (next: (now: TarotEntry) => Partial<TarotEntry>) => void;

/** The tricks card: the oudlers and points of the attack, and by how much they make or miss the contract. */
export function tricksViewOf(tr: Dict, entry: TarotEntry, change: ChangeEntry): TarotTricksView {
  const { oudlers, pointsText } = entry;
  const points = attackPoints(entry);
  const attack = { oudlers: oudlers.size, points };
  const made = contractMade(attack);
  const gap = contractGap(attack);
  const addPoints = (delta: number): void => change((now) => ({ pointsText: tr.format.halfPoints(clampedPoints(attackPoints(now) + delta)) }));

  return {
    oudlers,
    toggleOudler: (oudler) => change((now) => ({ oudlers: toggled(now.oudlers, oudler) })),
    needed: pointsNeeded(oudlers.size),
    pointsText,
    typePoints: (text) => change(() => ({ pointsText: text })),
    settlePoints: () => addPoints(0),
    addPoints,
    points,
    defensePoints: tr.format.halfPoints(TOTAL_POINTS - points),
    made,
    outcome: made ? tr.tarot.made(gap) : tr.tarot.failed(-gap),
  };
}

/** The bonuses card at a table of `seats`: the petit au bout, the handful and the slam. */
export function primesViewOf(tr: Dict, { entry, seats, change }: PrimesInput): TarotPrimesView {
  const slam = entrySlam(entry);

  return {
    petitAuBout: entry.petitAuBout,
    setPetitAuBout: (petitAuBout) => change(() => ({ petitAuBout })),
    handful: entry.handful,
    setHandful: (handful) => change(() => ({ handful })),
    handfulTrumps: HANDFUL_TRUMPS[seats],
    slamAnnounced: entry.slamAnnounced,
    toggleSlamAnnounced: () => change((now) => ({ slamAnnounced: !now.slamAnnounced })),
    slamSideToConfirm: slamSideToConfirm(entry),
    allTricks: hasAllTricks(entry),
    toggleAllTricks: () => change((now) => ({ allTricksBy: hasAllTricks(now) ? undefined : slamSideToConfirm(now) })),
    slam,
    slamText: slamLabel(tr, slam),
  };
}

/** The line-up card: who deals and cuts, each seat's role, and what to pick next. */
export function lineupViewOf({ tr, name, game, roundNumber, lineup, dispatch }: Readonly<LineupInput>): TarotLineupView {
  const players = game.participants;
  const dealer = dealerFor(game, roundNumber);
  const cutter = cutterFor(game, roundNumber);
  const nextDealer = dealerFor(game, roundNumber + 1);
  const roleOf = (seatId: ParticipantId) => tarotRole(lineup, seatId);
  const lines = players.map((p) => ({
    seat: p,
    name: name(p),
    note: [p.id === dealer?.id ? tr.tarot.deals : '', p.id === cutter?.id ? tr.tarot.cuts : '', roleLabel(tr, roleOf(p.id))]
      .filter(Boolean)
      .join(' · '),
    inAttack: isAttack(roleOf(p.id)),
    isTaker: p.id === lineup.takerId,
    isCalled: !lineup.selfCalled && p.id === lineup.calledId,
    callable: lineup.takerId !== undefined && p.id !== lineup.takerId,
  }));
  return {
    dealer: dealer && name(dealer),
    cutter: cutter && name(cutter),
    nextDealer: nextDealer && name(nextDealer),
    prompt: promptOf(tr, name, { lineup, players }),
    lines,
    canCall: lineup.seats === 5,
    selfCalled: lineup.selfCalled,
    attack: lines.filter((l) => l.inAttack).map((l) => l.name),
    defense: players.filter((p) => roleOf(p.id) === 'defense').map(name),
    dispatch,
  };
}

/** What to do next on the line-up, or who plays against whom once it is set. */
function promptOf(tr: Dict, name: NameOf, { lineup, players }: Readonly<{ lineup: TarotLineup; players: readonly Participant[] }>): string {
  const taker = players.find((p) => p.id === lineup.takerId);
  const called = players.find((p) => p.id === lineup.calledId);
  const stage = tarotStage(lineup);
  if (!taker) return tr.tarot.promptTaker;
  if (stage === 'pickPartner') return tr.tarot.promptPartner;
  if (stage === 'pair' && called) return tr.tarot.pairPrompt(name(taker), name(called), players.length - 2);
  return tr.tarot.alonePrompt(name(taker), players.length - 1);
}

/** The result card: whether the contract is made, and each seat's score before and for this deal. */
export function resultViewOf({ tr, name, game, lineup, deal, scores, tricks }: Readonly<ResultInput>): TarotResultView {
  const before = totals(game);
  return {
    scored: deal !== undefined,
    made: tricks.made,
    title: deal ? tricks.outcome : tr.tarot.resultTitle,
    note: resultNoteOf(tr, lineup, deal),
    rows: game.participants.map((p) => ({
      seat: p,
      name: name(p),
      role: roleLabel(tr, tarotRole(lineup, p.id)),
      before: totalOf(before, p.id),
      delta: scores?.[p.id],
    })),
  };
}

function resultNoteOf(tr: Dict, lineup: TarotLineup, deal: TarotDeal | undefined): string {
  if (deal) return tr.tarot.perDefender(Math.abs(dealValue(deal)));
  return tarotStage(lineup) === 'pickTaker' ? tr.tarot.pickTaker : tr.tarot.pickPartner;
}

function isAttack(role: TarotRole | undefined): boolean {
  return role !== undefined && role !== 'defense';
}

function roleLabel(tr: Dict, role: TarotRole | undefined): string {
  if (!role) return '';
  return { taker: tr.tarot.roleTaker, takerAlone: tr.tarot.roleTakerAlone, partner: tr.tarot.rolePartner, defense: tr.tarot.defense }[role];
}

/** How the primes card names the slam, empty without one. */
function slamLabel(tr: Dict, slam: TarotSlam): string {
  return {
    none: '',
    announcedMade: tr.tarot.slamAttackAnnounced,
    unannouncedMade: tr.tarot.slamAttackUnannounced,
    announcedFailed: tr.tarot.slamFailed,
    defenseMade: tr.tarot.slamDefense,
  }[slam];
}
