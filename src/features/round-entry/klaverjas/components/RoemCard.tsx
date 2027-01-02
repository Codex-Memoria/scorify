import React from 'react';
import { QuickBar } from '@/features/round-entry/components/QuickBar';
import { SeatCard } from '@/features/round-entry/components/SeatCard';
import type { KlaverjasTeam } from '@/features/round-entry/klaverjas/hooks/useKlaverjasSheetScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Label } from '@/ui/typography/Label';
import { Score } from '@/ui/typography/Score';

/** A team, and what adding roem to it does. */
export interface RoemCardProps {
  readonly team: KlaverjasTeam;
  readonly onRoem: (delta: number) => void;
}

/** Every roem is made of these: a run of three or a stuk, a run of four, four of a kind (twice for jacks). */
const ROEM_STEPS = [20, 50, 100] as const;

/** A team's card on the Klaverjas sheet: its roem, added from the values it comes in, and its score. */
export function RoemCard({ team, onRoem }: Readonly<RoemCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <SeatCard
      name={team.name}
      seat={team.participant}
      renderTrailing={(ink) => (
        <Score size="title" color={ink}>
          {tr.klaverjas.roem(team.roem)}
        </Score>
      )}
      footer={
        <>
          <Label color={th.colors.textMuted} style={{ flex: 1 }}>
            {tr.belote.score}
          </Label>
          <Score size="headline">{team.score === undefined ? '—' : tr.format.score(team.score)}</Score>
        </>
      }
    >
      <QuickBar steps={ROEM_STEPS} name={team.name} onAdd={onRoem} />
    </SeatCard>
  );
}
