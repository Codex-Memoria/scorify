import React from 'react';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Row } from '@/ui/layout/Row';
import { Score } from '@/ui/typography/Score';
import type { NumberEntry } from './NumberEntryProvider';
import { useNumberEntryControl } from './NumberEntryProvider';
import { NumberKeyFace } from './NumberKeyFace';
import { SubmitKey } from './SubmitKey';

/** The field typed in. */
export interface KeyboardBarProps {
  readonly entry: NumberEntry;
}

/**
 * The bar above an iPhone's number pad, which has neither a minus nor a return key. Part of the page: the button React Native draws there
 * floats over the field typed in.
 */
export function KeyboardBar({ entry }: Readonly<KeyboardBarProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { press } = useNumberEntryControl();

  return (
    <Row
      align="center"
      justify="space-between"
      gap="sm"
      paddingX="lg"
      paddingY="xs"
      style={{ borderTopWidth: 1, borderTopColor: th.colors.border, backgroundColor: th.colors.surfaceAlt }}
    >
      {entry.extraKey === 'sign' ? (
        <NumberKeyFace label={tr.numberPad.sign} onPress={() => press('sign')} style={{ minWidth: th.size.touch, paddingHorizontal: th.space.lg }}>
          <Score size="title">±</Score>
        </NumberKeyFace>
      ) : null}
      <SubmitKey submitKey={entry.submitKey} style={{ minWidth: th.size.touch, paddingHorizontal: th.space.lg, marginLeft: 'auto' }} />
    </Row>
  );
}
