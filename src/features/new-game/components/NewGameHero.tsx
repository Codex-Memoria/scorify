import React from 'react';
import type { NewGameScreenModel } from '@/features/new-game/hooks/useNewGameScreen';
import { detailChip } from '@/features/new-game/utils/newGameLabels';
import { whoWins } from '@/utils/ruleLabels';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Chip } from '@/ui/display/Chip';
import { Hero } from '@/ui/layout/Hero';
import { HeroNav } from '@/ui/layout/HeroNav';
import { Row } from '@/ui/layout/Row';
import { Title } from '@/ui/typography/Title';

/** The game being set up, how it is won, and where its back button leads. */
export interface NewGameHeroProps extends Pick<
  NewGameScreenModel,
  'rules' | 'gameName' | 'isFromTemplate' | 'isRematch' | 'showsRules' | 'back' | 'backLabel'
> {
  /** How far the content under the band rides up over it. */
  readonly overlapPt?: number;
}

/** The header of the players and rules steps: a new game or a rematch, its name, and how it is won once that is known. */
export function NewGameHero({
  rules,
  gameName,
  isFromTemplate,
  isRematch,
  showsRules,
  back,
  backLabel,
  overlapPt = 0,
}: Readonly<NewGameHeroProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Hero paddingTop="sm" paddingBottom="xxl" overlapPt={overlapPt}>
      <HeroNav label={isRematch ? tr.home.replay : tr.newGame.label} backLabel={backLabel} onBack={back} />
      <Title size="largeTitle" color={th.colors.onHero} style={{ marginTop: th.space.md }}>
        {gameName}
      </Title>
      {showsRules ? (
        <Row wrap gap="sm" marginTop="md">
          <Chip tone="hero" strong label={whoWins(tr, rules)} />
          <Chip tone="hero" label={detailChip(tr, rules, isFromTemplate)} />
        </Row>
      ) : null}
    </Hero>
  );
}
