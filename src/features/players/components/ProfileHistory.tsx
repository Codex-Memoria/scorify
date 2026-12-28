import React from 'react';
import { View } from 'react-native';

import { TitleIcon } from '@/components/TitleIcon';
import type { Title } from '@/domain/awards/awardTitles';
import type { Game } from '@/domain/game/types';
import type { HistoryEntry } from '@/features/players/hooks/usePlayerProfileScreen';
import { historyEntryLabel, historyTitleText } from '@/features/players/utils/profileLabels';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { rowDivider } from '@/ui/layout/rowDivider';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Score } from '@/ui/typography/Score';
import { TextLink } from '@/ui/buttons/TextLink';
import { Tappable } from '@/ui/buttons/Tappable';

/** The finished games listed, and how the list unfolds. */
export interface ProfileHistoryProps {
  readonly results: readonly HistoryEntry[];
  /** Offers « Tout voir » or « Réduire »; false when everything already shows. */
  readonly canExpand: boolean;
  readonly isExpanded: boolean;
  readonly onToggle: () => void;
  /** Offers « Voir plus » under the list, unfolded, while games are left to list. */
  readonly hasMore: boolean;
  readonly onShowMore: () => void;
  readonly onOpenGame: (game: Game) => void;
  /** The time each game is dated against. */
  readonly nowMs: number;
}

interface HistoryRowProps {
  readonly result: HistoryEntry;
  readonly last: boolean;
  readonly nowMs: number;
  readonly onOpen: (game: Game) => void;
}

interface PlayerTitleLineProps {
  readonly title: Title | undefined;
}

interface PlaceColumnProps {
  readonly rank: number;
}

/** The place the column leaves room for: two digits, as in the ranking list of the end screen. */
const WIDEST_RANK = 10;

/** The column's designed width at the regular text size, a floor under the unseen text that sizes it. */
const RANK_MIN_WIDTH_PT = 32;

/** The player's finished games, latest first: place, game, title earned and day. */
export function ProfileHistory({
  results,
  canExpand,
  isExpanded,
  onToggle,
  hasMore,
  onShowMore,
  onOpenGame,
  nowMs,
}: Readonly<ProfileHistoryProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Column gap="md">
      <Row justify="space-between" align="center">
        <Label>{tr.profile.history}</Label>
        {canExpand ? <TextLink label={isExpanded ? tr.profile.collapse : tr.profile.seeAll} onPress={onToggle} size="small" weight="semi" /> : null}
      </Row>
      <Card>
        {results.map((result, i) => (
          <HistoryRow key={result.game.id} result={result} last={i === results.length - 1} nowMs={nowMs} onOpen={onOpenGame} />
        ))}
      </Card>
      {hasMore ? <TextLink label={tr.profile.showMore} onPress={onShowMore} size="small" weight="semi" /> : null}
    </Column>
  );
}

function HistoryRow({ result, last, nowMs, onOpen }: Readonly<HistoryRowProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  // At larger text sizes the column between the place and the date is too narrow: the date goes under it.
  const isStacked = useTextScale() !== 'regular';
  const { game } = result;
  const day = tr.format.relativeDay(game.endedAt, nowMs);
  const date = (
    <Body size="small" muted>
      {day}
    </Body>
  );
  return (
    <Tappable
      onPress={() => onOpen(game)}
      accessibilityRole="button"
      // The place column holds an unseen text to size itself: the button is named from its parts, not from its texts.
      accessibilityLabel={historyEntryLabel({ rank: result.rank, gameName: game.name, title: result.title, date: day }, tr)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: th.space.md,
        paddingVertical: th.space.md,
        paddingHorizontal: th.space.lg,
        ...rowDivider(th, last),
      }}
    >
      <PlaceColumn rank={result.rank} />
      <Column flex={1} gap="xxs">
        <Body weight="semi">{game.name}</Body>
        <PlayerTitleLine title={result.title} />
        {isStacked ? date : null}
      </Column>
      {isStacked ? null : date}
    </Tappable>
  );
}

/** The place on one line, in a column that holds a two-digit place at the current text size, the same on every row. */
function PlaceColumn({ rank }: Readonly<PlaceColumnProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <View style={{ minWidth: RANK_MIN_WIDTH_PT }}>
      {/* Unseen: the column grows with the text size and the language's ordinal, which a fixed width cannot follow. */}
      <Score size="body" bold aria-hidden style={{ opacity: 0 }}>
        {tr.format.ordinal(WIDEST_RANK)}
      </Score>
      <Score size="body" bold numberOfLines={1} color={rank === 1 ? th.colors.accent : th.colors.textMuted} style={{ position: 'absolute', left: 0 }}>
        {tr.format.ordinal(rank)}
      </Score>
    </View>
  );
}

/** The title the player earned in a game, after its icon in the rarity colour; it wraps rather than be cut short. */
function PlayerTitleLine({ title }: Readonly<PlayerTitleLineProps>): React.JSX.Element | null {
  const th = useTheme();
  const tr = useT();
  if (!title) return null;
  return (
    <Row align="center" gap="sm">
      <TitleIcon id={title.id} size={th.size.iconSm} color={th.colors.rarityOnSurface[title.rarity]} strokeWidth={th.stroke.bold} />
      <Body size="footnote" muted style={{ flexShrink: 1 }}>
        {historyTitleText(title, tr)}
      </Body>
    </Row>
  );
}
