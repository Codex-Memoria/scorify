import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { BRAND_TEXT_SCALE } from '@/theme/scale';
import { Row } from '@/ui/layout/Row';
import { Title } from '@/ui/typography/Title';
import { emblemBox } from './emblemBox';
import { LetterI } from './LetterI';
import { emblemAspect, THEME_EMBLEMS } from './themeEmblems';
import { ThemeMark } from './ThemeMark';

/** The size of the logo's lettering, and its ink for the ground it is drawn on. */
export interface LogoProps {
  readonly sizePt: number;
  readonly color: string;
}

/** The app's name: a brand, so no dictionary translates it. */
const APP_NAME = 'Scorify';
/** The name's letters before its « i » and after it, for a theme that draws the « i » itself. */
const [BEFORE_I, AFTER_I] = APP_NAME.split('i');

/** Room above the lettering, for the accents of its face. */
const LEADING_PT = 4;

/** The theme's emblem and the app's name in its display face, read by screen readers as the name alone. */
export function Logo({ sizePt, color }: Readonly<LogoProps>): React.JSX.Element {
  const th = useTheme();
  const emblem = THEME_EMBLEMS[th.id];
  const box = emblemBox({ sizePt, aspect: emblemAspect(emblem) });

  return (
    <Row align="center" accessible accessibilityRole="header" accessibilityLabel={APP_NAME}>
      <View style={{ marginEnd: box.gapPt }}>
        <ThemeMark themeId={th.id} widthPt={box.widthPt} heightPt={box.heightPt} />
      </View>
      <Title size={{ pt: sizePt }} color={color} maxFontSizeMultiplier={BRAND_TEXT_SCALE} style={{ lineHeight: sizePt + LEADING_PT }}>
        {emblem.kind === 'symbol' ? (
          <>
            {BEFORE_I}
            <LetterI sizePt={sizePt} palette={emblem.palette} />
            {AFTER_I}
          </>
        ) : (
          APP_NAME
        )}
      </Title>
    </Row>
  );
}
