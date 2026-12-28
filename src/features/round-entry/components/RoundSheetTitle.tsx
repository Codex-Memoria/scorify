import React from 'react';
import { useRoundWording } from '@/hooks/useRoundWording';
import { pad2 } from '@/lib/format';
import { useTheme } from '@/theme/ThemeProvider';
import { Score } from '@/ui/typography/Score';
import { Title } from '@/ui/typography/Title';

/** The round the sheet enters, and whether it corrects a saved one. */
export interface RoundSheetTitleProps {
  readonly roundNumber: number;
  readonly isEditing: boolean;
}

/** The round's name and number on the dark header band, or that a saved one is being corrected. */
export function RoundSheetTitle({ roundNumber, isEditing }: Readonly<RoundSheetTitleProps>): React.JSX.Element {
  const th = useTheme();
  const words = useRoundWording();
  const title = isEditing ? words.editTitle : words.name;

  return (
    // One run of text joined by a no-break space: a title that wraps takes its number along, clear of the timer (decision 0014).
    <Title size="headline" color={th.colors.onHero} accessibilityRole="header" accessibilityLabel={`${title} ${roundNumber}`}>
      {`${title}\u00a0`}
      <Score size="headline" bold color={th.colors.stage.highlight}>
        {pad2(roundNumber)}
      </Score>
    </Title>
  );
}
