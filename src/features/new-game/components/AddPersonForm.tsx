import React from 'react';
import { NameField } from '@/components/NameField';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import { Button } from '@/ui/buttons/Button';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Segmented } from '@/ui/forms/Segmented';

/** The name typed so far, whether it is a guest, and what changing or submitting them does. */
export interface AddPersonFormProps {
  readonly name: string;
  readonly asGuest: boolean;
  readonly onChangeName: (name: string) => void;
  readonly onChangeAsGuest: (asGuest: boolean) => void;
  readonly onSubmit: () => void;
}

/** The name of someone new at the table, saved as a player unless marked as a guest. */
export function AddPersonForm({ name, asGuest, onChangeName, onChangeAsGuest, onSubmit }: Readonly<AddPersonFormProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Column gap="sm">
      <Segmented<'player' | 'guest'>
        label={tr.newGame.addAs}
        options={[
          { value: 'player', label: tr.newGame.asPlayer },
          { value: 'guest', label: tr.newGame.asGuest },
        ]}
        value={asGuest ? 'guest' : 'player'}
        onChange={(v) => onChangeAsGuest(v === 'guest')}
      />
      <Body size="footnote" color={th.colors.onBgMuted}>
        {asGuest ? tr.newGame.asGuestNote : tr.newGame.asPlayerNote}
      </Body>
      {/* Top-aligned: the counter under the field must not stretch the button. */}
      <Row gap="sm" align="flex-start">
        <NameField
          autoFocus
          value={name}
          onChangeText={onChangeName}
          onSubmitEditing={onSubmit}
          placeholder={tr.newGame.namePlaceholder}
          label={tr.newGame.namePlaceholder}
          returnKeyType="done"
          tone="page"
          grow
        />
        <Button label={tr.common.add} onPress={onSubmit} style={{ minHeight: th.size.touch }} />
      </Row>
    </Column>
  );
}
