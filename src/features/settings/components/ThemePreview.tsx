import React from 'react';
import { View } from 'react-native';
import type { Theme } from '@/theme/theme.types';
import { ThemeMark } from '@/ui/brand/ThemeMark';

/** The theme the miniature draws, in its own colours rather than the current theme's. */
export interface ThemePreviewProps {
  readonly theme: Theme;
}

/** The miniature's side: a fixed thumbnail, which the « more themes » placeholder matches. */
export const THEME_PREVIEW_SIZE_PT = 96;
/** The miniature's corner radius, shared by the « more themes » placeholder. */
export const THEME_PREVIEW_RADIUS_PT = 10;
/** The emblem's square box, which leaves a margin of the miniature around it. */
const EMBLEM_SIZE_PT = 72;

/** Miniature of a theme: its emblem on its background. The theme card names it. */
export function ThemePreview({ theme }: Readonly<ThemePreviewProps>): React.JSX.Element {
  const c = theme.colors;
  return (
    <View
      style={{
        width: THEME_PREVIEW_SIZE_PT,
        height: THEME_PREVIEW_SIZE_PT,
        borderRadius: THEME_PREVIEW_RADIUS_PT,
        backgroundColor: c.bg,
        borderWidth: 1,
        borderColor: c.border,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <ThemeMark themeId={theme.id} widthPt={EMBLEM_SIZE_PT} heightPt={EMBLEM_SIZE_PT} />
    </View>
  );
}
