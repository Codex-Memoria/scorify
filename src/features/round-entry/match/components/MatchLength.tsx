import React from 'react';
import { View } from 'react-native';
import { useT } from '@/i18n';
import { Segmented } from '@/ui/forms/Segmented';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';

/** The lengths a match can run, the one picked, and whether the match has started. */
export interface MatchLengthProps {
  readonly lengths: readonly number[];
  readonly value: number;
  readonly isStarted: boolean;
  /** Width of the picker, wide enough for the longest label. */
  readonly width: number;
  readonly labelOf: (length: number) => string;
  readonly onChange: (length: number) => void;
}

type LengthPickerProps = Omit<MatchLengthProps, 'isStarted'>;

/**
 * How long the match runs, picked before the first point and shown fixed afterwards: changing it
 * mid-match would end the match on the spot.
 */
export function MatchLength({ isStarted, ...picker }: Readonly<MatchLengthProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Row wrap align="center" gap="sm">
      {/* Fixed, the length reads as one phrase with its label; a picker sits at the far end of the row. */}
      <Body size="body" tone="page" muted style={isStarted ? undefined : { flexGrow: 1 }}>
        {tr.match.lengthGoals}
      </Body>
      {isStarted ? (
        <Body size="body" weight="bold" tone="page">
          {picker.labelOf(picker.value)}
        </Body>
      ) : (
        <LengthPicker {...picker} />
      )}
    </Row>
  );
}

function LengthPicker({ lengths, value, width, labelOf, onChange }: Readonly<LengthPickerProps>): React.JSX.Element {
  const tr = useT();
  const isStacked = useTextScale() === 'largest';
  return (
    <View style={isStacked ? { width: '100%' } : { width }}>
      <Segmented<string>
        label={tr.match.lengthGoals}
        options={lengths.map((n) => ({ value: String(n), label: labelOf(n) }))}
        value={String(value)}
        onChange={(n) => onChange(Number(n))}
      />
    </View>
  );
}
