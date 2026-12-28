import React from 'react';
import { Trophy } from 'lucide-react-native';
import { BannerParts } from '@/features/round-entry/components/BannerParts';
import type { RoundEnd } from '@/features/round-entry/utils/roundEnd';
import { endParts, roundEndAnnouncement, roundEndText } from '@/features/round-entry/utils/roundEndText';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Banner } from '@/ui/feedback/Banner';

/** Why validating the round ends the game. */
export interface RoundEndBannerProps {
  readonly end: RoundEnd;
}

/** The dark banner saying that validating ends the game: who crosses the target or that it is the last round, and who wins. */
export function RoundEndBanner({ end }: Readonly<RoundEndBannerProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Banner
      tone="dark"
      role="text"
      size="callout"
      announcement={roundEndAnnouncement(tr, end)}
      icon={<Trophy size={th.size.iconLg} color={th.colors.stage.highlight} strokeWidth={th.stroke.regular} />}
      label={roundEndText(tr, end)}
    >
      <BannerParts parts={endParts(tr, end)} />
    </Banner>
  );
}
