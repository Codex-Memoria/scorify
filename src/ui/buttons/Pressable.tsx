import React from 'react';
import type { GestureResponderEvent, HostInstance, PressableProps as NativePressableProps } from 'react-native';
import { Pressable as NativePressable } from 'react-native';
import { useGhostPress } from './useGhostPress';

/** React Native's own props, and the area's handle for a caller that measures it. */
export interface PressableProps extends NativePressableProps {
  readonly ref?: React.Ref<HostInstance>;
}

/** React Native's pressable without the ghost of a press: every control of the app is built on it. */
export function Pressable({ onPress, ...props }: Readonly<PressableProps>): React.JSX.Element {
  const isGhost = useGhostPress();
  const press = (event: GestureResponderEvent): void => {
    if (!isGhost(event)) onPress?.(event);
  };

  return <NativePressable {...props} onPress={onPress ? press : undefined} />;
}
