import React from 'react';
import type { LayoutChangeEvent, ViewStyle } from 'react-native';
import { View } from 'react-native';
import { Settings } from 'lucide-react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { BOXED_TEXT_SCALE } from '@/theme/scale';
import { useHomeHeaderFit } from '@/features/home/hooks/useHomeHeaderFit';
import { useTourTarget } from '@/hooks/useTourTarget';
import { Logo } from '@/ui/brand/Logo';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Tappable } from '@/ui/buttons/Tappable';
import type { TourTargetProps } from '@/ui/tour/TourTargetProps';

/** What the settings button opens. The theme is chosen there, not from the home. */
export interface HomeHeaderProps {
  readonly onSettings: () => void;
}

interface SettingsActionProps {
  readonly onPress: () => void;
  /** Makes the button the place the guided tour points at; the copy that is only measured has none. */
  readonly tourTarget?: TourTargetProps;
  /** Writes the word under the gear; without it the gear is named for screen readers alone. */
  readonly showWord: boolean;
}

interface MeasuredCopyProps {
  readonly testID: string;
  readonly onLayout: (event: LayoutChangeEvent) => void;
  readonly children: React.ReactNode;
}

/** The size of the logo's lettering. */
const LOGO_SIZE_PT = 30;

/** Out of the layout and out of sight; `pointerEvents="none"`, not its place, keeps it from taking a touch. */
const MEASURED_COPY: ViewStyle = { position: 'absolute', top: 0, right: 0, opacity: 0 };

/**
 * The logo and the settings button, the same in every theme: the gear carries its word and drops it when the row
 * cannot hold both; its full width is read off a copy hidden from touch and from screen readers.
 */
export function HomeHeader({ onSettings }: Readonly<HomeHeaderProps>): React.JSX.Element {
  const th = useTheme();
  const { fit, measure } = useHomeHeaderFit();
  const tourTarget = useTourTarget('home.settings');
  return (
    <Row align="center" justify="space-between" onLayout={measure('rowPt')} testID="home-header">
      <View onLayout={measure('logoPt')} testID="home-logo">
        <Logo sizePt={LOGO_SIZE_PT} color={th.colors.onBg} />
      </View>
      <SettingsAction onPress={onSettings} showWord={fit === 'word'} tourTarget={tourTarget} />
      <MeasuredCopy testID="home-settings-copy" onLayout={measure('wordedSettingsPt')}>
        <SettingsAction onPress={onSettings} showWord />
      </MeasuredCopy>
    </Row>
  );
}

/** The gear with its word under it, as an icon alone is no universal sign for the settings; the icon alone when the row has no room. */
function SettingsAction({ onPress, showWord, tourTarget }: Readonly<SettingsActionProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Tappable
      {...tourTarget}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={tr.home.settings}
      hitSlop={th.space.xs}
      style={{
        minWidth: th.size.touch,
        minHeight: th.size.touch,
        paddingHorizontal: th.space.sm,
        paddingVertical: th.space.xs,
        borderRadius: th.radius.control,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: th.colors.homeAction.bg,
      }}
    >
      <Settings size={th.size.iconLg} color={th.colors.homeAction.icon} strokeWidth={th.stroke.regular} />
      {showWord ? (
        // Capped: the header row has only the width left beside the logo, which the largest text sizes would take.
        <Body size="footnote" weight="semi" color={th.colors.homeAction.label} maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
          {tr.home.settings}
        </Body>
      ) : null}
    </Tappable>
  );
}

/** A button laid out in its fullest form for its width alone: no touch, and no screen reader reaches it. */
function MeasuredCopy({ testID, onLayout, children }: Readonly<MeasuredCopyProps>): React.JSX.Element {
  return (
    <View
      style={MEASURED_COPY}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={onLayout}
      testID={testID}
    >
      {children}
    </View>
  );
}
