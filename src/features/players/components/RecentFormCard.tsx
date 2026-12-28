import React from 'react';
import { View } from 'react-native';
import type { FormMark, RecentForm } from '@/features/players/utils/profileLabels';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Label } from '@/ui/typography/Label';

/** The player's latest finished games. */
export interface RecentFormCardProps {
  readonly form: RecentForm;
}

interface FormBarProps {
  readonly mark: FormMark;
}

/** Bar heights: a win stands tall, a loss stays low, so the form reads without its colours. */
const WIN_BAR_PT = 40;
const LOSS_BAR_PT = 12;
/** Keeps a short form (a handful of games) from stretching into wide blocks. */
const BAR_MAX_WIDTH_PT = 24;

/** The latest finished games as bars, oldest on the left, read out as one summary. */
export function RecentFormCard({ form }: Readonly<RecentFormCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Column gap="md">
      <Label>{tr.profile.form}</Label>
      <Card style={{ padding: th.space.lg }} accessible accessibilityLabel={form.summary}>
        <Row gap="sm" align="flex-end">
          {form.marks.map((mark) => (
            <FormBar key={mark.key} mark={mark} />
          ))}
        </Row>
      </Card>
    </Column>
  );
}

function FormBar({ mark }: Readonly<FormBarProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Column flex={1} align="center" gap="xs" style={{ maxWidth: BAR_MAX_WIDTH_PT }}>
      <View
        style={{
          alignSelf: 'stretch',
          height: mark.won ? WIN_BAR_PT : LOSS_BAR_PT,
          borderRadius: th.radius.controlSmall,
          backgroundColor: mark.won ? th.colors.success : th.colors.track,
        }}
      />
      <Label color={mark.won ? th.colors.successText : th.colors.textMuted}>{mark.letter}</Label>
    </Column>
  );
}
