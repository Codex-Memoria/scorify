import React from 'react';
import { Modal, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { ArrowUpDown, Coins, Pencil, Shuffle, SlidersHorizontal, Trash2, Undo2 } from 'lucide-react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Tappable } from '@/ui/buttons/Tappable';
import { useStatusBarHeight } from '@/ui/layout/useStatusBarHeight';

/** The identifier of an entry of the game's options menu. */
export type GameMenuKey = 'deal' | 'whoStarts' | 'order' | 'rules' | 'editLast' | 'undoLast' | 'delete';

/** An entry of the game's options menu and what it does. */
export interface GameMenuItem {
  readonly key: GameMenuKey;
  readonly label: string;
  readonly onPress: () => void;
  readonly danger: boolean;
}

/** The menu's entries and whether it is open. */
export interface GameMenuProps {
  readonly visible: boolean;
  readonly items: readonly GameMenuItem[];
  readonly onClose: () => void;
}

interface MenuRowProps {
  readonly item: GameMenuItem;
  readonly onClose: () => void;
}

/** Drops the menu just under the header's navigation row, below the status bar. */
const MENU_TOP_OFFSET_PT = 56;
const MENU_MIN_WIDTH_PT = 240;
const MENU_ICONS: Readonly<Record<GameMenuKey, LucideIcon>> = {
  deal: Shuffle,
  whoStarts: Coins,
  order: ArrowUpDown,
  rules: SlidersHorizontal,
  editLast: Pencil,
  undoLast: Undo2,
  delete: Trash2,
};

/** The game's options, in a modal so screen readers stay inside the menu until it closes. */
export function GameMenu({ visible, items, onClose }: Readonly<GameMenuProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const statusBarHeight = useStatusBarHeight();
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      {/* Not a screen-reader element: iOS would read the menu as one and never reach its entries. */}
      {/* focusable={false} too: a Pressable stays a TalkBack and keyboard stop on Android otherwise. */}
      <Pressable style={{ flex: 1 }} onPress={onClose} accessible={false} focusable={false}>
        <View
          accessibilityViewIsModal
          accessibilityRole="menu"
          onAccessibilityEscape={onClose}
          style={{
            position: 'absolute',
            top: statusBarHeight + MENU_TOP_OFFSET_PT,
            right: th.space.lg,
            minWidth: MENU_MIN_WIDTH_PT,
            borderRadius: th.radius.card,
            backgroundColor: th.colors.surface,
            boxShadow: th.shadow.raised,
            overflow: 'hidden',
          }}
        >
          <Label color={th.colors.textMuted} style={{ paddingHorizontal: th.space.lg, paddingTop: th.space.md, paddingBottom: th.space.xs }}>
            {tr.game.menuTitle}
          </Label>
          {items.map((item) => (
            <MenuRow key={item.key} item={item} onClose={onClose} />
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

/** An entry that closes the menu, then runs. */
function MenuRow({ item, onClose }: Readonly<MenuRowProps>): React.JSX.Element {
  const th = useTheme();
  const Icon = MENU_ICONS[item.key];
  const color = item.danger ? th.colors.danger : th.colors.text;
  return (
    <Tappable
      accessibilityRole="menuitem"
      onPress={() => {
        onClose();
        item.onPress();
      }}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: th.space.md,
        minHeight: th.size.control,
        paddingHorizontal: th.space.lg,
      }}
    >
      <Icon size={th.size.iconMd} color={color} strokeWidth={th.stroke.regular} />
      <Body size="callout" weight="medium" color={color}>
        {item.label}
      </Body>
    </Tappable>
  );
}
