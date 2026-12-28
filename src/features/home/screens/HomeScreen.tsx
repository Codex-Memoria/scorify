import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { HomeHeader } from '@/features/home/components/HomeHeader';
import { RecentGames } from '@/features/home/components/RecentGames';
import { ReplayCard } from '@/features/home/components/ReplayCard';
import { RunningGameCard } from '@/features/home/components/RunningGameCard';
import { StartTiles } from '@/features/home/components/StartTiles';
import { useHomeScreen } from '@/features/home/hooks/useHomeScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { ThemeBackdrop } from '@/ui/ThemeBackdrop';
import { NoticeBanner } from '@/ui/feedback/NoticeBanner';
import { Column } from '@/ui/layout/Column';
import { Screen } from '@/ui/layout/Screen';
import { Title } from '@/ui/typography/Title';

/** Home: the same layout for every theme, which changes only its colours, faces and shapes (decision 0015). */
export default function HomeScreen(): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const home = useHomeScreen();
  const { running, recent, unreadableNotice: notice, blockGap, statusBarStyle } = home;
  return (
    <Screen scroll paddingBottom="xxl">
      {/* The home sits on the page, not under a dark band: the icons read on it while it is shown. */}
      {statusBarStyle ? <StatusBar style={statusBarStyle} /> : null}
      <ThemeBackdrop seed={3} />
      {/* The header's padding is out here: it measures the width it can use. */}
      <Column paddingX="xl" style={{ paddingTop: home.headerPaddingTopPt }}>
        <HomeHeader onSettings={home.openSettings} />
      </Column>
      {notice ? (
        <Column paddingTop={blockGap} paddingX="xl">
          <NoticeBanner kind="warning" title={notice.title} message={notice.message} action={{ label: tr.common.ok, onPress: notice.close }} />
        </Column>
      ) : null}
      {home.closeConsentNote ? (
        <Column paddingTop={blockGap} paddingX="xl">
          <NoticeBanner
            kind="success"
            title={tr.telemetry.notedTitle}
            message={tr.telemetry.notedMessage}
            action={{ label: tr.common.ok, onPress: home.closeConsentNote }}
          />
        </Column>
      ) : null}
      <Column paddingTop={blockGap} paddingX="xl">
        <Title accessibilityRole="header" size="display" color={th.colors.onBg} leading="tight">
          {tr.home.title}
        </Title>
      </Column>
      <Column paddingTop={blockGap} paddingX="xl" gap="xl">
        <StartTiles onChooseGame={home.chooseGame} onQuickGame={home.startQuickGame} />
        {running ? <RunningGameCard game={running} onOpen={() => home.openGame(running)} /> : null}
        {home.replay ? <ReplayCard game={home.replay} onReplay={home.rematch} /> : null}
        <RecentGames games={recent} label={tr.home.recent} nowMs={home.nowMs} onOpen={home.openResults} onReplay={home.rematch} />
      </Column>
    </Screen>
  );
}
