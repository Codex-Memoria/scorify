import React from 'react';
import { useT } from '@/i18n';
import { StepButton } from '@/ui/buttons/StepButton';
import { Row } from '@/ui/layout/Row';
import { Score } from '@/ui/typography/Score';
import { useAnnounce } from '@/ui/feedback/useAnnounce';

/** The bid shown, and what lowering and raising it do. */
export interface BidStepperProps {
  readonly text: string;
  readonly onDown: () => void;
  readonly onUp: () => void;
}

/** Keeps the steppers still while the bid goes from « 80 » to « Capot ». */
const BID_MIN_WIDTH_PT = 120;

/** The bid, lowered or raised one step at a time. */
export function BidStepper({ text, onDown, onUp }: Readonly<BidStepperProps>): React.JSX.Element {
  const tr = useT();
  useAnnounce(text);
  return (
    <Row align="center" justify="center" gap="lg">
      <StepButton symbol="−" label={tr.belote.contractDown} onPress={onDown} />
      <Score size="display" style={{ minWidth: BID_MIN_WIDTH_PT, textAlign: 'center' }} accessibilityLiveRegion="polite">
        {text}
      </Score>
      <StepButton symbol="+" label={tr.belote.contractUp} onPress={onUp} />
    </Row>
  );
}
