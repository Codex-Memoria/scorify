import React, { useEffect, useImperativeHandle } from 'react';
import { View } from 'react-native';
import type { ScoreFieldProps } from '@/features/round-entry/utils/scoreField';
import { useScoreEntry } from '@/features/round-entry/hooks/useScoreEntry';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { useNumberEntry } from '@/ui/keyboard/NumberEntryProvider';
import { TextField } from '@/ui/forms/TextField';

/**
 * A score field the app's own keys type in: drawn as a text field, but a button to the phone, whose keyboard stays down. Its first digit
 * replaces what it holds, as a field reached on the phone's keyboard has its text selected.
 */
export function PadScoreInput({ field, takes, box, look, chained, events }: Readonly<ScoreFieldProps>): React.JSX.Element {
  const th = useTheme();
  const { id, blockRef, enter, leave } = useScoreEntry({
    field,
    takes,
    submitKey: chained?.returnKeyType ?? 'done',
    submit: chained?.onSubmitEditing ?? (() => leave()),
    isOnPad: true,
    events,
  });
  const isTyped = useNumberEntry()?.id === id;
  const isLocked = !field.editable;
  useImperativeHandle(chained?.ref, () => ({ focus: () => enter('key'), blur: leave }));
  // Locking a field takes the phone's keyboard away from it; the pad must be told.
  useEffect(() => {
    if (isLocked && isTyped) leave();
  }, [isLocked, isTyped, leave]);

  return (
    <Pressable
      ref={blockRef}
      onPress={() => {
        if (!isTyped) enter('touch');
      }}
      disabled={isLocked}
      accessibilityRole="button"
      accessibilityLabel={field.label}
      accessibilityHint={field.hint}
      accessibilityValue={{ text: field.value }}
      accessibilityState={{ selected: isTyped, disabled: isLocked }}
      style={box}
    >
      <View aria-hidden pointerEvents="none">
        <TextField {...field} editable={false} style={[look, isTyped && { borderWidth: th.border.heavy, borderColor: th.colors.accent }]} />
      </View>
    </Pressable>
  );
}
