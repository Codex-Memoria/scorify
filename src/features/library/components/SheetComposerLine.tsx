import React from 'react';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react-native';
import { isUnnamed, LINE_NAME_MAX_LENGTH, withLineMoved, withLineNamed, withoutLine } from '@/domain/game/sheetComposition';
import type { SheetLine, TemplateDraft } from '@/domain/game/types';
import type { UpdateDraft } from '@/features/library/hooks/useTemplateEditorScreen';
import { lineSubtractingChosen } from '@/features/library/utils/templateDraft';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { IconButton } from '@/ui/buttons/IconButton';
import { TextField } from '@/ui/forms/TextField';
import { Toggle } from '@/ui/forms/Toggle';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { countNote, sheetLineName } from '@/utils/sheetLineName';

/** A line being composed, its place from 1, the game it belongs to and how to change it. */
export interface SheetComposerLineProps {
  readonly draft: TemplateDraft;
  readonly line: SheetLine;
  readonly position: number;
  readonly update: UpdateDraft;
  /** The last save was refused for a line left unnamed. */
  readonly isNameRefused: boolean;
}

/** A line of the sheet: its name, whether it comes off the total, then moving and removing it. */
export function SheetComposerLine({ draft, line, position, update, isNameRefused }: Readonly<SheetComposerLineProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const lines = draft.sheetLines ?? [];
  const name = sheetLineName(tr, line);
  const counted = countNote(tr, line);
  // A line the user has not named yet is told by its place.
  const spoken = name || tr.template.lineNumber(position);
  const changeLines = (change: (lines: readonly SheetLine[]) => readonly SheetLine[]): void =>
    update((d) => ({ sheetLines: [...change(d.sheetLines ?? [])] }));
  const move = (by: -1 | 1): void => changeLines((latest) => withLineMoved(latest, line.id, by));

  return (
    <Column gap="xs" paddingY="sm">
      <TextField
        value={name}
        onChangeText={(text) => changeLines((latest) => withLineNamed(latest, line.id, text))}
        placeholder={tr.template.linePlaceholder}
        label={tr.template.lineNumber(position)}
        maxLength={LINE_NAME_MAX_LENGTH}
        invalid={isNameRefused && isUnnamed(line)}
      />
      {counted === undefined ? null : <Body size="callout">{counted}</Body>}
      <Row wrap align="center" gap="sm">
        <Row align="center" gap="sm" style={{ flexGrow: 1 }}>
          <Toggle
            label={tr.template.lineSubtractedA11y(spoken)}
            value={!!line.subtracts}
            onChange={(subtracts) => update((d) => lineSubtractingChosen(d, line.id, subtracts))}
          />
          <Body size="callout">{tr.template.lineSubtracted}</Body>
        </Row>
        <Row justify="flex-end" style={{ flexGrow: 1 }}>
          <IconButton label={tr.common.moveUp(spoken)} onPress={() => move(-1)} disabled={position === 1}>
            <ChevronUp size={th.size.iconLg} color={th.colors.text} strokeWidth={th.stroke.regular} />
          </IconButton>
          <IconButton label={tr.common.moveDown(spoken)} onPress={() => move(1)} disabled={position === lines.length}>
            <ChevronDown size={th.size.iconLg} color={th.colors.text} strokeWidth={th.stroke.regular} />
          </IconButton>
          <IconButton label={tr.template.removeLine(spoken)} onPress={() => changeLines((latest) => withoutLine(latest, line.id))}>
            <Trash2 size={th.size.iconLg} color={th.colors.danger} strokeWidth={th.stroke.regular} />
          </IconButton>
        </Row>
      </Row>
    </Column>
  );
}
