import React from 'react';
import { View } from 'react-native';
import { MISS } from '@/domain/rulesets/darts/darts';
import { BullPick } from '@/features/round-entry/darts/components/BullPick';
import { Dartboard } from '@/features/round-entry/darts/components/Dartboard';
import { SectorZoom } from '@/features/round-entry/darts/components/SectorZoom';
import type { DartInput } from '@/features/round-entry/darts/hooks/useDartInput';
import { TOUCH_ONLY } from '@/features/round-entry/darts/utils/touchOnly';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/buttons/Button';
import { TextLink } from '@/ui/buttons/TextLink';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';

/** The darts the board enters, and whether it can take another. */
export interface BoardEntryProps {
  readonly input: DartInput;
  /** Whether another dart can go in: the visit and the game go on, and no visit is being saved. */
  readonly canThrow: boolean;
  readonly canUndo: boolean;
}

interface AimingProps {
  readonly input: DartInput;
}

interface StepProps {
  readonly step: 1 | 2;
  readonly text: string;
  readonly onBack?: () => void;
}

/** A dart in two taps: where it landed on the whole board, then its ring on a zoom of that sector, or which bull. */
export function BoardEntry({ input, canThrow, canUndo }: Readonly<BoardEntryProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  // With large text, « Retirer » and « Clavier » need the whole width each; below it, a third of a
  // 375 pt screen holds « Daneben » only with a tighter padding.
  const stacked = useTextScale() !== 'regular';
  const Buttons = stacked ? Column : Row;
  const button = { flex: stacked ? undefined : 1, paddingHorizontal: th.space.sm };
  return (
    <Column gap="sm">
      {/* Once the visit is over or being saved, neither the board nor its zoom takes a dart. */}
      <View style={{ gap: th.space.sm, opacity: canThrow ? 1 : th.opacity.disabled }} pointerEvents={canThrow ? 'auto' : 'none'}>
        <Aiming input={input} />
      </View>
      <Buttons gap="xs">
        <Button label={tr.darts.miss} variant="secondary" disabled={!canThrow} onPress={() => input.add(MISS)} style={button} />
        {input.aim ? null : (
          <Button
            label={tr.darts.undo}
            accessibilityHint={tr.darts.undoHint}
            variant="secondary"
            disabled={!canUndo}
            onPress={input.undo}
            style={button}
          />
        )}
        <Button label={tr.darts.keypad} variant="secondary" onPress={() => input.setMode('keypad')} style={button} />
      </Buttons>
    </Column>
  );
}

/** The step the dart is at: the whole board, the zoom on a sector, or the two bulls. */
function Aiming({ input }: Readonly<AimingProps>): React.JSX.Element {
  const tr = useT();
  if (input.aim?.kind === 'sector') {
    return (
      <>
        <Step step={2} text={tr.darts.pickStep} onBack={input.backToBoard} />
        <SectorZoom sector={input.aim.sector} onDart={input.add} />
      </>
    );
  }
  if (input.aim?.kind === 'bull') {
    return (
      <>
        <Step step={2} text={tr.darts.bullStep} onBack={input.backToBoard} />
        <BullPick onDart={input.add} />
      </>
    );
  }
  return (
    <>
      <Step step={1} text={tr.darts.aimStep} />
      <Dartboard onAim={input.aimAt} />
      <Body size="footnote" muted tone="page" style={{ textAlign: 'center' }} {...TOUCH_ONLY}>
        {tr.darts.boardHint}
      </Body>
    </>
  );
}

/** The step's number in a badge and what to do, both for the eye only, and the way back to the whole board, under them with large text. */
function Step({ step, text, onBack }: Readonly<StepProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const stacked = useTextScale() !== 'regular';
  const Line = stacked ? Column : Row;
  return (
    <Line gap="sm">
      <Row align="center" gap="sm" {...(stacked ? {} : { flex: 1 })} {...TOUCH_ONLY}>
        <Body
          size="footnote"
          weight="bold"
          color={th.colors.selected.fg}
          style={{ paddingHorizontal: th.space.sm, borderRadius: th.radius.pill, backgroundColor: th.colors.selected.bg, overflow: 'hidden' }}
        >
          {String(step)}
        </Body>
        <Body weight="bold" tone="page" style={{ flex: 1 }}>
          {text}
        </Body>
      </Row>
      {onBack ? (
        // The link's slop makes up the touch size only in a parent that tall: a touch never reaches past its parent's bounds.
        <Row align="center" style={{ minHeight: th.size.touch }}>
          <TextLink label={tr.darts.wholeBoard} onPress={onBack} size="small" tone="page" />
        </Row>
      ) : null}
    </Line>
  );
}
