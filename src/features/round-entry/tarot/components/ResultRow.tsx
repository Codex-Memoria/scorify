import React from 'react';
import { View } from 'react-native';
import type { Participant } from '@/domain/game/types';
import { ParticipantAvatar } from '@/components/ParticipantAvatar';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';

/** A player's seat, part, total before the deal and score for it (undefined until it can be scored). */
export interface ResultRowProps {
  readonly seat: Participant;
  readonly name: string;
  readonly role: string;
  readonly before: number;
  readonly delta: number | undefined;
  /** Drawn without the line above, under the result's header. */
  readonly first: boolean;
}

/** Lines the totals up in a column, « → 1 250 » included. */
const TOTAL_MIN_WIDTH_PT = 56;

/** A player's score for the deal and their total after it, « — » until the deal can be scored. */
export function ResultRow({ seat, name, role, before, delta, first }: Readonly<ResultRowProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Row align="center" gap="md" paddingY="md" paddingX="lg" style={{ borderTopWidth: first ? 0 : 1, borderTopColor: th.colors.border }}>
      <ParticipantAvatar seat={seat} size={th.size.avatarSm} />
      <View style={{ flex: 1 }}>
        <Body weight="bold">{name}</Body>
        {role ? (
          <Body size="footnote" muted>
            {role}
          </Body>
        ) : null}
      </View>
      <Score size="title" bold color={deltaColor(th, delta)}>
        {delta === undefined ? '—' : tr.format.delta(delta)}
      </Score>
      <Body size="small" muted style={{ minWidth: TOTAL_MIN_WIDTH_PT, textAlign: 'right' }}>
        {delta === undefined ? tr.format.score(before) : `→ ${tr.format.score(before + delta)}`}
      </Body>
    </Row>
  );
}

/** Faded until the deal is scored, red for a loss. */
function deltaColor(th: Theme, delta: number | undefined): string {
  if (delta === undefined) return th.colors.placeholder;
  return delta < 0 ? th.colors.danger : th.colors.text;
}
