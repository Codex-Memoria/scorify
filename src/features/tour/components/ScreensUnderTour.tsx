import React from 'react';
import { View } from 'react-native';
import { useHeldLayer } from '@/features/tour/hooks/useHeldLayer';

/** The screens the tour runs over. */
export interface ScreensUnderTourProps {
  /** The screens of the app. */
  readonly children: React.ReactNode;
}

/** Hides the app's screens from Android screen readers while the tour's layer holds them. */
export function ScreensUnderTour({ children }: Readonly<ScreensUnderTourProps>): React.JSX.Element {
  const isHeld = useHeldLayer() !== undefined;
  return (
    <View style={{ flex: 1 }} importantForAccessibility={isHeld ? 'no-hide-descendants' : 'auto'}>
      {children}
    </View>
  );
}
