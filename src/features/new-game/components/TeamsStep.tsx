import React from 'react';
import type { NewGameScreenModel } from '@/features/new-game/hooks/useNewGameScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Column } from '@/ui/layout/Column';
import { Hero } from '@/ui/layout/Hero';
import { HeroNav } from '@/ui/layout/HeroNav';
import { Title } from '@/ui/typography/Title';
import { StepPage } from './StepPage';
import { TeamBuilder } from './TeamBuilder';

/** The team game being set up: its teams, and what the main and back buttons do. */
export type TeamsStepProps = Pick<
  NewGameScreenModel,
  'assignment' | 'teamNames' | 'members' | 'button' | 'back' | 'openRules' | 'moveMember' | 'renameTeam'
>;

/** The step of a team game that splits its seats into named teams. */
export function TeamsStep({
  assignment,
  teamNames,
  members,
  button,
  back,
  openRules,
  moveMember,
  renameTeam,
}: Readonly<TeamsStepProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <StepPage button={button} onOpenRules={openRules}>
      <Hero paddingTop="sm" paddingBottom="xxl">
        <HeroNav label={tr.teams.label} backLabel={tr.teams.back} onBack={back} />
        <Title size="largeTitle" color={th.colors.onHero} style={{ marginTop: th.space.md }}>
          {tr.teams.title}
        </Title>
      </Hero>
      <Column paddingX="xl" paddingTop="lg">
        <TeamBuilder members={members} assignment={assignment} names={teamNames} onMove={moveMember} onRename={renameTeam} />
      </Column>
    </StepPage>
  );
}
