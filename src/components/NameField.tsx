import React from 'react';
import { nameInputLimit, reachesNameLimit, SEAT_NAME_MAX_LENGTH } from '@/domain/game/playerNames';
import { useT } from '@/i18n';
import { announce } from '@/ui/feedback/useAnnounce';
import type { TextFieldProps } from '@/ui/forms/TextField';
import { TextField } from '@/ui/forms/TextField';
import { Column } from '@/ui/layout/Column';
import type { Tone } from '@/ui/layout/tone';
import { useRevealWhenFocused } from '@/ui/layout/useRevealWhenFocused';
import { Body } from '@/ui/typography/Body';

/** A name field's value and events, its look and the background the counter under it sits on. */
export interface NameFieldProps extends Omit<TextFieldProps, 'value' | 'onChangeText' | 'maxLength'> {
  readonly value: string;
  readonly onChangeText: (name: string) => void;
  /** Takes the free width of its row, the counter included. */
  readonly grow?: boolean;
  readonly tone?: Extract<Tone, 'surface' | 'page'>;
}

/**
 * A name typed for a player, a guest or a team, held to the name limit with a counter under it. A screen reader hears the limit
 * once, as the hint, and is told when it is reached, never per letter; the focused field keeps its counter above the footer.
 */
export function NameField({
  value,
  onChangeText,
  onFocus,
  onBlur,
  hint,
  grow = false,
  tone = 'surface',
  ...field
}: Readonly<NameFieldProps>): React.JSX.Element {
  const tr = useT();
  const { blockRef, onFocus: revealOnFocus, onBlur: revealOnBlur } = useRevealWhenFocused();
  const limitHint = tr.common.maxCharacters(SEAT_NAME_MAX_LENGTH);
  const handleChange = (name: string): void => {
    if (reachesNameLimit(value, name)) announce(tr.common.limitReached);
    onChangeText(name);
  };
  return (
    <Column ref={blockRef} gap="xs" flex={grow ? 1 : 0}>
      <TextField
        {...field}
        onFocus={(event) => {
          revealOnFocus();
          onFocus?.(event);
        }}
        onBlur={(event) => {
          revealOnBlur();
          onBlur?.(event);
        }}
        value={value}
        onChangeText={handleChange}
        hint={hint ? `${hint} ${limitHint}` : limitHint}
        // A saved name longer than the limit stays whole: the native limit would cut it, or freeze it, where it is set.
        maxLength={nameInputLimit(value)}
      />
      <Body size="footnote" muted tone={tone} aria-hidden style={{ alignSelf: 'flex-end' }}>
        {`${tr.format.score(value.length)} / ${tr.format.score(SEAT_NAME_MAX_LENGTH)}`}
      </Body>
    </Column>
  );
}
