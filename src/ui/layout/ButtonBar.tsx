import React from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import type { SpaceToken } from '@/theme/scale';
import { Button } from '@/ui/buttons/Button';
import { FooterInset } from './FooterInset';

/**
 * The bar's one button and the steps around it; `paddingBottom` adds to the safe area, or holds the keyboard's gap when that is larger,
 * and on the tab bar `paddingTop` is the space under the button while the keyboard is down.
 */
export interface ButtonBarProps {
  readonly label: string;
  readonly disabled: boolean;
  readonly onPress: () => void;
  readonly paddingTop: SpaceToken;
  readonly paddingX: SpaceToken;
  readonly paddingBottom: SpaceToken;
  /** What the button waits for: shown under its label, a press still reaching `onPress` (see Button). */
  readonly reason?: string | undefined;
}

/** A bar under a screen holding its one full-width button, clear of the home indicator. */
export function ButtonBar({ label, disabled, onPress, paddingTop, paddingX, paddingBottom, reason }: Readonly<ButtonBarProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <FooterInset
      ownPt={th.space[paddingBottom]}
      topPt={th.space[paddingTop]}
      style={{ paddingTop: th.space[paddingTop], paddingHorizontal: th.space[paddingX] }}
    >
      <Button label={label} onPress={onPress} disabled={disabled} reason={reason} />
    </FooterInset>
  );
}
