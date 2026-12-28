import React from 'react';
import { Redirect } from 'expo-router';
import { MoreHorizontal } from 'lucide-react-native';
import { ElapsedChip } from '@/components/ElapsedChip';
import { GameMenu } from '@/components/GameMenu';
import { ReopenedBanner } from '@/components/ReopenedBanner';
import { RoundRemovedBanner } from '@/components/RoundRemovedBanner';
import { useRouteGame } from '@/hooks/useRouteGame';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { PerPointLaneCard } from '@/features/round-entry/perPoint/components/PerPointLaneCard';
import type { PerPointGameMenu } from '@/features/round-entry/perPoint/hooks/usePerPointGameMenu';
import { usePerPointGameMenu } from '@/features/round-entry/perPoint/hooks/usePerPointGameMenu';
import type { PerPointCounter } from '@/features/round-entry/perPoint/hooks/usePerPointGameScreen';
import { usePerPointGameScreen } from '@/features/round-entry/perPoint/hooks/usePerPointGameScreen';
import { IconButton } from '@/ui/buttons/IconButton';
import { ButtonBar } from '@/ui/layout/ButtonBar';
import { Column } from '@/ui/layout/Column';
import { Hero } from '@/ui/layout/Hero';
import { HeroNav } from '@/ui/layout/HeroNav';
import { Row } from '@/ui/layout/Row';
import { Screen } from '@/ui/layout/Screen';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { runAfter } from '@/utils/runAfter';

/** The counter once it has its game, the menu of its header and what its body shows. */
interface CounterProps {
  readonly counter: PerPointCounter;
  readonly menu: PerPointGameMenu;
}

/**
 * The screen of a game counted point by point: a lane per seat, filled as points go in, each series saved as a round.
 * It stands for the game's board, which a game without turns has no use for.
 */
export default function PerPointGameScreen(): React.JSX.Element {
  const { id } = useRouteGame();
  const counter = usePerPointGameScreen();
  const menu = usePerPointGameMenu(id);
  // The save that ended the game leaves this screen where it is: the end screen takes over.
  if ('unavailable' in counter && counter.unavailable === 'finished') return <Redirect href={{ pathname: '/game/[id]/end', params: { id } }} />;
  if ('unavailable' in counter) return <UnavailableSheet reason={counter.unavailable} onClose={menu.goHome} />;

  return (
    <Screen
      tone="page"
      scroll
      header={<CounterHeader counter={counter} menu={menu} />}
      footer={<CounterFooter counter={counter} />}
      paddingX="lg"
      paddingTop="lg"
      paddingBottom="lg"
      gap="lg"
    >
      <CounterBody counter={counter} />
      <GameMenu visible={menu.isOpen} items={menu.items} onClose={menu.close} />
    </Screen>
  );
}

function CounterHeader({ counter, menu }: Readonly<CounterProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Hero paddingTop="sm">
      <HeroNav
        backLabel={tr.game.backHome}
        onBack={menu.goHome}
        right={
          <Row align="center">
            <ElapsedChip startedAt={counter.startedAt} />
            <IconButton label={tr.game.options} onPress={runAfter(counter.notices.dismiss, menu.toggle)}>
              <MoreHorizontal size={th.size.iconLg} color={th.colors.onHero} />
            </IconButton>
          </Row>
        }
      />
      <Column marginTop="xs">
        <Label heading color={th.colors.heroMuted}>
          {counter.title}
        </Label>
      </Column>
    </Hero>
  );
}

/** The end of the game, ahead of its target. */
function CounterFooter({ counter }: Readonly<Pick<CounterProps, 'counter'>>): React.JSX.Element {
  const tr = useT();
  return (
    <ButtonBar label={tr.match.finishNow} disabled={!counter.canFinish} onPress={counter.finish} paddingTop="md" paddingX="lg" paddingBottom="md" />
  );
}

/** The notices scroll with the lanes: in the footer they leave the lanes no room at the largest text size. */
function CounterBody({ counter }: Readonly<Pick<CounterProps, 'counter'>>): React.JSX.Element {
  const { removedRound, rules, reopened } = counter.notices;
  return (
    <>
      <RoundRemovedBanner removed={removedRound} rules={rules} flush />
      {reopened ? <ReopenedBanner {...reopened} flush /> : null}
      <Body size="body" tone="page" muted>
        {counter.goalText}
      </Body>
      <Column gap="sm">
        {counter.lanes.map((lane) => (
          <PerPointLaneCard
            key={lane.participant.id}
            lane={lane}
            target={counter.target}
            step={counter.step}
            onAdd={() => counter.add(lane.participant.id)}
            onCheck={counter.check}
            onCancel={counter.cancel}
            onRemove={() => counter.remove(lane.participant.id)}
          />
        ))}
      </Column>
    </>
  );
}
