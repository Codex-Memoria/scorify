import React, { memo } from 'react';
import { View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import type { Game, Participant } from '@/domain/game/types';
import { useT } from '@/i18n';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useTheme } from '@/theme/ThemeProvider';
import { ParticipantAvatar } from '@/components/ParticipantAvatar';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { rowDivider } from '@/ui/layout/rowDivider';
import { sectionCorners } from '@/ui/layout/sectionCorners';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { CheckBadge } from '@/features/history/components/CheckBadge';
import { datedAt } from '@/features/history/utils/historyFilter';
import type { HistoryLine } from '@/features/history/utils/historyLine';
import { historyLabel, historyLine } from '@/features/history/utils/historyLine';
import type { RowSelection } from '@/features/history/utils/historySelection';
import type { TappableProps } from '@/ui/buttons/Tappable';
import { Tappable } from '@/ui/buttons/Tappable';
import { INLINE_SEPARATOR, inlineList } from '@/utils/inlineList';

/** A game of the history and its place in its section, whose rows together look like one card. */
export interface HistoryRowProps {
  readonly game: Game;
  /** The seat leading the game, none before its first round. */
  readonly leader: Participant | undefined;
  readonly first: boolean;
  readonly last: boolean;
  /** The time the game is dated against. */
  readonly nowMs: number;
  readonly onOpen: (game: Game) => void;
  /** Whether games are being selected to delete, and whether this one is. */
  readonly selection: RowSelection;
  /** Starts selecting with a game in progress, or selects or deselects it. */
  readonly onSelect: (game: Game) => void;
}

interface RowHandlers extends Pick<HistoryRowProps, 'onOpen' | 'onSelect'> {
  /** What the screen reader's action that starts selecting is called. */
  readonly selectLabel: string;
}

interface RowTitleProps {
  readonly name: string;
  readonly date: string;
  readonly hasChevron: boolean;
}

type RowPress = Pick<
  TappableProps,
  'onPress' | 'onLongPress' | 'disabled' | 'accessibilityRole' | 'accessibilityState' | 'accessibilityActions' | 'onAccessibilityAction'
>;

interface StatusLineProps {
  readonly line: HistoryLine;
}

/** The screen reader's equivalent of the long press. */
const SELECT_ACTION = 'select';

/**
 * One game: its leader, name and date, then where it stands in words; opens the game or its results.
 * While games are selected to delete, a game in progress is a checkbox, and a finished one reads as inert.
 */
// memo (docs/fr/STYLE.md): the SectionList calls renderItem again as it scrolls; a row with the same props is skipped.
export const HistoryRow = memo(function HistoryRow({
  game,
  leader,
  first,
  last,
  nowMs,
  onOpen,
  selection,
  onSelect,
}: Readonly<HistoryRowProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const name = useParticipantName();
  const isRunning = game.status === 'running';
  const isSelecting = selection !== 'off';
  const line = historyLine(game, name, tr);
  const date = tr.format.relativeDay(datedAt(game), nowMs);
  return (
    <Card style={sectionCorners(th, first, last)}>
      <Tappable
        {...rowPress(game, selection, { onOpen, onSelect, selectLabel: tr.history.select })}
        accessibilityLabel={historyLabel(game.name, line, date)}
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: th.space.md,
          paddingVertical: th.space.md,
          paddingHorizontal: th.space.lg,
          ...rowDivider(th, last),
        }}
      >
        {isRunning && isSelecting ? (
          <View style={{ alignSelf: 'center' }}>
            <CheckBadge checked={selection === 'checked'} />
          </View>
        ) : null}
        {leader ? <ParticipantAvatar seat={leader} size={th.size.avatarMd} /> : null}
        <Column flex={1} gap="xxs">
          <RowTitle name={game.name} date={date} hasChevron={isRunning && !isSelecting} />
          <StatusLine line={line} />
        </Column>
      </Tappable>
    </Card>
  );
});

/** The game's name, which wraps, with its date and chevron on its right; at larger text sizes the date drops under the name, which would not fit. */
function RowTitle({ name, date, hasChevron }: Readonly<RowTitleProps>): React.JSX.Element {
  const th = useTheme();
  const isStacked = useTextScale() !== 'regular';
  const dateText = (
    <Body size="footnote" muted style={{ flexShrink: 0 }}>
      {date}
    </Body>
  );
  return (
    <Column gap="xxs">
      <Row align="center" gap="sm">
        <Body weight="bold" style={{ flex: 1 }}>
          {name}
        </Body>
        {isStacked ? null : dateText}
        {hasChevron ? <ChevronRight size={th.size.iconMd} color={th.colors.textMuted} /> : null}
      </Row>
      {isStacked ? dateText : null}
    </Column>
  );
}

/** The state as a sentence, then the table and rounds as a muted tail; the whole wraps and is never cut short. */
function StatusLine({ line }: Readonly<StatusLineProps>): React.JSX.Element {
  return (
    <Body size="small">
      {line.status}
      {line.counts.length > 0 ? (
        <Body size="small" muted>
          {`${INLINE_SEPARATOR}${inlineList(line.counts)}`}
        </Body>
      ) : null}
    </Body>
  );
}

/**
 * What pressing the row does: opens the game; a long press, or the screen reader's « select » action,
 * starts selecting games in progress, and while selecting a game in progress is a checkbox and a finished one is inert.
 */
function rowPress(game: Game, selection: RowSelection, { onOpen, onSelect, selectLabel }: RowHandlers): RowPress {
  if (selection === 'off') {
    if (game.status === 'finished') return { onPress: () => onOpen(game), accessibilityRole: 'button' };
    return {
      onPress: () => onOpen(game),
      onLongPress: () => onSelect(game),
      accessibilityRole: 'button',
      accessibilityActions: [{ name: SELECT_ACTION, label: selectLabel }],
      onAccessibilityAction: ({ nativeEvent }) => {
        if (nativeEvent.actionName === SELECT_ACTION) onSelect(game);
      },
    };
  }
  if (game.status === 'finished') return { disabled: true, accessibilityRole: 'button' };
  // A long press toggles too: Pressability reads the handlers at release, and the press that started selecting is still down,
  // so without one it would end as a tap and deselect.
  return {
    onPress: () => onSelect(game),
    onLongPress: () => onSelect(game),
    accessibilityRole: 'checkbox',
    accessibilityState: { checked: selection === 'checked' },
  };
}
