import React from 'react';
import type { ListRenderItemInfo } from 'react-native';
import { FlatList } from 'react-native';
import { PlayerRow } from '@/features/players/components/PlayerRow';
import type { PlayerListing } from '@/features/players/hooks/usePlayersScreen';
import { usePlayersScreen } from '@/features/players/hooks/usePlayersScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { HeaderAction } from '@/ui/buttons/HeaderAction';
import { SearchField } from '@/ui/forms/SearchField';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Hero } from '@/ui/layout/Hero';
import { HeroTitleRow } from '@/ui/layout/HeroTitleRow';
import { Screen } from '@/ui/layout/Screen';
import { sectionCorners } from '@/ui/layout/sectionCorners';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';

interface PlayersHeroProps {
  readonly onAdd: () => void;
}

interface ListTopProps {
  readonly query: string;
  readonly onQuery: (query: string) => void;
  readonly registeredCount: number;
}

interface NoPlayersProps {
  readonly searching: boolean;
}

/**
 * The Players tab: the registered players, searchable, each with their record. One virtualised list holds the search, the rows and the swipe hint,
 * so they scroll together: a card scrolling on its own under a fixed hint leaves two rows in view at ×2.
 */
export default function PlayersScreen(): React.JSX.Element {
  const th = useTheme();
  const { query, setQuery, listings, registeredCount, add, open, edit, confirmDelete } = usePlayersScreen();
  const renderRow = ({ item, index }: ListRenderItemInfo<PlayerListing>): React.JSX.Element => {
    const last = index === listings.length - 1;
    return (
      <Card style={sectionCorners(th, index === 0, last)}>
        <PlayerRow player={item.player} stats={item.stats} last={last} onOpen={open} onEdit={edit} onDelete={confirmDelete} />
      </Card>
    );
  };
  return (
    <Screen header={<PlayersHero onAdd={add} />}>
      <FlatList
        data={listings}
        keyExtractor={playerKey}
        renderItem={renderRow}
        ListHeaderComponent={<ListTop query={query} onQuery={setQuery} registeredCount={registeredCount} />}
        ListEmptyComponent={<NoPlayers searching={query !== ''} />}
        ListFooterComponent={listings.length > 0 ? <SwipeHint /> : undefined}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: th.space.lg, paddingHorizontal: th.space.xl, paddingBottom: th.space.xxl }}
      />
    </Screen>
  );
}

function PlayersHero({ onAdd }: Readonly<PlayersHeroProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Hero>
      <HeroTitleRow title={tr.players.title} action={<HeaderAction label={tr.common.add} onPress={onAdd} />} />
    </Hero>
  );
}

function playerKey(listing: PlayerListing): string {
  return listing.player.id;
}

/** The search, then how many players are registered, above the rows. */
function ListTop({ query, onQuery, registeredCount }: Readonly<ListTopProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Column gap="lg" paddingBottom="md">
      <SearchField tone="page" value={query} onChangeText={onQuery} placeholder={tr.players.search} label={tr.players.search} />
      <Label>{tr.players.registered(registeredCount)}</Label>
    </Column>
  );
}

function NoPlayers({ searching }: Readonly<NoPlayersProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Card>
      <Body muted style={{ padding: th.space.lg }}>
        {searching ? tr.players.noMatch : tr.players.empty}
      </Body>
    </Card>
  );
}

function SwipeHint(): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Body size="small" color={th.colors.onBgMuted} style={{ textAlign: 'center', paddingTop: th.space.md }}>
      {tr.players.swipeHint}
    </Body>
  );
}
