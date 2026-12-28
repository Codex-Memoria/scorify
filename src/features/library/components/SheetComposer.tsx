import React from 'react';
import { View } from 'react-native';
import { canAddLine, withLineAdded } from '@/domain/game/sheetComposition';
import type { TemplateDraft } from '@/domain/game/types';
import { SheetComposerLine } from '@/features/library/components/SheetComposerLine';
import type { UpdateDraft } from '@/features/library/hooks/useTemplateEditorScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { TextLink } from '@/ui/buttons/TextLink';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { rowDivider } from '@/ui/layout/rowDivider';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';

/** The game whose sheet is composed, and how to change it. */
export interface SheetComposerProps {
  readonly draft: TemplateDraft;
  readonly update: UpdateDraft;
  /** The last save was refused for a line left unnamed. */
  readonly isNameRefused: boolean;
}

/** The lines of the end-of-game sheet, composed by the user; with none, each seat types its total (decision 0042). */
export function SheetComposer({ draft, update, isNameRefused }: Readonly<SheetComposerProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const lines = draft.sheetLines ?? [];

  return (
    <Column gap="sm">
      <Label heading>{tr.template.sheetTitle}</Label>
      <Card style={{ paddingHorizontal: th.space.lg, paddingVertical: th.space.sm }}>
        {lines.map((line, i) => (
          <View key={line.id} style={rowDivider(th, false)}>
            <SheetComposerLine draft={draft} line={line} position={i + 1} update={update} isNameRefused={isNameRefused} />
          </View>
        ))}
        {canAddLine(lines) ? (
          <Row justify="center" paddingY="sm">
            <TextLink label={tr.template.addLine} onPress={() => update((d) => ({ sheetLines: withLineAdded(d.sheetLines ?? []) }))} />
          </Row>
        ) : null}
      </Card>
      <Body size="footnote" muted>
        {lines.length === 0 ? tr.template.noLines : tr.template.subtractedHint}
      </Body>
    </Column>
  );
}
