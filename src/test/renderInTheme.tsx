import type React from 'react';
import type { ThemeId } from '@/theme/theme.types';
import { createMemoryStorage } from './fakes';
import { renderApp } from './render';

/** Renders `ui` with `themeId` as the stored theme, as on a phone that chose it. */
export async function renderInTheme(themeId: ThemeId, ui: React.ReactElement): Promise<void> {
  await renderApp(ui, createMemoryStorage({ theme: themeId }));
}
