import React from 'react';
import { Redirect } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { GameBoard } from '@/features/play/components/GameBoard';
import { GameHero } from '@/features/play/components/GameHero';
import { MissingGame } from '@/features/play/components/MissingGame';
import { ReopenedBanner } from '@/components/ReopenedBanner';
import { RoundRemovedBanner } from '@/components/RoundRemovedBanner';
import { RoundSavedBanner } from '@/features/play/components/RoundSavedBanner';
import type { GameScreenModel } from '@/features/play/hooks/useGameScreen';
import { useGameScreen } from '@/features/play/hooks/useGameScreen';
import { GameMenu } from '@/components/GameMenu';
import { useT } from '@/i18n';
import { useTourTarget } from '@/hooks/useTourTarget';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/buttons/Button';
import { Footer } from '@/ui/layout/Footer';
import { Screen } from '@/ui/layout/Screen';
import { useFooterActionStyle } from '@/ui/layout/useFooterActionStyle';

interface GameFooterProps {
  readonly screen: GameScreenModel;
}

/** A game in progress: table, chart or podium, the next round button and the options menu. */
export default function GameScreen(): React.JSX.Element {
  const screen = useGameScreen();
  // A validated round or « Terminer » may have ended the game. A redirect waits until this screen
  // is visible again, so it is not lost while a sheet or dialog is closing.
  if (screen.kind === 'finished') return <Redirect href={{ pathname: '/game/[id]/end', params: { id: screen.gameId } }} />;
  if (screen.kind === 'missing') return <MissingGame />;
  return (
    <Screen
      tone={screen.mode === 'podium' ? 'stage' : 'page'}
      header={
        <GameHero
          label={screen.navLabel}
          winText={screen.winText}
          startedAt={screen.game.startedAt}
          mode={screen.mode}
          onModeChange={screen.setMode}
          leaderText={screen.leaderText}
          played={screen.played}
          roundName={screen.roundName}
          countsRounds={screen.countsRounds}
          onBack={screen.goHome}
          onOpenGuide={screen.openGuide}
          onToggleMenu={screen.toggleMenu}
        />
      }
      footer={<GameFooter screen={screen} />}
    >
      <GameBoard
        game={screen.game}
        podium={screen.podium}
        podiumHeadline={screen.podiumHeadline}
        mode={screen.mode}
        alert={screen.alert}
        finalRoundNote={screen.finalRoundNote}
        emptyNote={screen.emptyNote}
        highlight={screen.highlight}
        sheet={screen.sheet}
      />
      {screen.savedRound === undefined ? null : <RoundSavedBanner round={screen.savedRound} rules={screen.game.rulesSnapshot} />}
      <RoundRemovedBanner removed={screen.sheet.removedRound} rules={screen.game.rulesSnapshot} />
      {screen.reopened ? <ReopenedBanner {...screen.reopened} /> : null}
      <GameMenu visible={screen.isMenuOpen} items={screen.menuItems} onClose={screen.closeMenu} />
    </Screen>
  );
}

function GameFooter({ screen }: Readonly<GameFooterProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const finishStyle = useFooterActionStyle(0.36);
  const nextRoundStyle = useFooterActionStyle();
  const nextRoundTarget = useTourTarget('game.nextRound');
  const onStage = screen.mode === 'podium';
  return (
    <Footer tone={onStage ? 'stage' : 'surface'}>
      <Button label={tr.game.finish} variant={onStage ? 'ghostOnDark' : 'secondary'} onPress={screen.finish} style={finishStyle} />
      <Button
        label={screen.nextRoundLabel}
        // « + » adds a round; a finish order's button already names its action with a verb and adds none.
        icon={screen.countsRounds ? <Plus size={th.size.iconLg} color={th.colors.onPrimary} strokeWidth={th.stroke.bold} /> : null}
        onPress={screen.enterNextRound}
        style={nextRoundStyle}
        tourTarget={nextRoundTarget}
      />
    </Footer>
  );
}
