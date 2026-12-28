import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { BRAND_TEXT_SCALE } from '@/theme/scale';
import { Row } from '@/ui/layout/Row';
import { Title } from '@/ui/typography/Title';
import { PodiumStepsMark } from './PodiumStepsMark';

/** The app's name: a brand, so no dictionary translates it. */
const APP_NAME = 'Scorify';

const LETTERING_PT = 30;
const MARK_HEIGHT_PT = 24;

/** The app's mark and name in the theme's display face and colours, read by screen readers as the name alone. */
export function Logo(): React.JSX.Element {
  const th = useTheme();

  return (
    <Row align="flex-end" gap="md" accessible accessibilityRole="header" accessibilityLabel={APP_NAME}>
      <PodiumStepsMark heightPt={MARK_HEIGHT_PT} ink={th.colors.onBg} accent={th.colors.stage.highlight} />
      <Title size={{ pt: LETTERING_PT }} color={th.colors.onBg} maxFontSizeMultiplier={BRAND_TEXT_SCALE} style={{ lineHeight: LETTERING_PT }}>
        {APP_NAME}
      </Title>
    </Row>
  );
}
