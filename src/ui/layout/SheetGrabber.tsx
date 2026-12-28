import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

/** Which band the handle sits on: the sheet's surface or its dark header. */
export interface SheetGrabberProps {
  readonly onHero?: boolean;
}

/** The testID of the handle, which no role or label finds. */
export const SHEET_GRABBER_TEST_ID = 'sheet-grabber';

/** The handle's size, as iOS draws its own. */
const GRABBER = { widthPt: 40, heightPt: 5 } as const;

/** The handle of a bottom sheet: it marks a sheet that can be swiped away, and no screen reader reads it. */
export function SheetGrabber({ onHero = false }: Readonly<SheetGrabberProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <View
      testID={SHEET_GRABBER_TEST_ID}
      style={{
        width: GRABBER.widthPt,
        height: GRABBER.heightPt,
        borderRadius: th.radius.pill,
        backgroundColor: onHero ? th.colors.heroMuted : th.colors.inputBorder,
        alignSelf: 'center',
        marginTop: th.space.sm,
      }}
    />
  );
}
