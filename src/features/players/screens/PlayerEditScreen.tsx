import React from 'react';
import { NameField } from '@/components/NameField';
import { PlayerAvatar } from '@/components/PlayerAvatar';
import type { AvatarId } from '@/domain/avatars/avatars';
import { avatarPlace } from '@/domain/avatars/avatars';
import { ColorPicker } from '@/features/players/components/ColorPicker';
import { usePlayerEditScreen } from '@/features/players/hooks/usePlayerEditScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { ButtonBar } from '@/ui/layout/ButtonBar';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Screen } from '@/ui/layout/Screen';
import { SheetHeader } from '@/ui/layout/SheetHeader';
import { FieldError } from '@/ui/forms/FieldError';
import { Label } from '@/ui/typography/Label';
import { TextLink } from '@/ui/buttons/TextLink';

interface NameRowProps {
  readonly name: string;
  readonly avatar: AvatarId;
  /** Why the last save failed, read with the field and outlined in red. */
  readonly error: string | null;
  readonly autoFocus: boolean;
  readonly onChangeName: (name: string) => void;
  readonly onSubmit: () => void;
}

/** What the badge shows before a name is typed. */
const UNNAMED = '?';

/** The sheet that adds a player or edits one: their name and their colour. */
export default function PlayerEditScreen(): React.JSX.Element {
  const tr = useT();
  const sheet = usePlayerEditScreen();
  const { existing, error } = sheet;
  const saveLabel = existing ? tr.common.save : tr.playerEdit.addButton;
  const header = (
    <SheetHeader title={existing ? tr.playerEdit.editTitle : tr.playerEdit.newTitle} action={tr.common.cancel} onAction={sheet.cancel} />
  );
  return (
    // Large text outgrows the sheet: the content scrolls and the save button stays in reach under it.
    <Screen
      tone="surface"
      scroll
      avoidKeyboard
      header={header}
      footer={<ButtonBar label={saveLabel} disabled={sheet.saving} onPress={sheet.save} paddingTop="md" paddingX="xl" paddingBottom="md" />}
      paddingX="xl"
      paddingTop="md"
      paddingBottom="xl"
      gap="xl"
    >
      <NameRow name={sheet.name} avatar={sheet.avatar} error={error} autoFocus={!existing} onChangeName={sheet.changeName} onSubmit={sheet.save} />
      {error ? <FieldError message={error} /> : null}
      <ColorPicker name={sheet.name || UNNAMED} selected={avatarPlace(sheet.avatar)} onChoose={sheet.chooseColor} />
      {existing ? (
        <Row justify="center">
          <TextLink label={tr.playerEdit.deleteButton} onPress={sheet.remove} size="callout" weight="semi" tone="danger" />
        </Row>
      ) : null}
    </Screen>
  );
}

/**
 * The player's badge beside the field that names them, outlined in red after a failed save, under
 * a heading the field already carries for screen readers.
 */
function NameRow({ name, avatar, error, autoFocus, onChangeName, onSubmit }: Readonly<NameRowProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Column gap="sm">
      <Label color={th.colors.textMuted} aria-hidden>
        {tr.playerEdit.name}
      </Label>
      <Row align="center" gap="lg">
        <PlayerAvatar player={{ name: name || UNNAMED, avatar }} size={th.size.avatarLg} />
        <NameField
          variant="formLarge"
          invalid={error !== null}
          hint={error ?? undefined}
          autoFocus={autoFocus}
          value={name}
          onChangeText={onChangeName}
          onSubmitEditing={onSubmit}
          placeholder={tr.playerEdit.name}
          label={tr.playerEdit.name}
          returnKeyType="done"
          grow
        />
      </Row>
    </Column>
  );
}
