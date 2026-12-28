import React from 'react';
import { Flag } from 'lucide-react-native';
import { BannerParts } from '@/features/round-entry/components/BannerParts';
import { finalRoundParts, finalRoundText } from '@/features/round-entry/utils/roundEndText';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Banner } from '@/ui/feedback/Banner';
import type { FinalRoundNotice } from '@/utils/finalRoundNotice';

/** The last turn the round gives. */
export interface FinalRoundBannerProps {
  readonly notice: FinalRoundNotice;
}

/** The dark banner saying that the game goes on: who reached the target, and who plays a last turn. */
export function FinalRoundBanner({ notice }: Readonly<FinalRoundBannerProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const text = finalRoundText(tr, notice);
  return (
    <Banner
      tone="dark"
      role="text"
      size="callout"
      announcement={text}
      icon={<Flag size={th.size.iconLg} color={th.colors.stage.highlight} strokeWidth={th.stroke.regular} />}
      label={text}
    >
      <BannerParts parts={finalRoundParts(tr, notice)} />
    </Banner>
  );
}
