import React from 'react';
import type { EndPart } from '@/features/round-entry/utils/roundEndText';
import { useTheme } from '@/theme/ThemeProvider';
import { InlineScore } from '@/ui/typography/InlineScore';

/** The parts of a banner's sentence. */
export interface BannerPartsProps {
  readonly parts: readonly EndPart[];
}

/** A banner's sentence, its scores set apart in the stage highlight. */
export function BannerParts({ parts }: Readonly<BannerPartsProps>): React.JSX.Element {
  const th = useTheme();

  return (
    <>
      {parts.map((part, i) =>
        typeof part === 'string' ? (
          <React.Fragment key={i}>{part}</React.Fragment>
        ) : (
          <InlineScore key={i} value={part.score} color={th.colors.stage.highlight} />
        )
      )}
    </>
  );
}
