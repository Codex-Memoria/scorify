import type { TitleId } from '@/domain/awards/titleCatalog';
import type { AvatarId } from '@/domain/avatars/avatars';
import type { EpochMs } from '@/lib/epoch';
import type { Announcement, CoincheDeal, TeamSide, Trump } from '@/domain/rulesets/belote/belote';
import type { GameId, ParticipantId, PlayerId, TemplateId } from './ids';
/**
 * The data model: players, saved games (templates) with their rules, games with their seats
 * (players, guests or teams) and rounds. Stored as described in docs/fr/ARCHITECTURE.md.
 */

/** Whether the highest or the lowest total wins. */
export type WinCondition = 'highest' | 'lowest';

/** A seat's colour: a place in the theme's palette, the same colour family in every theme (decision 0011). */
export type ColorChoice = number;

/** A registered player, kept across games with their avatar, whose palette place is their colour. */
export interface Player {
  readonly id: PlayerId;
  readonly name: string;
  readonly avatar: AvatarId;
  readonly createdAt: EpochMs;
}

/** Variants shared by Belote and Coinche. */
export interface BeloteVariants {
  /** A failed taker's announcements go to the defence (default), stay with the taker, or are lost. */
  readonly failedAnnouncements?: 'defense' | 'kept' | 'lost';
  /** A failed taker's belote stays with it (default) or goes to the defence. */
  readonly failedBelote?: 'holder' | 'defense';
  /** Round each team's score to the nearest ten, halves up (default false). */
  readonly roundToTen?: boolean;
  /** The side that makes a capot, or wins a coinched deal, takes the other side's announcements too (default false). */
  readonly winnerTakesAnnouncements?: boolean;
}

/** Dame de pique variants. */
export interface HeartsVariants {
  /** Shooting the moon gives 26 to every other player (default) or takes 26 off the shooter. */
  readonly moon?: 'others' | 'shooter';
  /** The jack of diamonds takes 10 off whoever takes it (default false). */
  readonly jackOfDiamonds?: boolean;
}

/** Manille variants. */
export interface ManilleVariants {
  /** The sheet offers contre and surcontre, for the tables that bid (default false). */
  readonly contre?: boolean;
}

/** Mölkky variants. */
export interface MolkkyVariants {
  /** Three misses in a row put a player out, back to 0 (default), or only back to 0, still playing. */
  readonly misses?: 'out' | 'reset';
}

/**
 * Baby-foot variants: the bar rules on top of the federation's, where every goal counts 1.
 * Left out, each field keeps the federation's rule.
 */
export interface BabyfootVariants {
  /** A demi (a goal shot from the midfield rods) counts as a goal (default), is a point in suspense for the next goal, or costs its scorer a point. */
  readonly demi?: 'goal' | 'pending' | 'penalized';
  /** With a demi in suspense: a side's demi right after its own hands the points in suspense to the other side; off by default. */
  readonly repeatedDemi?: boolean;
  /** A gamelle (the ball goes into the goal and out again) costs the side that suffers it a point; without it a gamelle is worth nothing. */
  readonly gamelle?: boolean;
}

/** Klaverjas variants; each defaults to the Dutch card federation's rule, or to the most common way where it has none. */
export interface KlaverjasVariants {
  /** What four jacks are worth, which the sheet then offers in one press: 100 (default) or 200. */
  readonly fourJacks?: 100 | 200;
  /** A kraak also multiplies the roem (default true), or only the card points. */
  readonly kraakMultipliesRoem?: boolean;
  /** A pit by the defence earns it the 100 too (default false). */
  readonly defensePit?: boolean;
}

/** Skat variants, both off by default. */
export interface SkatVariants {
  /** The opponents may double the game (Kontra), and the declarer double it again. */
  readonly kontra?: boolean;
  /** Adds the tournament points (Seeger-Fabian) to each deal. */
  readonly tournament?: boolean;
}

/** Doppelkopf variants. */
export interface DoppelkopfVariants {
  /** The sheet offers to count a deal twice, as in a Bock round (default false). */
  readonly bock?: boolean;
}

/** How the darts go in: tapped on the board then its zoom, or typed on the keypad. */
export type DartsInput = 'board' | 'keypad';

/** Darts variants, the start being the game's target (the World Darts Federation's 501 by default: straight in, double out). */
export interface DartsVariants {
  /** Points count from the first dart (default), or only from a first double. */
  readonly entry?: 'straight' | 'double';
  /** The last dart is any dart, a double (default), or a double or a triple ("master out"). */
  readonly exit?: 'straight' | 'double' | 'master';
  /** Whether the sheet offers the ways to finish, and to set one up (default), or leaves the thrower to it. */
  readonly help?: boolean;
  /** Where the darts go in as the sheet opens: on the board (default) or on the keypad. */
  readonly input?: DartsInput;
  /** The visits each player throws at most, then the most points taken off wins; none by default. */
  readonly visits?: number;
}

/** Where a dart lands: a ring of a sector, 25 for the bull (its double is the bullseye, 50), sector 0 for a miss. */
export interface Dart {
  /** 1 to 20, 25 for the bull, 0 for a dart off the board. */
  readonly sector: number;
  readonly ring: 'single' | 'double' | 'triple';
}

/** Regional Coinche scoring variants; each defaults to the most common way. */
export interface CoincheVariants extends BeloteVariants {
  /** A made contract scores the bid plus the points made (default), or the bid alone; a capot, bid or not, follows `capotScore`. */
  readonly madeScore?: 'bidPlusPoints' | 'bidOnly';
  /** A made capot, bid or not, scores the 250 alone (default), 250 plus the points made, or 250 plus the bid; it ignores `madeScore`. */
  readonly capotScore?: 'bidPlusPoints' | 'bidOnly' | 'capotPlusBid';
  /** A coinched contract that is made scores as if left alone (default), or the base of a failed one plus the bid. */
  readonly coinchedScore?: 'made' | 'failedBase';
  /** The taker must also make more than the defence (default true), or only reach its bid. */
  readonly mustBeatDefense?: boolean;
  /** A failed contract gives the defence 160 + bid (default) or 162 + bid. */
  readonly failedBase?: 160 | 162;
  /** Coinche multiplies the whole score (default) or only the bid. */
  readonly multiplies?: 'all' | 'bid';
  /** Belote-rebelote helps reach the bid (default true). */
  readonly beloteHelpsBid?: boolean;
  /** Coinche also multiplies the winning side's announcements and belote (default false). */
  readonly multipliesAnnouncements?: boolean;
  /** A coinched contract that is made still gives the defence its card points (default false). */
  readonly defenseKeepsPoints?: boolean;
}

/** The round sheets that work out a game's scores, in place of free entry. */
export type Calculator =
  | 'tarot'
  | 'belote'
  | 'coinche'
  | 'milleBornes'
  | 'uno'
  | 'skyjo'
  | 'hearts'
  | 'manille'
  | 'klaverjas'
  | 'skat'
  | 'doppelkopf'
  | 'unoFlip'
  | 'yams'
  | 'wins'
  | 'finishOrder'
  | 'petanque'
  | 'palet'
  | 'babyfoot'
  | 'pingPong'
  | 'perPoint'
  | 'molkky'
  | 'darts';

/**
 * What a total reaching the target does: stops the game in that round, the players after the one
 * who reached it not playing (`immediate`); lets the round finish before it ends (`finishRound`); or
 * gives the players before the one who reached it a last turn first (`oneMoreRound`).
 */
export type TargetEnd = 'immediate' | 'finishRound' | 'oneMoreRound';

/** A line of the end-of-game sheet (decision 0042). */
export interface SheetLine {
  /** Stable among the game's lines; without a `name`, a key the dictionaries name (SHEET_LINE_KEYS). */
  readonly id: string;
  /** What the user called the line. */
  readonly name?: string;
  /** Whether the line is taken off the total. */
  readonly subtracts?: boolean;
  /** How many boxes the line has, each typed apart, as one per animal card; one when absent. */
  readonly boxes?: number;
  /** What one of the things typed is worth, for a line whose boxes take how many there are; the boxes take points when absent. */
  readonly pointsEach?: number;
}

/** What was typed on the end-of-game sheet, by seat then box id (sheetBoxes); an empty box is left out. */
export type SheetEntries = Readonly<Record<ParticipantId, Readonly<Record<string, number>>>>;

/** How a game is played and scored: who wins, when it ends, how rounds are entered and how many players it takes. */
export interface Rules {
  readonly winCondition: WinCondition;
  /** The game ends once a player reaches or passes this total. */
  readonly targetScore?: number;
  /** What reaching the target does (default `finishRound`); ignored without a target or with a calculator (canChooseTargetEnd). */
  readonly onTarget?: TargetEnd;
  /** The game ends after this many rounds. */
  readonly maxRounds?: number;
  /**
   * Points a round usually adds up to (Papayoo 250, Belote 162, Tarot 0). The last player's score
   * is then deduced; it is a hint, not a check, since some rounds differ (capot, shooting the moon).
   */
  readonly roundTotal?: number;
  /** Played in teams: players are split into teams before the game starts. */
  readonly teamPlay?: boolean;
  /** Number of teams when played in teams (2 by default). */
  readonly teamCount?: number;
  /** A score calculator replaces free entry for each round (the Tarot deal sheet). */
  readonly calculator?: Calculator;
  /** Scoring variants for the Belote calculator. */
  readonly belote?: BeloteVariants;
  /** Scoring variants for the Coinche calculator. */
  readonly coinche?: CoincheVariants;
  /** Scoring variants for the Dame de pique calculator. */
  readonly hearts?: HeartsVariants;
  readonly manille?: ManilleVariants;
  /** Scoring variants for the Klaverjas calculator. */
  readonly klaverjas?: KlaverjasVariants;
  /** Scoring variants for the Skat calculator. */
  readonly skat?: SkatVariants;
  /** Scoring variants for the Doppelkopf calculator. */
  readonly doppelkopf?: DoppelkopfVariants;
  /** Variants for the Mölkky calculator. */
  readonly molkky?: MolkkyVariants;
  /** Variants for the darts calculator. */
  readonly darts?: DartsVariants;
  /** Variants for the baby-foot calculator. */
  readonly babyfoot?: BabyfootVariants;
  /** Card games: the dealer moves to the next player, in playing order, every round. */
  readonly rotatingDealer?: boolean;
  /** Scored once at the end (7 Wonders, Kingdomino…): the game ends with its first round. */
  readonly finalScoring?: boolean;
  /**
   * The lines of the end-of-game sheet; none makes it take one total per seat. On a saved game from the catalogue, the
   * key left out follows the catalogue's sheet, and an empty list is the user's choice of one total.
   */
  readonly sheetLines?: readonly SheetLine[];
  readonly allowNegative: boolean;
  /** Each round is added to the running total, which goes back to 0 when it would fall below (Mille Sabords); free entry only (canFloorTotals). */
  readonly floorAtZero?: boolean;
  readonly scoreStep: number;
  /** Whether quick buttons (5 and 10 steps) show under a score field; apart from the step, which moves − and + and sets what a close finish is. */
  readonly quickButtons: boolean;
  readonly minPlayers: number;
  readonly maxPlayers: number;
}

/** A saved game: a name and the rules each new game started from it copies. */
export interface GameTemplate extends Rules {
  readonly id: TemplateId;
  readonly name: string;
  readonly createdAt: EpochMs;
  /** Set when the game was added from the catalogue, so it shows as already added there. */
  readonly catalogId?: string;
}

/** A game as the editor drafts it: its id once it is saved, and no creation date, which saving gives it. */
export type TemplateDraft = Omit<GameTemplate, 'id' | 'createdAt'> & { readonly id?: TemplateId | undefined };

/** Someone at the table: a registered player, or a guest known by name only; never both, never neither. */
export type Member = { readonly playerId: PlayerId; readonly guestName?: never } | { readonly guestName: string; readonly playerId?: never };

/** What every seat has: its id, and its colour (a team's colour for a team). */
interface SeatBase {
  readonly id: ParticipantId;
  readonly color: ColorChoice;
}

/** One player's or one guest's own seat. */
export type SoloSeat = SeatBase & Member & { readonly members?: never; readonly teamName?: never };

/** A team's seat (Belote, Coinche…): its players, and a name that defaults to theirs. */
export interface TeamSeat extends SeatBase {
  readonly members: readonly Member[];
  readonly teamName?: string;
  readonly playerId?: never;
  readonly guestName?: never;
}

/**
 * A scoring seat: one player, one guest, or a team. Scores, ranking and screens work per
 * participant, so a team scores and ranks as one.
 */
export type Participant = SoloSeat | TeamSeat;

/** `Omit` applied to each kind of seat apart: on the whole union it would merge them into one loose shape. */
type Without<Seat, K extends keyof SeatBase> = Seat extends unknown ? Omit<Seat, K> : never;

/** Seats without the fields `K`, still a player's, a guest's or a team's. */
export type SeatWithout<K extends keyof SeatBase> = Without<Participant, K>;

/** A seat before the game gives it its id. */
export type NewSeat = SeatWithout<'id'>;

/** A player's or a guest's seat before the game gives it its id, as the new game screen seats them. */
export type NewSoloSeat = Without<SoloSeat, 'id'>;

/** A box of the Yams sheet: the upper section (ones to sixes), then the lower section. */
export type YamsBox =
  | 'ones'
  | 'twos'
  | 'threes'
  | 'fours'
  | 'fives'
  | 'sixes'
  | 'threeKind'
  | 'fourKind'
  | 'fullHouse'
  | 'smallStraight'
  | 'largeStraight'
  | 'yams'
  | 'chance';

/** What a player wrote on their Yams sheet this turn; the upper bonus is not included. */
export interface YamsEntry {
  readonly box: YamsBox;
  readonly points: number;
  /** The dice made one more Yams, the Yams box already holding 50: 100 points on top of the box's. */
  readonly isExtraYams?: boolean;
}

/** One round of a game: each seat's points by participant id, plus what its calculator recorded. */
export interface GameRound {
  readonly index: number;
  readonly scores: Readonly<Record<ParticipantId, number>>;
  /** Points a Belote litige put back into play; the next deal's winner takes them. */
  readonly held?: number;
  /** Yams: the box each participant filled this turn, by participant id. */
  readonly yams?: Readonly<Record<ParticipantId, YamsEntry>>;
  /** A match played as this round: its final score (baby-foot), or the score of each set (ping-pong). */
  readonly match?: readonly Readonly<Record<ParticipantId, number>>[];
  /** Mölkky: who threw this round and the pins that fell, none for a miss. */
  readonly molkky?: MolkkyThrow;
  /** Darts: who threw this round and where each dart landed. */
  readonly darts?: DartsVisit;
  /** Belote and Coinche: the deal the round was scored from, kept to reopen it; a round typed by hand has none. */
  readonly deal?: DealRecord;
  /** The end-of-game sheet the round was scored from, kept to reopen it; a round typed by hand has none. */
  readonly sheet?: SheetEntries;
}

/**
 * The deal a Belote or Coinche round was scored from, between two seats, kept to reopen the round. What the
 * previous round held (`carried`) is not kept: it is that round's `held`. `capot`, `belotes` and `announced` are
 * always written, and `trump` and `bid` left out when absent.
 */
export interface DealRecord {
  /** The seat that took the contract; the other seat defended. */
  readonly taker: ParticipantId;
  /** The taker's card points, dix de der included (0 to 162); a capot has all of them or none, so it is written as 162 or 0. */
  readonly takerPoints: number;
  /** Which side made the capot, from the taker's: `taker` when the taker won every trick, `defense` when the other seat did. */
  readonly capot: TeamSide | 'none';
  /** Left out until the sheet's trump is chosen, which scoring does not require. */
  readonly trump?: Trump;
  /** Belote-rebelote held by each seat, within what the trump has between the seats; a seat holding none is left out. */
  readonly belotes: Readonly<Record<ParticipantId, number>>;
  /** Each seat's announcements, in the order they were entered, at most `MOST_ANNOUNCEMENTS`; a seat with none is left out. */
  readonly announced: Readonly<Record<ParticipantId, readonly Announcement[]>>;
  /** Coinche only: the contract and its coinche. */
  readonly bid?: Readonly<Pick<CoincheDeal, 'contract' | 'coinche'>>;
}

/** A round deleted from a game, kept whole to be put back where it was. */
export interface RemovedRound {
  readonly gameId: GameId;
  readonly round: GameRound;
}

/** A Mölkky throw: the seat that threw and the pins that fell, none for a miss. */
export interface MolkkyThrow {
  readonly by: ParticipantId;
  readonly pins: readonly number[];
}

/** A darts visit: the seat that threw and where its darts landed, up to three; the darts not entered missed. */
export interface DartsVisit {
  readonly by: ParticipantId;
  readonly darts: readonly Dart[];
}

/** Why a game ended: its target, the last player still in (Mölkky), its round limit, its final scoring, the finish order, or by hand. */
export type EndReason = 'target' | 'lastStanding' | 'maxRounds' | 'final' | 'finishOrder' | 'manual';

/** A seat's end-of-game title, kept so its player finds it in their history and later titles build on it. */
export interface EarnedTitle {
  readonly id: TitleId;
  readonly value?: number;
  /** The other seat of the game a title is earned over, which its text names. */
  readonly rival?: ParticipantId;
}

interface GameBase {
  readonly id: GameId;
  /** null for a quick game. */
  readonly templateId: TemplateId | null;
  /**
   * The catalogue entry its saved game comes from, written when the game starts and never changed
   * after, like `rulesSnapshot` (decisions 0001 and 0032); a quick game and a game without an entry have none.
   */
  readonly catalogId?: string;
  readonly name: string;
  readonly rulesSnapshot: Rules;
  readonly participants: readonly Participant[];
  readonly rounds: readonly GameRound[];
  /** With a rotating dealer: who dealt the first round. Later dealers follow the playing order. */
  readonly firstDealerId?: ParticipantId;
  /** Team games: the first dealer's place in the seating order (players alternate between teams). */
  readonly firstDealerSeat?: number;
  readonly startedAt: EpochMs;
}

/** A game still being played. */
export interface RunningGame extends GameBase {
  readonly status: 'running';
}

/** A game over: when and why it ended, and the titles its seats earned. */
export interface FinishedGame extends GameBase {
  readonly status: 'finished';
  readonly endReason: EndReason;
  readonly endedAt: EpochMs;
  /** By seat id, set when the game finishes. */
  readonly titles?: Readonly<Record<ParticipantId, EarnedTitle>>;
}

/** A game, running or finished: `status` tells which. */
export type Game = RunningGame | FinishedGame;
