import React from 'react';
import { useT } from '@/i18n';
import { TextLink } from '@/ui/buttons/TextLink';
import { Column } from '@/ui/layout/Column';
import type { Tone } from '@/ui/layout/tone';
import { Body } from '@/ui/typography/Body';

/** The rules in words, what they are shown on, and the way to change them. */
export interface RulesRecapProps {
  readonly text: string;
  readonly tone: Extract<Tone, 'surface' | 'page'>;
  readonly onOpenRules: () => void;
}

/** The rules a game is about to start with, over the link that changes them. */
export function RulesRecap({ text, tone, onOpenRules }: Readonly<RulesRecapProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Column align="center" gap="xs">
      <Body size="footnote" tone={tone} muted style={{ textAlign: 'center' }}>
        {text}
      </Body>
      <TextLink label={tr.gameRules.title} onPress={onOpenRules} size="footnote" weight="semi" tone={tone} />
    </Column>
  );
}
