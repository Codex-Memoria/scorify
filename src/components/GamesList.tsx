import React from 'react';
import type { SectionListData, SectionListRenderItemInfo } from 'react-native';
import { SectionList, View } from 'react-native';
import { GameEntryCard } from '@/components/GameEntryCard';
import type { GamesListModel, MissingGameProposal } from '@/hooks/useGamesList';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { TextLink } from '@/ui/buttons/TextLink';
import { FilterControl } from '@/ui/forms/FilterControl';
import { SearchField } from '@/ui/forms/SearchField';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import type { Tone } from '@/ui/layout/tone';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import type { GameEntry, GamesSection } from '@/utils/gameSections';
import { gameEntryKey } from '@/utils/gameSections';

/** The games list, what tapping a game does, and the page it sits on. */
export interface GamesListProps {
  readonly list: GamesListModel;
  readonly onOpen: (entry: GameEntry) => void;
  /** The background the list is drawn on, which the section titles follow. */
  readonly tone: Extract<Tone, 'page' | 'surface'>;
  /** Closes the list, such as a way to make a game from scratch. */
  readonly footer?: React.ReactElement;
}

interface SearchBarProps {
  readonly list: GamesListModel;
}

interface SectionTitleProps {
  readonly section: GamesSection;
  readonly tone: GamesListProps['tone'];
}

interface MissingGameLinkProps {
  readonly proposal: MissingGameProposal;
  readonly tone: GamesListProps['tone'];
}

type SectionInfo = Readonly<{ section: SectionListData<GameEntry, GamesSection> }>;

/**
 * The one list of games (decision 0021): « Tes jeux », most played first, then « Tous les jeux »,
 * with the search and the filters above. A virtualised list, since the catalogue only grows.
 */
export function GamesList({ list, onOpen, tone, footer }: Readonly<GamesListProps>): React.JSX.Element {
  const th = useTheme();
  const renderItem = ({ item }: SectionListRenderItemInfo<GameEntry, GamesSection>): React.JSX.Element => (
    <GameEntryCard entry={item} onOpen={onOpen} />
  );
  const renderSectionHeader = ({ section }: SectionInfo): React.JSX.Element => <SectionTitle section={section} tone={tone} />;
  return (
    <SectionList
      sections={list.sections}
      keyExtractor={gameEntryKey}
      renderItem={renderItem}
      renderSectionHeader={renderSectionHeader}
      ItemSeparatorComponent={ItemGap}
      ListHeaderComponent={<SearchBar list={list} />}
      ListEmptyComponent={<NoGames />}
      ListFooterComponent={
        <>
          {footer}
          {list.proposal ? <MissingGameLink proposal={list.proposal} tone={tone} /> : null}
        </>
      }
      stickySectionHeadersEnabled={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingTop: th.space.lg, paddingHorizontal: th.space.xl, paddingBottom: th.space.xxl }}
    />
  );
}

/** The search field, with the filters beside it or, at large text sizes, under it. */
function SearchBar({ list }: Readonly<SearchBarProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Column paddingBottom="md">
      <FilterControl filters={list.filters} onClear={list.clearFilters}>
        <SearchField value={list.query} onChangeText={list.setQuery} placeholder={tr.catalog.search} label={tr.catalog.search} />
      </FilterControl>
    </Column>
  );
}

function SectionTitle({ section, tone }: Readonly<SectionTitleProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Label
      heading
      color={tone === 'surface' ? th.colors.textMuted : th.colors.onBgMuted}
      style={{ paddingTop: th.space.md, paddingBottom: th.space.sm }}
    >
      {section.key === 'mine' ? tr.games.mine : tr.games.all}
    </Label>
  );
}

function ItemGap(): React.JSX.Element {
  const th = useTheme();
  return <View style={{ height: th.space.sm }} />;
}

function NoGames(): React.JSX.Element {
  const tr = useT();

  return <Body muted>{tr.catalog.none}</Body>;
}

/** After the last game: the one not found can be asked for, which is how the catalogue learns what it lacks. */
function MissingGameLink({ proposal, tone }: Readonly<MissingGameLinkProps>): React.JSX.Element {
  const tr = useT();
  const { name, write } = proposal;
  const label = name === undefined ? tr.message.tellMissingGame : tr.message.propose(name);

  return (
    <Row paddingTop="md">
      <TextLink label={label} onPress={write} tone={tone} size="callout" weight="semi" />
    </Row>
  );
}
