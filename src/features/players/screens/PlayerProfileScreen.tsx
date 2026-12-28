import React from 'react';
import { ProfileFigures } from '@/features/players/components/ProfileFigures';
import { ProfileHero } from '@/features/players/components/ProfileHero';
import { ProfileHistory } from '@/features/players/components/ProfileHistory';
import { ProfileRecords } from '@/features/players/components/ProfileRecords';
import { RecentFormCard } from '@/features/players/components/RecentFormCard';
import { TitleShowcase } from '@/features/players/components/TitleShowcase';
import { TopGames } from '@/features/players/components/TopGames';
import { usePlayerProfileScreen } from '@/features/players/hooks/usePlayerProfileScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Screen } from '@/ui/layout/Screen';
import { Body } from '@/ui/typography/Body';

/** How far the figure cards ride up over the bottom of the dark band. */
const CARD_OVERLAP_PT = 40;

/** A player's profile: headline figures, recent form, favourite games, records, titles and finished games. */
export default function PlayerProfileScreen(): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { profile, toggleTitles, toggleHistory, showMoreHistory, back, edit, openGame } = usePlayerProfileScreen();
  if (!profile) {
    return (
      <Screen>
        <Column flex={1} align="center" justify="center">
          <Body color={th.colors.onBg}>{tr.profile.missing}</Body>
        </Column>
      </Screen>
    );
  }

  const { player, stats } = profile;
  return (
    <Screen scroll paddingBottom="xxxl">
      <ProfileHero player={player} overlapPt={CARD_OVERLAP_PT} onBack={back} onEdit={() => edit(player)} />
      <Column paddingX="xl" gap="xl" style={{ marginTop: -CARD_OVERLAP_PT }}>
        <ProfileFigures figures={profile.figures} />
        {stats.played > 0 ? <RecentFormCard form={profile.form} /> : null}
        {stats.topGames.length > 0 ? <TopGames games={stats.topGames} /> : null}
        {stats.played > 0 ? <ProfileRecords records={profile.records} onOpenGame={openGame} /> : <NoStats />}
        <TitleShowcase
          titles={profile.titles}
          found={profile.titlesFound}
          canExpand={profile.canExpandTitles}
          isExpanded={profile.areTitlesExpanded}
          onToggle={toggleTitles}
        />
        {profile.history.length > 0 ? (
          <ProfileHistory
            results={profile.history}
            canExpand={profile.canExpandHistory}
            isExpanded={profile.isHistoryExpanded}
            onToggle={toggleHistory}
            hasMore={profile.hasMoreHistory}
            onShowMore={showMoreHistory}
            onOpenGame={openGame}
            nowMs={profile.nowMs}
          />
        ) : null}
      </Column>
    </Screen>
  );
}

function NoStats(): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Card style={{ padding: th.space.lg }}>
      <Body muted>{tr.profile.noStats}</Body>
    </Card>
  );
}
