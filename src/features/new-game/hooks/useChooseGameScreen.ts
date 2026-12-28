import { useRouter } from 'expo-router';
import { useGamesList } from '@/hooks/useGamesList';
import type { GamesListModel } from '@/hooks/useGamesList';
import type { GameEntry } from '@/utils/gameSections';

/** The games to choose from, and where each choice leads. */
export interface ChooseGameScreenModel {
  readonly list: GamesListModel;
  /** Goes on to the new game: a catalogue game becomes the user's own when that game starts. */
  readonly choose: (entry: GameEntry) => void;
  readonly createGame: () => void;
  readonly close: () => void;
}

/** The games list of the new game, and what each choice opens (decision 0007). */
export function useChooseGameScreen(): ChooseGameScreenModel {
  const router = useRouter();
  const list = useGamesList();
  return {
    list,
    choose: (entry) =>
      router.replace({
        pathname: '/game/new',
        params: entry.kind === 'mine' ? { templateId: entry.template.id } : { catalogId: entry.game.id },
      }),
    createGame: () => router.replace({ pathname: '/games/[id]', params: { id: 'new' } }),
    close: () => router.back(),
  };
}
