import type { NameOf } from '@/domain/game/participants';
import type { SeatPair, TeamIndex } from '@/domain/game/seats';
import { seatPair, TEAM_INDEXES } from '@/domain/game/seats';
import type { KlaverjasVariants, Participant } from '@/domain/game/types';
import type { KlaverjasResult, KlaverjasSide, Kraak } from '@/domain/rulesets/klaverjas/klaverjas';
import { DEAL_POINTS, klaverjasScore } from '@/domain/rulesets/klaverjas/klaverjas';
import type { CardPointsCardProps } from '@/features/round-entry/components/CardPointsCard';
import type { SheetExits } from '@/features/round-entry/hooks/useCalculatorSheet';
import { useCalculatorSheet } from '@/features/round-entry/hooks/useCalculatorSheet';
import type { DealVerdictView } from '@/features/round-entry/utils/dealVerdict';
import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';
import { useLatestState } from '@/hooks/useLatestState';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';

/** What the Klaverjas sheet shows, and what its controls do. */
export interface KlaverjasSheetView {
  /** Where the sheet's cancel and free-entry links go. */
  readonly exits: SheetExits;
  readonly title: string;
  readonly saving: boolean;
  readonly canValidate: boolean;
  readonly validate: () => void;
  readonly teams: readonly KlaverjasTeam[];
  /** Makes a team the one that chose trumps. */
  readonly pickMaker: (team: TeamIndex) => void;
  readonly split: CardPointsCardProps;
  /** What roem comes in, smallest first. */
  readonly roemSteps: readonly number[];
  /** Adds `delta` to a team's roem, which never goes below none. */
  readonly addRoem: (team: TeamIndex, delta: number) => void;
  readonly kraak: Kraak;
  readonly setKraak: (kraak: Kraak) => void;
  readonly verdict: DealVerdictView;
}

/** A team, its part in the deal, its roem and its score once a team made trumps. */
export interface KlaverjasTeam {
  readonly participant: Participant;
  readonly name: string;
  readonly index: TeamIndex;
  readonly isMaker: boolean;
  readonly roem: number;
  readonly score: number | undefined;
}

/** The deal as entered, by team rather than by side: the points stay with their team when the trump makers change. */
interface DealEntry {
  readonly maker: TeamIndex | undefined;
  /** The first team's card points; the other team has the rest of the 162. */
  readonly left: number;
  readonly roem: Readonly<Record<TeamIndex, number>>;
  readonly pit: TeamIndex | undefined;
  readonly kraak: Kraak;
}

/** Every roem is made of these: a run of three or a stuk, a run of four, four of a kind. */
const ROEM_STEPS = [20, 50, 100] as const;

const INITIAL_DEAL: DealEntry = { maker: undefined, left: DEAL_POINTS / 2, roem: { 0: 0, 1: 0 }, pit: undefined, kraak: 'none' };

/**
 * The Klaverjas sheet of the route's two-team game: who made trumps, the card points and the roem in, both scores out;
 * the unavailable view when the game is gone, over or not seated for two teams.
 */
export function useKlaverjasSheetScreen(): KlaverjasSheetView | UnavailableSheetView {
  const tr = useT();
  const { game, submit, saving, exits, unavailableView } = useCalculatorSheet('klaverjas');
  const name = useParticipantName();
  const { drawn: entry, latest, set } = useLatestState<DealEntry>(() => INITIAL_DEAL);
  const teams = game && seatPair(game);
  if (!game || !teams) return unavailableView;

  const change = (next: (now: DealEntry) => Partial<DealEntry>): void => set({ ...latest(), ...next(latest()) });
  const variants = game.rulesSnapshot.klaverjas;
  const result = resultOf(entry, variants);

  return {
    exits,
    title: tr.belote.title(game.rounds.length + 1),
    saving,
    canValidate: result !== undefined,
    validate: () => {
      // The deal as it stands at the press, which can come before the last change is drawn.
      const pressed = latest();
      const scored = resultOf(pressed, variants);
      if (scored) submit({ [teams[0].id]: scoreOf(pressed, scored, 0), [teams[1].id]: scoreOf(pressed, scored, 1) });
    },
    teams: teamsOf(entry, { teams, name, result }),
    pickMaker: (team) => change(() => ({ maker: team })),
    split: splitOf(tr, { teams, name, entry, change }),
    roemSteps: variants?.fourJacks === 200 ? [...ROEM_STEPS, 200] : ROEM_STEPS,
    addRoem: (team, delta) => change((now) => ({ roem: { ...now.roem, [team]: Math.max(0, now.roem[team] + delta) } })),
    kraak: entry.kraak,
    setKraak: (kraak) => change(() => ({ kraak })),
    verdict: verdictOf(tr, { entry, result, teamName: (team) => name(teams[team]) }),
  };
}

/** The deal's result, none until a team made trumps. */
function resultOf({ maker, left, roem, pit, kraak }: Readonly<DealEntry>, variants: KlaverjasVariants | undefined): KlaverjasResult | undefined {
  if (maker === undefined) return undefined;
  const defense: TeamIndex = maker === 0 ? 1 : 0;

  return klaverjasScore(
    {
      makerPoints: maker === 0 ? left : DEAL_POINTS - left,
      roem: { maker: roem[maker], defense: roem[defense] },
      pit: pit === undefined ? 'none' : sideOf(pit, maker),
      kraak,
    },
    variants
  );
}

/** A team's part in the deal. */
function sideOf(team: TeamIndex, maker: TeamIndex): KlaverjasSide {
  return team === maker ? 'maker' : 'defense';
}

/** What `result` gives a team. */
function scoreOf({ maker }: Readonly<DealEntry>, result: KlaverjasResult, team: TeamIndex): number {
  return team === maker ? result.maker : result.defense;
}

/** Both teams as their cards show them. */
function teamsOf(
  entry: Readonly<DealEntry>,
  { teams, name, result }: Readonly<{ teams: SeatPair; name: NameOf; result: KlaverjasResult | undefined }>
): KlaverjasTeam[] {
  return TEAM_INDEXES.map((index) => ({
    participant: teams[index],
    name: name(teams[index]),
    index,
    isMaker: entry.maker === index,
    roem: entry.roem[index],
    score: result && scoreOf(entry, result, index),
  }));
}

/** The split of the card points, and the pit, which gives a team all of them. */
function splitOf(
  tr: Dict,
  {
    teams,
    name,
    entry,
    change,
  }: Readonly<{ teams: SeatPair; name: NameOf; entry: DealEntry; change: (next: (now: DealEntry) => Partial<DealEntry>) => void }>
): CardPointsCardProps {
  return {
    teams: [
      { name: name(teams[0]), color: teams[0].color },
      { name: name(teams[1]), color: teams[1].color },
    ],
    left: entry.left,
    onChange: (left) => change(() => ({ left })),
    onStep: (delta) => change((now) => ({ left: Math.min(DEAL_POINTS, Math.max(0, now.left + delta)) })),
    capot: entry.pit,
    onToggleCapot: (team) => change((now) => ({ pit: now.pit === team ? undefined : team })),
    capotOf: tr.klaverjas.pitOf,
    total: DEAL_POINTS,
    note: tr.belote.cardPointsNote,
  };
}

/** The deal in words: no trump maker yet, each team its points, or one team taking everything. */
function verdictOf(
  tr: Dict,
  { entry, result, teamName }: Readonly<{ entry: DealEntry; result: KlaverjasResult | undefined; teamName: (team: TeamIndex) => string }>
): DealVerdictView {
  if (!result || entry.maker === undefined) return { text: tr.klaverjas.pickMaker, tone: 'muted' };
  const { maker, defense, made } = result;
  if (made && entry.kraak === 'none') return { text: tr.belote.madeBelote, tone: 'success' };
  const winner: TeamIndex = made === (entry.maker === 0) ? 0 : 1;

  return { text: tr.klaverjas.takesAll(teamName(winner), Math.max(maker, defense)), tone: made ? 'success' : 'danger' };
}
