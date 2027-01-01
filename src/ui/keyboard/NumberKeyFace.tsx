import React, { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { GestureResponderEvent, HostInstance, ViewStyle } from 'react-native';
import { Platform } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { withAlpha } from '@/theme/color';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { Pressable } from '@/ui/buttons/Pressable';
import { pressShadow } from '@/ui/buttons/pressShadow';
import { moveScreenReaderFocusTo } from '@/ui/feedback/screenReaderFocus';
import type { KeyTouchOptions } from './useKeyTouch';
import { useKeyTouch } from './useKeyTouch';

/** A key's action, what a screen reader calls it, and what is drawn on it. */
export interface NumberKeyFaceProps extends Omit<KeyTouchOptions, 'reachPt'> {
  /** Writes in the field, changes or leaves what is written, or leads on in the theme's main colour. */
  readonly kind?: 'character' | 'tool' | 'main';
  /** The field the screen reader comes to this key for: the keys are read last on the page, far from it. */
  readonly readFor?: string | undefined;
  readonly style?: ViewStyle;
  readonly children: React.ReactNode;
}

type KeyLook = ViewStyle & { readonly shadow: string | undefined; readonly pressDepth: number };

/** VoiceOver types on a key as the finger lifts, if the user set it so; Android's key role names a class that only keyboards use. */
const KEY_ROLE = Platform.OS === 'ios' ? 'keyboardkey' : 'button';
/** How much of the text's colour greys a tool key: one step off the pad in every theme, the darkest included. */
const TOOL_TINT = 0.13;

/** A key of the number pad or of the bar above the phone's keyboard, at least one touch target high. */
export function NumberKeyFace({
  label,
  onPress,
  onTakeBack,
  isRepeating,
  kind = 'character',
  readFor,
  style,
  children,
}: Readonly<NumberKeyFaceProps>): React.JSX.Element {
  const th = useTheme();
  const reachPt = th.space.xs;
  const { gesture, pressed, onLayout } = useKeyTouch({ label, onPress, onTakeBack, isRepeating, reachPt });
  const key = useReaderCall(readFor);
  const { shadow, pressDepth, ...look } = keyLook(th, kind);

  return (
    <GestureDetector gesture={gesture}>
      <Pressable
        ref={key}
        hitSlop={reachPt}
        onLayout={onLayout}
        onPress={(event) => {
          if (isWithoutTouch(event)) onPress();
        }}
        // VoiceOver would otherwise act a finger's touch out, for the gesture to notice.
        onAccessibilityTap={onPress}
        accessibilityRole={KEY_ROLE}
        // The key's own sound comes as the finger lands.
        android_disableSound
        accessibilityLabel={label}
        style={{
          minHeight: th.size.touch,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: th.radius.controlLarge,
          borderWidth: th.border.regular,
          borderColor: th.colors.outlineSoft,
          ...look,
          ...pressShadow(shadow, pressed, pressDepth),
          opacity: pressed ? th.opacity.pressedSurface : 1,
          ...style,
        }}
      >
        {children}
      </Pressable>
    </GestureDetector>
  );
}

/** The key the screen reader comes to, each time a field calls it there. */
function useReaderCall(readFor: string | undefined): RefObject<HostInstance | null> {
  const key = useRef<HostInstance>(null);
  useEffect(() => {
    if (readFor !== undefined) moveScreenReaderFocusTo(key.current);
  }, [readFor]);

  return key;
}

/** Whether TalkBack made the press: it carries no time, and no finger landed on the key. */
function isWithoutTouch({ nativeEvent }: GestureResponderEvent): boolean {
  return (nativeEvent.timestamp as number | undefined) === undefined;
}

/** The look of the app's own buttons: a stepper's for what writes, flat for the tools, the main button's to lead on. */
function keyLook(th: Theme, kind: NonNullable<NumberKeyFaceProps['kind']>): KeyLook {
  const { bg, shadow, pressDepth } = th.button.primary;
  if (kind === 'main') return { backgroundColor: bg, shadow, pressDepth };
  if (kind === 'tool') return { backgroundColor: withAlpha(th.colors.text, TOOL_TINT), shadow: undefined, pressDepth: 0 };

  return { backgroundColor: th.colors.surface, shadow: th.shadow.button, pressDepth };
}
