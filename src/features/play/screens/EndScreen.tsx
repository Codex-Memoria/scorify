import React, { useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import type { HostInstance, ScrollViewInstance } from 'react-native';
import { Redirect } from 'expo-router';
import type { RankingEntry } from '@/domain/game/scoring';
import { Celebration } from '@/features/play/components/Celebration';
import { EndRankList } from '@/features/play/components/EndRankList';
import { EndTopBar } from '@/features/play/components/EndTopBar';
import { HighlightTimeline } from '@/features/play/components/HighlightTimeline';
import { MissingGame } from '@/features/play/components/MissingGame';
import { PodiumStage } from '@/features/play/components/PodiumStage';
import { RoundRemovedBanner } from '@/components/RoundRemovedBanner';
import { ScoreChart } from '@/features/play/components/ScoreChart';
import { ScoreSheet } from '@/features/play/components/ScoreSheet';
import { ShareCard } from '@/features/play/components/ShareCard';
import { WinnerTitle } from '@/features/play/components/WinnerTitle';
import type { EndPager } from '@/features/play/hooks/useEndPager';
import { useEndPager } from '@/features/play/hooks/useEndPager';
import type { EndScreenModel } from '@/features/play/hooks/useEndScreen';
import { useEndScreen } from '@/features/play/hooks/useEndScreen';
import type { EndTab } from '@/features/play/utils/endTabs';
import { endTabsOf } from '@/features/play/utils/endTabs';
import { REOPENED_PARAM } from '@/utils/reopened';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/buttons/Button';
import { Chip } from '@/ui/display/Chip';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { ScrollIntoViewProvider } from '@/ui/layout/ScrollIntoViewProvider';
import { scrollIntoView } from '@/ui/layout/scrollIntoView';
import { useFooterActionStyle } from '@/ui/layout/useFooterActionStyle';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Footer } from '@/ui/layout/Footer';
import { Label } from '@/ui/typography/Label';
import { ChoicePicker } from '@/ui/forms/ChoicePicker';
import { ThemeBackdrop } from '@/ui/ThemeBackdrop';
import { useStatusBarHeight } from '@/ui/layout/useStatusBarHeight';

interface PageProps {
  readonly width: number;
  readonly scrollRef?: React.RefObject<ScrollViewInstance | null>;
  readonly children: React.ReactNode;
}

interface EndScreenPartProps {
  readonly screen: EndScreenModel;
}

interface EndPagesProps {
  readonly screen: EndScreenModel;
  readonly pager: EndPager;
}

/** Far off the left edge, so the card renders for the capture without ever being seen. */
const OFFSCREEN_LEFT_PT = -10000;

/**
 * End of a game in tabs: who won, the podium and each player's title; the sheet of every round; and, unless the game
 * is a finish order (decision 0027), the score chart and the highlights that mark its rounds. A rematch below.
 */
export default function EndScreen(): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const statusBarHeight = useStatusBarHeight();
  const card = useRef<HostInstance>(null);
  const screen = useEndScreen(card);
  // Moving on to another tab takes down the banner of a deleted round, as any next action does.
  const pager = useEndPager(
    endTabsOf(screen.kind === 'finished' ? screen.game : undefined),
    screen.kind === 'finished' ? screen.sheet.removedRound.dismiss : undefined
  );
  const isLargestText = useTextScale() === 'largest';
  if (screen.kind === 'missing') return <MissingGame />;
  // Reached by a link while the game still runs, or sent back to it by a correction that undid its end (the game screen says why).
  if (screen.kind === 'running')
    return <Redirect href={{ pathname: '/game/[id]', params: { id: screen.gameId, [REOPENED_PARAM]: screen.reopened } }} />;
  return (
    <View style={{ flex: 1, backgroundColor: th.colors.stage.bg }}>
      {/* Off-screen copy of the result, captured as the shared image. */}
      <View style={{ position: 'absolute', left: OFFSCREEN_LEFT_PT, top: 0 }} pointerEvents="none" aria-hidden>
        <ShareCard ref={card} game={screen.game} ranking={screen.ranking} titles={screen.titles} />
      </View>
      <ThemeBackdrop seed={23} />
      {/* At the largest text tier (T2, decision 0014) the podium's steps are gone, so no beam nor halo falls on them:
          the first's line glows instead (decision 0017). */}
      <Celebration winnersAt={isLargestText ? [] : screen.winnersAt} />
      <View style={{ paddingTop: statusBarHeight + th.space.xl, paddingHorizontal: th.space.xl, gap: th.space.md }}>
        <EndTopBar reason={screen.reason} summary={screen.summary} shortSummary={screen.shortSummary} onShare={screen.share} />
        <ChoicePicker
          label={tr.game.view}
          options={pager.tabs.map((value) => ({ value, label: tabLabel(tr, value) }))}
          value={pager.tab}
          onChange={pager.showTab}
        />
      </View>
      <EndPages screen={screen} pager={pager} />
      <RoundRemovedBanner removed={screen.sheet.removedRound} rules={screen.game.rulesSnapshot} />
      <EndFooter screen={screen} />
    </View>
  );
}

function tabLabel(tr: Dict, tab: EndTab): string {
  if (tab === 'podium') return tr.end.tabPodium;
  return tab === 'rounds' ? tr.end.scores : tr.end.tabChart;
}

/** The tabs side by side, a screen wide each: the result and titles, the rounds, and the chart and its highlights when the game has them. */
function EndPages({ screen, pager }: Readonly<EndPagesProps>): React.JSX.Element {
  const { width, scroller } = pager;
  return (
    <ScrollView
      ref={scroller}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      onMomentumScrollEnd={(e) => pager.landOn(e.nativeEvent.contentOffset.x)}
      style={{ flex: 1 }}
    >
      <Page width={width}>
        <EndResult screen={screen} />
      </Page>
      <Page width={width}>
        <EndRounds screen={screen} />
      </Page>
      {pager.tabs.includes('chart') ? <ChartTab screen={screen} pager={pager} /> : null}
    </ScrollView>
  );
}

/** The way home beside the rematch. */
function EndFooter({ screen }: Readonly<EndScreenPartProps>): React.JSX.Element {
  const tr = useT();
  const homeStyle = useFooterActionStyle(0.36);
  const rematchStyle = useFooterActionStyle();
  return (
    <Footer tone="stage">
      <Button label={tr.end.home} variant="ghostOnDark" onPress={screen.goHome} style={homeStyle} />
      <Button label={tr.end.rematch} onPress={screen.rematch} style={rematchStyle} />
    </Footer>
  );
}

/** One tab of the pager: a screen wide, scrolling on its own, and able to bring a view of it into sight. */
function Page({ width, scrollRef, children }: Readonly<PageProps>): React.JSX.Element {
  const th = useTheme();
  const ownRef = useRef<ScrollViewInstance>(null);
  const list = scrollRef ?? ownRef;
  return (
    // The end screen's footer clears the navigation bar: nothing covers the page.
    <ScrollIntoViewProvider scrollIntoView={(view) => scrollIntoView(list.current, view, 0)}>
      <ScrollView ref={list} nestedScrollEnabled style={{ width }} contentContainerStyle={{ padding: th.space.xl, gap: th.space.xl }}>
        {children}
      </ScrollView>
    </ScrollIntoViewProvider>
  );
}

/**
 * Who won, then the whole ranking as a touchable list at every size and for any number of seats, under
 * the podium's steps except at the largest text tier (decisions 0017 and 0027).
 */
function EndResult({ screen }: Readonly<EndScreenPartProps>): React.JSX.Element {
  const th = useTheme();
  const isLargestText = useTextScale() === 'largest';
  // The seat whose detail is open, touched on its line or on its avatar on the podium.
  const [openRow, setOpenRow] = useState<RankingEntry | undefined>();
  return (
    <>
      <WinnerTitle winners={screen.winners} />
      {screen.tieBreak ? (
        <Body size="body" color={th.colors.stage.muted} style={{ textAlign: 'center' }}>
          {screen.tieBreak}
        </Body>
      ) : null}
      {!isLargestText ? (
        // The steps repeat the list, which names every seat and opens its detail: screen readers skip them, avatars included (decision 0017).
        // They run edge to edge, as on the live podium.
        <View aria-hidden style={{ marginHorizontal: -th.space.xl }}>
          <PodiumStage entries={screen.podium} phase="final" onOpenSeat={setOpenRow} />
        </View>
      ) : null}
      <EndRankList
        game={screen.game}
        ranking={screen.ranking}
        titles={screen.titles}
        openRow={openRow}
        onOpen={setOpenRow}
        onClose={() => setOpenRow(undefined)}
        onRegister={screen.register}
      />
    </>
  );
}

/**
 * The rounds tab: every round, each touched to correct or delete it, which reopens the game when the round
 * removed was what ended it; a game ended by hand offers to play on.
 */
function EndRounds({ screen }: Readonly<EndScreenPartProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  // At the largest text tier the header keeps one line, so the end reason and the rounds played are said here.
  const isLargestText = useTextScale() === 'largest';
  return (
    <>
      {isLargestText ? (
        <Row align="center" gap="sm" wrap>
          <Chip tone="hero" strong label={screen.reason} />
          <Body size="small" color={th.colors.stage.muted}>
            {screen.playedLabel}
          </Body>
        </Row>
      ) : null}
      {screen.resume ? (
        <Column gap="sm">
          <Body size="small" color={th.colors.stage.muted}>
            {tr.end.resumeNote}
          </Body>
          <Button label={tr.end.resume} variant="ghostOnDark" onPress={screen.resume} />
        </Column>
      ) : null}
      <Card style={{ padding: th.space.md }}>
        <ScoreSheet game={screen.game} sheet={screen.sheet} />
      </Card>
    </>
  );
}

/** The chart tab: the score chart, drawn once a second round gives it a line to follow, and the highlights that mark its rounds. */
function ChartTab({ screen, pager }: Readonly<EndPagesProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Page width={pager.width} scrollRef={pager.chartPage}>
      {screen.game.rounds.length > 1 ? (
        <Column gap="md">
          <Label color={th.colors.stage.muted}>{tr.end.chart}</Label>
          <ScoreChart game={screen.game} selectedRound={pager.marked} onSelectRound={pager.setMarked} />
        </Column>
      ) : null}
      <HighlightTimeline rules={screen.game.rulesSnapshot} rows={screen.timeline} selected={pager.marked} onSelect={pager.markRound} />
    </Page>
  );
}
