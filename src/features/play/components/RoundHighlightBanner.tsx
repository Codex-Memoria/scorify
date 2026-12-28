import React from 'react';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';
import type { ShownHighlight } from '@/features/play/hooks/useRoundHighlight';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { RoundHighlightIcon } from './RoundHighlightIcon';
import { Tappable } from '@/ui/buttons/Tappable';
import { Body } from '@/ui/typography/Body';
import { useAnnounce } from '@/ui/feedback/useAnnounce';

/** The highlight to tell, and closing it on a tap. */
export interface RoundHighlightBannerProps {
  readonly highlight: ShownHighlight;
  readonly onClose: () => void;
}

/** Tells a round's highlight, sliding in from below; a tap closes it. */
export function RoundHighlightBanner({ highlight, onClose }: Readonly<RoundHighlightBannerProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  useAnnounce(highlight.text, { when: 'shown' });
  return (
    <Animated.View entering={FadeInDown.springify()} exiting={FadeOut.duration(200)}>
      <Tappable
        onPress={onClose}
        accessibilityRole="alert"
        accessibilityHint={tr.common.tapToClose}
        accessibilityLiveRegion="polite"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: th.space.md,
          paddingVertical: th.space.md,
          paddingHorizontal: th.space.lg,
          borderRadius: th.radius.card,
          backgroundColor: th.colors.primarySoft,
          borderWidth: 1,
          borderColor: th.colors.primary,
          boxShadow: th.shadow.raised,
        }}
      >
        <RoundHighlightIcon id={highlight.id} color={th.colors.accent} />
        <Body size="body" weight="bold" style={{ flex: 1 }}>
          {highlight.text}
        </Body>
      </Tappable>
    </Animated.View>
  );
}
