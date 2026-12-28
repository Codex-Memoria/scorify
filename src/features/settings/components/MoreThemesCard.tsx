import React from 'react';
import { View } from 'react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';
import { THEME_PREVIEW_RADIUS_PT, THEME_PREVIEW_SIZE_PT } from './ThemePreview';
import { useTextScale } from '@/ui/layout/useTextScale';
import { themeCardLayout } from '@/features/settings/utils/themeCardLayout';
import { BOXED_TEXT_SCALE } from '@/theme/scale';

/** A dashed placeholder announcing themes to come, after the ones on offer, in muted text rather than faded. */
export function MoreThemesCard(): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const layout = themeCardLayout(th, useTextScale());
  return (
    <View style={{ ...layout.frame, borderStyle: 'dashed', borderColor: th.colors.inputBorder }}>
      <View
        style={{
          width: THEME_PREVIEW_SIZE_PT,
          height: THEME_PREVIEW_SIZE_PT,
          borderRadius: THEME_PREVIEW_RADIUS_PT,
          // Muted text is 5.8:1 or more on surfaceAlt in every theme; on the border colour it is 2.37:1 in the contrast theme, under AA.
          backgroundColor: th.colors.surfaceAlt,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Body size="small" muted maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
          {tr.themes.soon}
        </Body>
      </View>
      <View style={layout.text}>
        <Title size="title" color={th.colors.onBgMuted}>
          {tr.themes.more}
        </Title>
        <Body size="small" muted tone="page">
          {tr.themes.moreSub}
        </Body>
      </View>
    </View>
  );
}
