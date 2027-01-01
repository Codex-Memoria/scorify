import React from 'react';
import type { KeyboardTypeOptions } from 'react-native';
import { Platform, View } from 'react-native';
import type { ScoreFieldProps, ScoreKind } from '@/features/round-entry/utils/scoreField';
import { useScoreEntry } from '@/features/round-entry/hooks/useScoreEntry';
import { useScoreFieldFocus } from '@/features/round-entry/hooks/useScoreFieldFocus';
import { useTheme } from '@/theme/ThemeProvider';
import { TextField } from '@/ui/forms/TextField';

/**
 * A score field the phone's keyboard types in, or the app's own keys. It is a text field either way, so that a physical keyboard, a paste
 * or a voice writes in it too.
 */
export function ScoreField({ field, takes, box, look, chained, isOnPad, events }: Readonly<ScoreFieldProps>): React.JSX.Element {
  const th = useTheme();
  const entry = useScoreEntry({ field, takes, chained, isOnPad, events });
  const { blockRef, inputRef, onChangeText } = entry;
  const { isTyped, ...focusEvents } = useScoreFieldFocus(entry, { field, chained, isOnPad });

  return (
    <View ref={blockRef} style={box}>
      <TextField
        {...field}
        {...focusEvents}
        ref={inputRef}
        {...(chained && { submitBehavior: chained.submitBehavior, onSubmitEditing: chained.onSubmitEditing })}
        // On iOS it would bring back React Native's own button above the pad, over the field typed in.
        {...(chained && Platform.OS !== 'ios' && { returnKeyType: chained.returnKeyType })}
        keyboardType={keyboardOf(takes)}
        showSoftInputOnFocus={!isOnPad}
        // The pad writes at the end of the number, wherever the caret stands.
        caretHidden={isOnPad}
        // Android selects the text again the first time a field typed in changes size, as when a lone minus is refused.
        selectTextOnFocus={!isTyped}
        onChangeText={onChangeText}
        style={[look, isOnPad && isTyped && { borderWidth: th.border.heavy, borderColor: th.colors.accent }]}
      />
    </View>
  );
}

/** Android's numeric keyboard has the minus its number pad lacks; an iPhone has it on no pad, and its sign comes from the bar. */
function keyboardOf(takes: ScoreKind): KeyboardTypeOptions {
  if (takes === 'halves') return 'decimal-pad';

  return takes === 'signed' && Platform.OS === 'android' ? 'numeric' : 'number-pad';
}
