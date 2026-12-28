import React from 'react';
import { View } from 'react-native';
import type { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { Trash2 } from 'lucide-react-native';
import type { Player } from '@/domain/game/types';
import type { PlayerStats } from '@/domain/stats/stats';
import { useT } from '@/i18n';
import { BOXED_TEXT_SCALE } from '@/theme/scale';
import { useTheme } from '@/theme/ThemeProvider';
import { TextLink } from '@/ui/buttons/TextLink';
import { PlayerAvatar } from '@/components/PlayerAvatar';
import { Column } from '@/ui/layout/Column';
import { rowDivider } from '@/ui/layout/rowDivider';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Tappable } from '@/ui/buttons/Tappable';

/** A listed player, their record, and what tapping, editing or swiping the row does. */
export interface PlayerRowProps {
  readonly player: Player;
  readonly stats: PlayerStats;
  /** Leaves out the divider under the last row of the card. */
  readonly last: boolean;
  readonly onOpen: (player: Player) => void;
  readonly onEdit: (player: Player) => void;
  /** Asks before deleting the player. */
  readonly onDelete: (player: Player) => void;
}

interface OpenActionProps extends Pick<PlayerRowProps, 'player' | 'stats' | 'onOpen' | 'onDelete'> {
  readonly isStacked: boolean;
}

interface DeleteActionProps {
  readonly player: Player;
  readonly swipeable: SwipeableMethods;
  readonly onDelete: (player: Player) => void;
}

/** How far the row slides to uncover the delete action. */
const DELETE_ACTION_WIDTH_PT = 96;

/** A player's row in the Players tab: swiped left it uncovers a delete action. */
export function PlayerRow({ player, stats, last, onOpen, onEdit, onDelete }: Readonly<PlayerRowProps>): React.JSX.Element {
  // Beside « Bearbeiten », the largest text leaves a name a column too narrow for « Camille » (decision 0014).
  const isStacked = useTextScale() === 'largest';
  const th = useTheme();
  return (
    <Swipeable
      friction={2}
      rightThreshold={60}
      renderRightActions={(_progress, _drag, swipeable) => <DeleteAction player={player} swipeable={swipeable} onDelete={onDelete} />}
    >
      {/* The edit button sits beside the open button, not inside it, so screen readers reach both. */}
      <View
        style={{
          ...(isStacked ? { paddingBottom: th.space.sm } : { flexDirection: 'row', alignItems: 'center', gap: th.space.sm }),
          paddingRight: th.space.lg,
          backgroundColor: th.colors.surface,
          ...rowDivider(th, last),
        }}
      >
        <OpenAction player={player} stats={stats} isStacked={isStacked} onOpen={onOpen} onDelete={onDelete} />
        <EditAction player={player} onEdit={onEdit} />
      </View>
    </Swipeable>
  );
}

/** Who the player is and how many of their games they won, which open their profile; a screen reader deletes them from here, where a finger swipes. */
function OpenAction({ player, stats, isStacked, onOpen, onDelete }: Readonly<OpenActionProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Tappable
      onPress={() => onOpen(player)}
      accessibilityRole="button"
      accessibilityHint={tr.players.swipeA11y}
      accessibilityActions={[{ name: 'delete', label: tr.common.delete }]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'delete') onDelete(player);
      }}
      style={{
        flex: isStacked ? undefined : 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: th.space.md,
        paddingVertical: th.space.md,
        paddingLeft: th.space.lg,
      }}
    >
      <PlayerAvatar player={player} size={th.size.avatarMd} />
      <Column flex={1}>
        <Body size="callout" weight="semi">
          {player.name}
        </Body>
        <Body size="small" muted>
          {tr.players.stats(stats.played, Math.round(stats.winRate * 100))}
        </Body>
      </Column>
    </Tappable>
  );
}

/** The way to the player's sheet, at the end of the row or, under the player, at the end of its own line. */
function EditAction({ player, onEdit }: Readonly<Pick<PlayerRowProps, 'player' | 'onEdit'>>): React.JSX.Element {
  const tr = useT();
  return (
    <View style={{ alignItems: 'flex-end' }}>
      <TextLink
        label={tr.common.editShort}
        accessibilityLabel={tr.common.edit(player.name)}
        onPress={() => onEdit(player)}
        size="callout"
        weight="semi"
      />
    </View>
  );
}

function DeleteAction({ player, swipeable, onDelete }: Readonly<DeleteActionProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  // The row closes whatever the answer: a deleted player's row leaves the list, a kept one is back in place.
  const handlePress = (): void => {
    swipeable.close();
    onDelete(player);
  };
  return (
    <Tappable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={tr.common.remove(player.name)}
      style={{ width: DELETE_ACTION_WIDTH_PT, backgroundColor: th.colors.danger, alignItems: 'center', justifyContent: 'center', gap: th.space.xs }}
    >
      <Trash2 size={th.size.iconLg} color={th.colors.onDanger} strokeWidth={th.stroke.regular} />
      <Body size="footnote" weight="bold" color={th.colors.onDanger} maxFontSizeMultiplier={BOXED_TEXT_SCALE}>
        {tr.common.delete}
      </Body>
    </Tappable>
  );
}
