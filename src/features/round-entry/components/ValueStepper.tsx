import React from 'react';
import { StepButton } from '@/ui/buttons/StepButton';
import { Row } from '@/ui/layout/Row';
import { Score } from '@/ui/typography/Score';
import { useAnnounce } from '@/ui/feedback/useAnnounce';

/** The value shown, what its buttons are called, and what lowering and raising it do. */
export interface ValueStepperProps {
  readonly text: string;
  readonly downLabel: string;
  readonly upLabel: string;
  readonly onDown: () => void;
  readonly onUp: () => void;
}

/** Keeps the steppers still while a Coinche bid goes from « 80 » to « Capot ». */
const VALUE_MIN_WIDTH_PT = 120;

/** A value of the deal, lowered or raised one step at a time: a bid, a number of matadors. */
export function ValueStepper({ text, downLabel, upLabel, onDown, onUp }: Readonly<ValueStepperProps>): React.JSX.Element {
  useAnnounce(text);
  return (
    <Row align="center" justify="center" gap="lg">
      <StepButton symbol="−" label={downLabel} onPress={onDown} />
      <Score size="display" style={{ minWidth: VALUE_MIN_WIDTH_PT, textAlign: 'center' }} accessibilityLiveRegion="polite">
        {text}
      </Score>
      <StepButton symbol="+" label={upLabel} onPress={onUp} />
    </Row>
  );
}
