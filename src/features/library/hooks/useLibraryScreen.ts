import { useRouter } from 'expo-router';
import { useGamesList } from '@/hooks/useGamesList';
import type { GamesListModel } from '@/hooks/useGamesList';
import type { GameEntry } from '@/utils/gameSections';

/** What the Jeux tab lists, and where its button and cards lead. */
export interface LibraryScreenState {
  readonly list: GamesListModel;
  readonly createTemplate: () => void;
  /** Opens the game's guide, which offers to play it or to change its rules. */
  readonly open: (entry: GameEntry) => void;
}

/** The Jeux tab's games list and its navigation (decisions 0007, 0021). */
export function useLibraryScreen(): LibraryScreenState {
  const router = useRouter();
  const list = useGamesList();
  return {
    list,
    createTemplate: () => router.push({ pathname: '/games/[id]', params: { id: 'new' } }),
    open: (entry) => router.push({ pathname: '/games/guide', params: guideParams(entry) }),
  };
}

/** A game coming from the catalogue opens its catalogue guide; a game made by hand, its own. */
function guideParams(entry: GameEntry): { readonly catalogId: string } | { readonly templateId: string } {
  if (entry.kind === 'catalogue') return { catalogId: entry.game.id };
  return entry.catalog ? { catalogId: entry.catalog.id } : { templateId: entry.template.id };
}
