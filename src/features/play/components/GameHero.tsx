import React from 'react';
import { CircleHelp, MoreHorizontal } from 'lucide-react-native';
import { ElapsedChip } from '@/components/ElapsedChip';
import { pad2 } from '@/lib/format';
import type { EpochMs } from '@/lib/epoch';
import type { GameMode } from '@/features/play/hooks/useGameScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Body } from '@/ui/typography/Body';
import { Column } from '@/ui/layout/Column';
import { Hero } from '@/ui/layout/Hero';
import { HeroNav } from '@/ui/layout/HeroNav';
import { IconButton } from '@/ui/buttons/IconButton';
import { Label } from '@/ui/typography/Label';
import { Row } from '@/ui/layout/Row';
import { Score } from '@/ui/typography/Score';
import { ChoicePicker } from '@/ui/forms/ChoicePicker';
import { Title } from '@/ui/typography/Title';

/** What the game's header band says and the actions of its navigation row. */
export interface GameHeroProps {
  readonly label: string;
  /** « ↓ Plus petit score gagne », under the label; undefined where no total says who is ahead, and on the podium. */
  readonly winText: string | undefined;
  readonly startedAt: EpochMs;
  readonly mode: GameMode;
  readonly onModeChange: (mode: GameMode) => void;
  readonly leaderText: string;
  readonly played: number;
  /** The word over that count, « Tour ». */
  readonly roundName: string;
  /** False for a finish order, one round of places: no round figure, no leader, and no views to switch between before it is placed. */
  readonly countsRounds: boolean;
  readonly onBack: () => void;
  /** Undefined when the game has no guide. */
  readonly onOpenGuide: (() => void) | undefined;
  readonly onToggleMenu: () => void;
}

type GameNavProps = Pick<GameHeroProps, 'label' | 'winText' | 'startedAt' | 'onBack' | 'onOpenGuide' | 'onToggleMenu'>;

type ModeSwitchProps = Pick<GameHeroProps, 'mode' | 'onModeChange'>;

type LeadSummaryProps = Pick<GameHeroProps, 'leaderText' | 'played' | 'roundName'>;

/** The game's header: navigation, the leader and the round, and the mode switch; on the podium, the stage's band. */
export function GameHero(props: Readonly<GameHeroProps>): React.JSX.Element {
  const th = useTheme();
  if (props.mode === 'podium') {
    return (
      <Hero paddingTop="sm" paddingBottom="none" style={{ backgroundColor: th.colors.stage.bg }}>
        <GameNav {...props} />
        <Column marginTop="md">
          <ModeSwitch mode={props.mode} onModeChange={props.onModeChange} />
        </Column>
      </Hero>
    );
  }
  return (
    <Hero paddingTop="sm">
      <GameNav {...props} />
      {props.countsRounds ? (
        <>
          <LeadSummary leaderText={props.leaderText} played={props.played} roundName={props.roundName} />
          <Column marginTop="lg">
            <ModeSwitch mode={props.mode} onModeChange={props.onModeChange} />
          </Column>
        </>
      ) : null}
    </Hero>
  );
}

function GameNav({ label, winText, startedAt, onBack, onOpenGuide, onToggleMenu }: Readonly<GameNavProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <>
      <HeroNav
        backLabel={tr.game.backHome}
        onBack={onBack}
        right={
          <Row align="center">
            <ElapsedChip startedAt={startedAt} />
            {onOpenGuide ? (
              <IconButton label={tr.guide.open} onPress={onOpenGuide}>
                <CircleHelp size={th.size.iconLg} color={th.colors.onHero} />
              </IconButton>
            ) : null}
            <IconButton label={tr.game.options} onPress={onToggleMenu}>
              <MoreHorizontal size={th.size.iconLg} color={th.colors.onHero} />
            </IconButton>
          </Row>
        }
      />
      {/* On its own line, the game name wraps whole whatever width the timer and the buttons take. */}
      <Column marginTop="xs">
        <Label heading color={th.colors.heroMuted}>
          {label}
        </Label>
        {winText ? (
          <Body size="small" weight="semi" color={th.colors.onHero}>
            {winText}
          </Body>
        ) : null}
      </Column>
    </>
  );
}

function LeadSummary({ leaderText, played, roundName }: Readonly<LeadSummaryProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Row align="flex-end" justify="space-between" gap="md" marginTop="sm">
      <Column style={{ flexShrink: 1 }}>
        <Body size="small" color={th.colors.heroMuted}>
          {tr.game.leading}
        </Body>
        <Title size="largeTitle" color={th.colors.onHero} numberOfLines={1} adjustsFontSizeToFit leading="snug">
          {leaderText}
        </Title>
      </Column>
      <Column align="flex-end">
        <Body size="small" color={th.colors.heroMuted}>
          {roundName}
        </Body>
        <Score size="largeTitle" bold color={th.colors.stage.highlight} leading="snug">
          {pad2(played)}
        </Score>
      </Column>
    </Row>
  );
}

function ModeSwitch({ mode, onModeChange }: Readonly<ModeSwitchProps>): React.JSX.Element {
  const tr = useT();
  return (
    <ChoicePicker<GameMode>
      tone="hero"
      label={tr.game.view}
      options={[
        { value: 'table', label: tr.game.scores },
        { value: 'chart', label: tr.game.chart },
        { value: 'podium', label: tr.game.podium },
      ]}
      value={mode}
      onChange={onModeChange}
    />
  );
}
