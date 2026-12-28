import type { StoreApi } from 'zustand';
import { createStore } from 'zustand';
import type { AppSlice } from './slices/appSlice';
import { createAppSlice } from './slices/appSlice';
import type { GamesSlice } from './slices/gamesSlice';
import { createGamesSlice } from './slices/gamesSlice';
import type { PlayersSlice } from './slices/playersSlice';
import { createPlayersSlice } from './slices/playersSlice';
import type { TemplatesSlice } from './slices/templatesSlice';
import { createTemplatesSlice } from './slices/templatesSlice';
import type { TourSlice } from './slices/tourSlice';
import { createTourSlice } from './slices/tourSlice';

/** Everything the app shows, and the synchronous setters the services change it with. */
export type AppState = PlayersSlice & TemplatesSlice & GamesSlice & AppSlice & TourSlice;

/** The app's single store: services write it, views read it through selectors.ts (decision 0008). */
export type AppStore = StoreApi<AppState>;

/** Builds the store from its slices, empty and not ready (decision 0009). */
export function createAppStore(): AppStore {
  return createStore<AppState>()((...args) => ({
    ...createPlayersSlice(...args),
    ...createTemplatesSlice(...args),
    ...createGamesSlice(...args),
    ...createAppSlice(...args),
    ...createTourSlice(...args),
  }));
}
