import type { Dispatch } from 'react';
import { useEffect, useReducer, useState } from 'react';
import { usePreventRemove, useRouter } from 'expo-router';
import { boxName } from '@/catalog/guides';
import type { GameId } from '@/domain/game/ids';
import { toParticipantId } from '@/domain/game/ids';
import type { LineUpIssue } from '@/domain/game/newGame';
import { lineUpIssue, lineUpParticipants } from '@/domain/game/newGame';
import { isEveryTeamFilled, teamCountOf } from '@/domain/game/teams';
import type { Participant, Rules } from '@/domain/game/types';
import type { StartableGame } from '@/features/new-game/hooks/useGameToPlay';
import { useGameToPlay } from '@/features/new-game/hooks/useGameToPlay';
import type { TableModel } from '@/features/new-game/hooks/useNewGameTable';
import { useNewGameTable } from '@/features/new-game/hooks/useNewGameTable';
import type { KeepRulesModel } from '@/features/new-game/hooks/useKeepRules';
import { useKeepRules } from '@/features/new-game/hooks/useKeepRules';
import type { TeamMember } from '@/features/new-game/utils/lineUp';
import { launchReason, rulesRecap, stepAction } from '@/features/new-game/utils/newGameLabels';
import type { NewGameEvent, NewGameState, NewGameStep } from '@/features/new-game/utils/newGameReducer';
import { newGameReducer, newGameStart, nextStepOf, stepOf } from '@/features/new-game/utils/newGameReducer';
import { useAction } from '@/hooks/useAction';
import { usePlayers } from '@/store/selectors';
import { useParticipantName } from '@/hooks/useParticipantName';
import type { Dict } from '@/i18n';
import { useI18n, useT } from '@/i18n';
import type { ExpansionEdit } from '@/utils/expansionEdit';
import { expansionEditsOf } from '@/utils/expansionEdit';
import type { ApplyRulesChange, RulesEdit } from '@/utils/rulesEdit';
import { rulesEditOf } from '@/utils/rulesEdit';

/** The main button of a step: what it says, what it waits for and what it does. */
export interface StepButtonModel {
  readonly label: string;
  /** What the button waits for, until the line-up and the teams suit the rules. */
  readonly reason: string | undefined;
  readonly isStarting: boolean;
  /** Opens the next step, or starts the game. */
  readonly press: () => void;
  /** The rules the game is about to start with, over a button that starts it away from the rules step. */
  readonly recap: string | undefined;
}

/** The game being set up, what its screen shows, and its actions. */
export interface NewGameScreenModel extends Pick<NewGameState, 'rules' | 'assignment' | 'teamNames'> {
  readonly step: NewGameStep;
  readonly gameName: string;
  readonly isFromTemplate: boolean;
  readonly isRematch: boolean;
  /** Whether the header says how the game is won: not before the rules of a quick game are chosen. */
  readonly showsRules: boolean;
  /** The rules card: the target, round limit or win condition, and what changing them does. */
  readonly rulesEdit: RulesEdit;
  /** Whether these rules also become those of the next games. */
  readonly keepRules: KeepRulesModel;
  /** The expansions to play with or without, none for most games. */
  readonly expansions: readonly ExpansionEdit[];
  readonly table: TableModel;
  /** Who the game would start with now: the seats, or the teams. */
  readonly participants: readonly Participant[];
  /** The seats as the team line-up shows them. */
  readonly members: readonly TeamMember[];
  readonly button: StepButtonModel;
  /** Goes back to the step before, or leaves the new game from its first. */
  readonly back: () => void;
  /** What the back button is called: the first step of a new game goes back to the choice of the game. */
  readonly backLabel: string;
  readonly openPlayers: () => void;
  readonly openRules: () => void;
  /** Moves the person of this seat to the next team. */
  readonly moveMember: (seat: number) => void;
  readonly renameTeam: (team: number, name: string) => void;
}

/** What the steps ask for, in their words. */
type StepIntents = Pick<NewGameScreenModel, 'openPlayers' | 'openRules' | 'moveMember' | 'renameTeam'>;

/** The new game of the route's game, saved or from the catalogue, a quick game or a rematch: seats, teams, rules and start (decision 0007). */
export function useNewGameScreen(): NewGameScreenModel {
  const { tr, locale } = useI18n();
  const toPlay = useGameToPlay();
  const [state, dispatch] = useReducer(newGameReducer, toPlay.setup, newGameStart);
  const changeRules: ApplyRulesChange = (change) => dispatch({ type: 'rulesChanged', change });
  const { rules, seats, assignment, teamNames } = state;
  const issue = lineUpIssue(seats.length, rules);
  const table = useNewGameTable(state, dispatch, issue);
  const name = useParticipantName();
  const avatars = new Map(usePlayers().map((p) => [p.id, p.avatar]));
  const expansions = expansionEditsOf(rules, toPlay.expansions, changeRules);
  const exits = useStepExits(state, dispatch, toPlay.isRematch);
  const keepRules = useKeepRules(toPlay, rules);
  const button = useStepButton(toPlay, { state, dispatch, issue, exits, kept: keepRules.kept });
  const edit = rulesEditOf(rules, toPlay.defaults, !toPlay.isQuick, changeRules);
  const played = expansions.filter((e) => e.isPlayed).map((e) => boxName(e.name, locale));
  const isStartingHere = nextStepOf(state, toPlay.rulesDue) === undefined && stepOf(state) !== 'rules';

  return {
    rules,
    step: stepOf(state),
    assignment,
    teamNames,
    gameName: toPlay.gameName,
    isFromTemplate: !toPlay.isQuick,
    isRematch: toPlay.isRematch,
    showsRules: !toPlay.isQuick || state.areRulesSeen,
    // The switch says whether the change is for this game only: the card's own note would repeat it, then contradict it.
    rulesEdit: keepRules.isOffered ? { ...edit, change: undefined } : edit,
    keepRules,
    expansions,
    table,
    participants: lineUpParticipants(seats, { rules, assignment, teamNames }).map((seat, i) => ({ ...seat, id: toParticipantId(`${i}`) })),
    members: seats.map((seat) => ({ ...seat, name: name(seat), avatar: seat.playerId && avatars.get(seat.playerId) })),
    button: { ...button, recap: isStartingHere && toPlay.isSettable ? rulesRecap(tr, rules, played) : undefined },
    back: exits.back,
    backLabel: toPlay.isRematch || state.trail.length > 1 ? tr.common.back : tr.newGame.changeGame,
    ...stepIntentsOf(dispatch),
  };
}

/** What a step's button needs of the setup: its state, what changes it, what keeps the seats from the rules, how the game opens and the rules it keeps. */
interface StepButtonInput {
  readonly state: Readonly<NewGameState>;
  readonly dispatch: Dispatch<NewGameEvent>;
  readonly issue: LineUpIssue | undefined;
  readonly exits: StepExits;
  readonly kept: Rules | undefined;
}

/** The step's button, which opens the next step until none is left, then starts the game in place of this screen. */
function useStepButton(
  toPlay: Readonly<StartableGame>,
  { state, dispatch, issue, exits, kept }: Readonly<StepButtonInput>
): Omit<StepButtonModel, 'recap'> {
  const tr = useT();
  const { rules, seats, assignment, teamNames } = state;
  const next = nextStepOf(state, toPlay.rulesDue);
  const reason = stepReason(tr, state, issue);
  // Guarded: a second tap before the button greys out must not start a second game.
  const [press, isCreating] = useAction(async () => {
    if (reason || exits.isOpening) return;
    if (next) {
      dispatch({ type: 'stepOpened', step: next });
      return;
    }
    // Before the game: a failed save leaves nothing started, and trying again starts one game.
    if (kept) await toPlay.keepRules(kept);
    const game = await toPlay.start(rules, lineUpParticipants(seats, { rules, assignment, teamNames }));
    exits.openGame(game.id);
  });

  const isStarting = isCreating || exits.isOpening;

  return { label: stepAction(tr, next, isStarting), reason, isStarting, press };
}

/** What the step on screen waits for: a table that suits the rules, then, once the teams are open, someone in each of them. */
function stepReason(tr: Dict, state: Readonly<NewGameState>, issue: LineUpIssue | undefined): string | undefined {
  const { rules, assignment } = state;
  if (issue) return launchReason(tr, issue, rules);
  if (!rules.teamPlay || stepOf(state) === 'players') return undefined;

  return isEveryTeamFilled(assignment, teamCountOf(rules)) ? undefined : tr.teams.teamWithoutPlayer;
}

/** Leaving the step on screen: back to the one before it, or for the game just started. */
interface StepExits {
  readonly back: () => void;
  readonly openGame: (id: GameId) => void;
  /** Whether the started game is on its way, this screen still showing. */
  readonly isOpening: boolean;
}

/**
 * Going back through the steps, which the back gesture and Android's back button do too, down to leaving the screen.
 * Opening the started game lifts that guard first: it would also keep the game from taking this screen's place.
 */
function useStepExits({ trail }: Pick<NewGameState, 'trail'>, dispatch: Dispatch<NewGameEvent>, isRematch: boolean): StepExits {
  const router = useRouter();
  const [startedId, setStartedId] = useState<GameId | undefined>();
  const canStepBack = trail.length > 1;
  const stepBack = (): void => dispatch({ type: 'stepClosed' });
  usePreventRemove(canStepBack && startedId === undefined, stepBack);
  // Declared after the guard, so the guard is lifted in the same commit before the game opens.
  useEffect(() => {
    if (startedId === undefined) return;
    if (!isRematch) {
      router.replace(`/game/${startedId}`);
      return;
    }
    // The results a rematch was asked from would wait under its board, one more for each rematch.
    router.dismissAll();
    router.push(`/game/${startedId}`);
  }, [startedId, isRematch, router]);

  return { back: canStepBack ? stepBack : () => router.back(), openGame: setStartedId, isOpening: startedId !== undefined };
}

/** What the steps ask for, each as the reducer's event. */
function stepIntentsOf(dispatch: Dispatch<NewGameEvent>): StepIntents {
  return {
    openPlayers: () => dispatch({ type: 'stepOpened', step: 'players' }),
    openRules: () => dispatch({ type: 'stepOpened', step: 'rules' }),
    moveMember: (seat) => dispatch({ type: 'memberMoved', seat }),
    renameTeam: (team, name) => dispatch({ type: 'teamRenamed', team, name }),
  };
}
