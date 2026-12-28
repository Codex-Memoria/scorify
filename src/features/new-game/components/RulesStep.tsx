import React from 'react';
import { RulesCard } from '@/components/RulesCard';
import { SeatAvatars } from '@/components/SeatAvatars';
import type { Participant } from '@/domain/game/types';
import type { NewGameScreenModel } from '@/features/new-game/hooks/useNewGameScreen';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { TextLink } from '@/ui/buttons/TextLink';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { KeepRulesCard } from './KeepRulesCard';
import { NewGameHero } from './NewGameHero';
import { StepPage } from './StepPage';

/** The game being set up: its rules, who plays it, and what the start and back buttons do. */
export type RulesStepProps = Pick<
  NewGameScreenModel,
  | 'rules'
  | 'gameName'
  | 'isFromTemplate'
  | 'isRematch'
  | 'rulesEdit'
  | 'keepRules'
  | 'expansions'
  | 'participants'
  | 'button'
  | 'back'
  | 'backLabel'
  | 'openPlayers'
  | 'openRules'
>;

/** How far the rules card rides up over the header band. */
const RULES_OVERLAP_PT = 40;

/** The last step of a new game, and the first of a rematch: its rules, over a reminder of who plays. */
export function RulesStep(props: Readonly<RulesStepProps>): React.JSX.Element {
  const { rulesEdit, keepRules, isFromTemplate, expansions, participants, button, openPlayers, openRules } = props;
  const tr = useT();
  return (
    <StepPage button={button} onOpenRules={openRules}>
      <NewGameHero {...props} showsRules overlapPt={RULES_OVERLAP_PT} />
      <Column paddingX="xl" gap="xl" style={{ marginTop: -RULES_OVERLAP_PT }}>
        <RulesCard edit={rulesEdit} expansions={expansions} />
        {keepRules.isOffered ? <KeepRulesCard keepRules={keepRules} isQuick={!isFromTemplate} /> : null}
        <Column gap="sm" align="flex-start">
          <Label>{tr.newGame.players}</Label>
          <Row wrap gap="md">
            {participants.map((seat) => (
              <SeatedPlayer key={seat.id} seat={seat} />
            ))}
          </Row>
          <TextLink label={tr.newGame.changePlayers} onPress={openPlayers} size="small" weight="semi" tone="page" />
        </Column>
      </Column>
    </StepPage>
  );
}

/** Who plays, one by one or as a team, with their avatars. */
function SeatedPlayer({ seat }: { readonly seat: Participant }): React.JSX.Element {
  const th = useTheme();
  const name = useParticipantName();
  return (
    <Row align="center" gap="sm" style={{ maxWidth: '100%' }}>
      <SeatAvatars seat={seat} size={th.size.avatarSm} />
      <Body size="body" tone="page" weight="medium" style={{ flexShrink: 1 }}>
        {name(seat)}
      </Body>
    </Row>
  );
}
