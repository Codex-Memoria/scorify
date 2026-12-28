import React from 'react';
import type { ViewStyle } from 'react-native';
import { ScrollView, View } from 'react-native';
import { Flag } from 'lucide-react-native';
import type { Game } from '@/domain/game/types';
import type { GameMode, TargetAlert } from '@/features/play/hooks/useGameScreen';
import type { RoundHighlightModel } from '@/features/play/hooks/useRoundHighlight';
import type { ScoreSheetModel } from '@/features/play/hooks/useScoreSheet';
import { useT } from '@/i18n';
import { useTourTarget } from '@/hooks/useTourTarget';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { Banner } from '@/ui/feedback/Banner';
import { Body } from '@/ui/typography/Body';
import { Card } from '@/ui/layout/Card';
import { InlineScore } from '@/ui/typography/InlineScore';
import { PodiumRoundHeadline } from './PodiumRoundHeadline';
import { PodiumSteps } from './PodiumSteps';
import { RoundHighlightBanner } from './RoundHighlightBanner';
import { ScoreChart } from './ScoreChart';
import type { PodiumEntry } from '@/features/play/utils/podiumPlaces';
import type { PodiumHeadline } from '@/features/play/utils/podiumHeadline';
import { ScoreSheet } from './ScoreSheet';

/** The game in play, what the board shows of it, and the round's highlight. */
export interface GameBoardProps {
  readonly game: Game;
  /** The ranking with each seat's gap to the first place. */
  readonly podium: readonly PodiumEntry[];
  /** What the podium says above its steps; none before the first round. */
  readonly podiumHeadline: PodiumHeadline | undefined;
  readonly mode: GameMode;
  readonly alert: TargetAlert | undefined;
  /** What is said while the next round is the last turn: who reached the target, and who plays. */
  readonly finalRoundNote: string | undefined;
  /** What is said before the first round, pointing at the button that enters it. */
  readonly emptyNote: string;
  readonly highlight: RoundHighlightModel;
  readonly sheet: ScoreSheetModel;
}

/** Lets the last rows scroll clear of the floating highlight banner: up to two lines (62 pt) and its offset. */
const BANNER_CLEARANCE_PT = 88;

/** The sheet, chart or podium, under the target alert, with the round's highlight floating at its foot. */
export function GameBoard({
  game,
  podium,
  podiumHeadline,
  mode,
  alert,
  finalRoundNote,
  emptyNote,
  highlight,
  sheet,
}: Readonly<GameBoardProps>): React.JSX.Element {
  const th = useTheme();
  const onStage = mode === 'podium';
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={boardStyle(th, onStage)}>
        <TargetNotice alert={alert} finalRoundNote={finalRoundNote} />
        {game.rounds.length === 0 && !onStage ? (
          <Card style={{ padding: th.space.lg }}>
            <Body muted>{emptyNote}</Body>
          </Card>
        ) : null}
        {mode === 'table' ? <TableView game={game} sheet={sheet} /> : null}
        {mode === 'chart' ? <ChartView game={game} /> : null}
        {onStage && podiumHeadline ? <PodiumRoundHeadline headline={podiumHeadline} /> : null}
        {onStage ? <PodiumSteps entries={podium} /> : null}
      </ScrollView>
      {/* Floats at the foot of the sheet: visible wherever it is scrolled, without pushing rows or covering the target alert at the top. */}
      {onStage || !highlight.shown ? null : (
        <View pointerEvents="box-none" style={{ position: 'absolute', bottom: th.space.md, left: th.space.xl, right: th.space.xl }}>
          <RoundHighlightBanner highlight={highlight.shown} onClose={highlight.close} />
        </View>
      )}
    </View>
  );
}

/** The score sheet, the place the guided tour points at while it shows; the target registers as the view mounts. */
function TableView({ game, sheet }: Readonly<Pick<GameBoardProps, 'game' | 'sheet'>>): React.JSX.Element {
  const tourTarget = useTourTarget('game.table');

  return <ScoreSheet game={game} sheet={sheet} tone="page" tourTarget={tourTarget} />;
}

/** The chart, the place the guided tour points at while it shows; the target registers as the view mounts. */
function ChartView({ game }: Readonly<Pick<GameBoardProps, 'game'>>): React.JSX.Element {
  const tourTarget = useTourTarget('game.chart');

  return <ScoreChart game={game} tourTarget={tourTarget} />;
}

/** The podium runs edge to edge on the stage; the sheet and the chart sit in the page's margins. */
function boardStyle(th: Theme, onStage: boolean): ViewStyle {
  if (onStage) return { paddingBottom: th.space.xxl, gap: th.space.md };
  return { paddingTop: th.space.lg, paddingHorizontal: th.space.xl, paddingBottom: BANNER_CLEARANCE_PT, gap: th.space.md };
}

/** What the board says about the target: the last turn it gives, which takes the place of the warning that a seat nears it. */
function TargetNotice({ alert, finalRoundNote }: Readonly<Pick<GameBoardProps, 'alert' | 'finalRoundNote'>>): React.JSX.Element | null {
  const th = useTheme();
  const tr = useT();
  const icon = <Flag size={th.size.iconMd} color={th.colors.warningText} strokeWidth={th.stroke.regular} />;
  if (finalRoundNote) {
    return (
      <Banner role="text" icon={icon} label={finalRoundNote}>
        {finalRoundNote}
      </Banner>
    );
  }
  if (!alert) return null;
  const prefix = alert.team ? tr.game.alertPrefixTeam(alert.seatName) : tr.game.alertPrefix(alert.seatName);
  return (
    <Banner icon={icon} label={`${prefix}${tr.format.score(alert.remaining)}${tr.game.alertSuffixA11y(alert.remaining)}`}>
      {prefix}
      <InlineScore value={alert.remaining} />
      {tr.game.alertSuffix(alert.remaining)}
    </Banner>
  );
}
