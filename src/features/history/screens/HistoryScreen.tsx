import React from 'react';
import type { SectionListData, SectionListRenderItemInfo } from 'react-native';
import { SectionList } from 'react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/buttons/Button';
import { FilterControl } from '@/ui/forms/FilterControl';
import type { FilterModel } from '@/lib/filterGroups';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Footer } from '@/ui/layout/Footer';
import { Hero } from '@/ui/layout/Hero';
import { Screen } from '@/ui/layout/Screen';
import { useFooterActionStyle } from '@/ui/layout/useFooterActionStyle';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Title } from '@/ui/typography/Title';
import { HistoryRow } from '@/features/history/components/HistoryRow';
import type { HistoryEntry, HistorySection } from '@/features/history/hooks/useHistoryScreen';
import { useHistoryScreen } from '@/features/history/hooks/useHistoryScreen';
import type { HistorySelection } from '@/features/history/hooks/useHistorySelection';
import type { HistoryGroupKey } from '@/features/history/utils/historyFilterGroups';

interface HistoryHeroProps {
  readonly summary: string;
}

interface HistoryFilterHeaderProps {
  readonly filters: FilterModel<HistoryGroupKey>;
  readonly onClear: () => void;
}

interface SelectionFooterProps {
  readonly selection: HistorySelection;
}

interface FinishedFooterProps {
  readonly onClearFilters: () => void;
}

interface NoMatchProps {
  readonly message: string;
  readonly onClear: () => void;
}

type SectionInfo = Readonly<{ section: SectionListData<HistoryEntry, HistorySection> }>;

/** The games the filters keep, those in progress first, then the finished ones; a virtualised list, since the history only grows. */
export default function HistoryScreen(): React.JSX.Element {
  const th = useTheme();
  const { sections, filters, clearFilters, summary, nowMs, open, selection } = useHistoryScreen();
  const renderRow = ({ item, index, section }: SectionListRenderItemInfo<HistoryEntry, HistorySection>): React.JSX.Element => (
    <HistoryRow
      game={item.game}
      leader={item.leader}
      first={index === 0}
      last={index === section.data.length - 1}
      nowMs={nowMs}
      onOpen={open}
      selection={selection.rowOf(item.game)}
      onSelect={selection.select}
    />
  );
  const renderSectionFooter = ({ section }: SectionInfo): React.JSX.Element | null => (
    <FinishedFooter section={section} onClearFilters={clearFilters} />
  );
  return (
    <Screen header={<HistoryHero summary={summary} />} footer={selection.isSelecting ? <SelectionFooter selection={selection} /> : undefined}>
      <SectionList
        sections={sections}
        keyExtractor={gameKey}
        contentContainerStyle={{ paddingTop: th.space.lg, paddingHorizontal: th.space.xl, paddingBottom: th.space.xxl }}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={filters ? <HistoryFilterHeader filters={filters} onClear={clearFilters} /> : undefined}
        renderSectionHeader={renderSectionHeader}
        renderSectionFooter={renderSectionFooter}
        renderItem={renderRow}
      />
    </Screen>
  );
}

function HistoryHero({ summary }: Readonly<HistoryHeroProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Hero>
      <Title accessibilityRole="header" size="largeTitle" color={th.colors.onHero}>
        {tr.history.title}
      </Title>
      <Body size="small" color={th.colors.heroMuted} style={{ marginTop: th.space.xs }}>
        {summary}
      </Body>
    </Hero>
  );
}

/** While games are selected to delete: leaving the selection, and deleting the selected games, red as every deletion. */
function SelectionFooter({ selection }: Readonly<SelectionFooterProps>): React.JSX.Element {
  const tr = useT();
  const actionStyle = useFooterActionStyle();
  return (
    <Footer>
      <Button label={tr.common.cancel} variant="secondary" onPress={selection.cancel} style={actionStyle} />
      <Button
        label={tr.history.deleteSelected(selection.count)}
        variant="danger"
        disabled={selection.count === 0 || selection.isDeleting}
        onPress={selection.deleteSelected}
        style={actionStyle}
      />
    </Footer>
  );
}

function HistoryFilterHeader({ filters, onClear }: Readonly<HistoryFilterHeaderProps>): React.JSX.Element {
  return (
    <Column paddingBottom="xl">
      <FilterControl filters={filters} onClear={onClear} />
    </Column>
  );
}

function gameKey(entry: HistoryEntry): string {
  return entry.game.id;
}

function renderSectionHeader({ section }: SectionInfo): React.JSX.Element {
  return <SectionHeader section={section} />;
}

function SectionHeader({ section }: SectionInfo): React.JSX.Element {
  const th = useTheme();
  return (
    <Label heading style={{ paddingTop: section.first ? 0 : th.space.xl, paddingBottom: th.space.md }}>
      {section.title}
    </Label>
  );
}

/** Under an empty finished section: where results will appear, or a way out of filters that keep none. */
function FinishedFooter({ section, onClearFilters }: SectionInfo & Readonly<FinishedFooterProps>): React.JSX.Element | null {
  const tr = useT();
  if (section.empty === 'noMatch') return <NoMatch message={tr.history.noMatch} onClear={onClearFilters} />;
  if (section.empty === 'nothingMatches') return <NoMatch message={tr.history.noGameMatch} onClear={onClearFilters} />;
  if (section.empty === 'noGames') return <EmptyHistory />;
  return null;
}

/** Says what the filters keep none of, and clears them. */
function NoMatch({ message, onClear }: Readonly<NoMatchProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Card style={{ padding: th.space.lg, gap: th.space.md }}>
      <Body muted>{message}</Body>
      <Button label={tr.filters.clearAll} variant="secondary" onPress={onClear} />
    </Card>
  );
}

/** Says where the results will appear while no game is finished. */
function EmptyHistory(): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Card style={{ padding: th.space.lg }}>
      <Body muted>{tr.history.empty}</Body>
    </Card>
  );
}
