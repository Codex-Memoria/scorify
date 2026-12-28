import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import type { Rect } from '@/lib/rect';
import { Tappable } from '@/ui/buttons/Tappable';
import { NameBubble } from '@/ui/feedback/NameBubble';
import { useScreenReaderEnabled } from '@/ui/feedback/useScreenReaderEnabled';
import { windowRectOf } from '@/ui/layout/windowRectOf';

/** A name there is no room to write, and the avatar or pictogram that stands for it. */
export interface NameOnTouchProps {
  readonly name: string;
  readonly children: React.ReactNode;
}

/** What stands for a name that does not fit: touched, it shows the name in a bubble. */
export function NameOnTouch({ name, children }: Readonly<NameOnTouchProps>): React.JSX.Element {
  const isRead = useScreenReaderEnabled();
  const target = useRef<React.ComponentRef<typeof View>>(null);
  const [anchor, setAnchor] = useState<Rect>();
  // A screen reader says the name itself: a button that shows it would do nothing for its user.
  if (isRead) {
    return (
      <View accessible accessibilityRole="header" accessibilityLabel={name}>
        {children}
      </View>
    );
  }
  const showName = async (): Promise<void> => {
    if (target.current) setAnchor(await windowRectOf(target.current));
  };

  return (
    <>
      <Tappable ref={target} onPress={() => void showName()} accessibilityRole="button" accessibilityLabel={name}>
        {children}
      </Tappable>
      {anchor ? <NameBubble name={name} anchor={anchor} onClose={() => setAnchor(undefined)} /> : null}
    </>
  );
}
