import type { Dispatch } from 'react';
import { avatarOfPlace } from '@/domain/avatars/avatars';
import type { LineUpIssue } from '@/domain/game/newGame';
import { checkGuestName } from '@/domain/game/newGame';
import { freeSeatPlace } from '@/features/new-game/utils/freeSeatPlace';
import type { Person, Seat } from '@/features/new-game/utils/lineUp';
import { lineUpHint } from '@/features/new-game/utils/newGameLabels';
import type { NewGameEvent, NewGameState } from '@/features/new-game/utils/newGameReducer';
import { useAction } from '@/hooks/useAction';
import { useServices } from '@/hooks/useServices';
import { useT } from '@/i18n';
import { usePlayers } from '@/store/selectors';

/** Who sits at the table, the form that seats someone new, and what changing them does. */
export interface TableModel extends Pick<NewGameState, 'seats' | 'draftName' | 'asGuest'> {
  readonly people: readonly Person[];
  /** What keeps the line-up from suiting the rules, or else how to seat players. */
  readonly hint: string;
  /** Seats the person typed in the form, saved as a player unless marked as a guest. */
  readonly addPerson: () => void;
  /** Seats a saved player, or takes them off the table. */
  readonly togglePerson: (person: Person) => void;
  readonly removeGuest: (guest: Seat) => void;
  /** Opens the form that seats someone new. */
  readonly openAdd: () => void;
  readonly setDraftName: (name: string) => void;
  /** Whether the person typed in the form joins as a guest rather than a saved player. */
  readonly chooseGuest: (asGuest: boolean) => void;
}

/** What the table asks for, in its words. */
type TableIntents = Pick<TableModel, 'togglePerson' | 'removeGuest' | 'openAdd' | 'setDraftName' | 'chooseGuest'>;

/** Who sits at the table, who else could, and the form that seats someone new. */
export function useNewGameTable(state: Readonly<NewGameState>, dispatch: Dispatch<NewGameEvent>, issue: LineUpIssue | undefined): TableModel {
  const tr = useT();
  const players = usePlayers();
  const addPerson = useAddPerson(state, dispatch);
  const { rules, seats } = state;
  return {
    seats,
    draftName: state.draftName,
    asGuest: state.asGuest,
    people: players,
    hint: lineUpHint(tr, { issue, rules, seats }),
    addPerson,
    ...tableIntentsOf(dispatch),
  };
}

/** What the table asks for, each as the reducer's event. */
function tableIntentsOf(dispatch: Dispatch<NewGameEvent>): TableIntents {
  return {
    togglePerson: (person) => dispatch({ type: 'personToggled', person }),
    removeGuest: (guest) => dispatch({ type: 'guestRemoved', guest }),
    openAdd: () => dispatch({ type: 'addOpened' }),
    setDraftName: (draft) => dispatch({ type: 'draftNameChanged', name: draft }),
    chooseGuest: (asGuest) => dispatch({ type: 'asGuestChosen', asGuest }),
  };
}

/** Seats the typed name, guarded: a double tap would save the same name twice. */
function useAddPerson(state: Readonly<NewGameState>, dispatch: Dispatch<NewGameEvent>): () => void {
  const tr = useT();
  const players = usePlayers();
  const services = useServices();
  const [addPerson] = useAction(
    async () => {
      const name = state.draftName?.trim();
      if (!name) {
        dispatch({ type: 'addClosed' });
        return;
      }
      const color = freeSeatPlace(state.seats);
      if (state.asGuest) {
        checkGuestName(state.seats, name);
        dispatch({ type: 'seatAdded', seat: { guestName: name, color } });
        return;
      }
      const player = await services.players.save({ name, avatar: avatarOfPlace(color, new Set(players.map((p) => p.avatar))) });
      dispatch({ type: 'seatAdded', seat: { playerId: player.id, color } });
    },
    { fallback: tr.errors.saveFailed }
  );
  return addPerson;
}
