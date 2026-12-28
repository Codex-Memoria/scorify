import React from 'react';
import type { StepButtonModel } from '@/features/new-game/hooks/useNewGameScreen';
import { Button } from '@/ui/buttons/Button';
import { Column } from '@/ui/layout/Column';
import { Footer } from '@/ui/layout/Footer';
import { Screen } from '@/ui/layout/Screen';
import { useFooterActionStyle } from '@/ui/layout/useFooterActionStyle';
import { useTextScale } from '@/ui/layout/useTextScale';
import { RulesRecap } from './RulesRecap';

/** What a step shows, its main button, and the way to the rules its recap leads to. */
export interface StepPageProps {
  readonly button: StepButtonModel;
  readonly onOpenRules: () => void;
  readonly children: React.ReactNode;
}

/**
 * The page of a step over its button. The rules the button starts the game with sit above it, or end the page at the
 * largest text, where they would leave the page half the screen.
 */
export function StepPage({ button, onOpenRules, children }: Readonly<StepPageProps>): React.JSX.Element {
  const isRecapInPage = useTextScale() === 'largest';
  const actionStyle = useFooterActionStyle();
  const { label, reason, recap, isStarting, press } = button;
  const footer = (
    <Footer>
      <Column gap="md" style={actionStyle}>
        {recap && !isRecapInPage ? <RulesRecap text={recap} tone="surface" onOpenRules={onOpenRules} /> : null}
        <Button label={label} reason={reason} onPress={press} disabled={isStarting} />
      </Column>
    </Footer>
  );
  return (
    <Screen scroll avoidKeyboard paddingBottom="xxl" footer={footer}>
      {children}
      {recap && isRecapInPage ? (
        <Column paddingX="xl" paddingTop="lg">
          <RulesRecap text={recap} tone="page" onOpenRules={onOpenRules} />
        </Column>
      ) : null}
    </Screen>
  );
}
