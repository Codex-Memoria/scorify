import React from 'react';
import type { KeyboardTypeOptions } from 'react-native';
import { Keyboard, Platform, View } from 'react-native';
import type { ScoreFieldProps, ScoreKind } from '@/features/round-entry/utils/scoreField';
import { useScoreEntry } from '@/features/round-entry/hooks/useScoreEntry';
import { useNumberEntry } from '@/ui/keyboard/NumberEntryProvider';
import { TextField } from '@/ui/forms/TextField';

/** A score field the phone's keyboard types in; the page draws what an iPhone's number pad lacks in a bar above it. */
export function KeyboardScoreInput({ field, takes, box, look, chained, events }: Readonly<ScoreFieldProps>): React.JSX.Element {
  const { id, blockRef, enter, leave } = useScoreEntry({
    field,
    takes,
    submitKey: chained?.returnKeyType ?? 'done',
    submit: chained?.onSubmitEditing ?? Keyboard.dismiss,
    isOnPad: false,
    events,
  });
  const isTyped = useNumberEntry()?.id === id;

  return (
    <View ref={blockRef} style={box}>
      <TextField
        {...field}
        {...(chained && { ref: chained.ref, submitBehavior: chained.submitBehavior, onSubmitEditing: chained.onSubmitEditing })}
        // On iOS it would bring back React Native's own button above the pad, over the field typed in.
        {...(chained && Platform.OS !== 'ios' && { returnKeyType: chained.returnKeyType })}
        keyboardType={keyboardOf(takes)}
        // Android selects the text again the first time a field typed in changes size, as when a lone minus is refused.
        selectTextOnFocus={!isTyped}
        onChangeText={events.onChangeText}
        onFocus={() => enter('touch')}
        onBlur={leave}
        style={look}
      />
    </View>
  );
}

/** Android's numeric keyboard has the minus its number pad lacks; an iPhone has it on no pad, and its sign comes from the bar. */
function keyboardOf(takes: ScoreKind): KeyboardTypeOptions {
  if (takes === 'halves') return 'decimal-pad';

  return takes === 'signed' && Platform.OS === 'android' ? 'numeric' : 'number-pad';
}
