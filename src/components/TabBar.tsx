import React from 'react';
import { View } from 'react-native';
import { Dices, History, House, Users } from 'lucide-react-native';
import type { TourTargetId } from '@/domain/tour/tourSteps';
import { useTourTarget } from '@/hooks/useTourTarget';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { Body } from '@/ui/typography/Body';
import { useBottomInset } from '@/ui/layout/useBottomInset';
import { useTextScale } from '@/ui/layout/useTextScale';

/** What the bar reads of the props Expo Router hands a custom tab bar. */
export interface TabBarProps {
  readonly state: { readonly index: number; readonly routes: readonly { readonly key: string; readonly name: string }[] };
  readonly emitter: {
    emit(event: { type: 'tabPress'; target: string; canPreventDefault: true }): { defaultPrevented: boolean };
  };
  readonly navigateToTab: (routeKey: string) => void;
}

type TabName = keyof typeof ICONS;

interface TabButtonProps {
  readonly name: TabName;
  readonly focused: boolean;
  readonly onPress: () => void;
}

const ICONS = { index: House, players: Users, games: Dices, history: History } as const;
/** The tabs the guided tour points at; the home is where it runs. */
const TOUR_TARGETS = { players: 'tab.players', games: 'tab.games', history: 'tab.history' } as const satisfies Partial<Record<TabName, TourTargetId>>;
/** The bar's minimum height, its bottom padding included. */
const TAB_BAR_MIN_HEIGHT_PT = 84;

/** The app's bottom tabs: home, players, games and history, the open one highlighted; icons alone at the largest text tier, where the words break. */
export function TabBar({ state, emitter, navigateToTab }: Readonly<TabBarProps>): React.JSX.Element {
  const th = useTheme();
  const bottomInset = useBottomInset();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        justifyContent: 'space-around',
        backgroundColor: th.colors.tabBar,
        paddingTop: th.space.md,
        paddingBottom: bottomInset,
        minHeight: TAB_BAR_MIN_HEIGHT_PT,
      }}
    >
      {state.routes.map((route, index) => {
        if (!isTabName(route.name)) return null;
        const focused = state.index === index;
        const press = (): void => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };
        return <TabButton key={route.key} name={route.name} focused={focused} onPress={press} />;
      })}
    </View>
  );
}

function isTabName(name: string): name is TabName {
  return Object.hasOwn(ICONS, name);
}

function TabButton({ name, focused, onPress }: Readonly<TabButtonProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const Icon = ICONS[name];
  const iconOnly = useTextScale() === 'largest';
  const tourTarget = useTourTarget(name === 'index' ? undefined : TOUR_TARGETS[name]);
  const color = focused ? th.colors.tabActive : th.colors.tabInactive;
  // Without words the icon grows; icon, gap and indicator stay under the touch target, so the tab keeps its height.
  const iconSize = iconOnly ? th.size.iconXl : th.size.iconLg;
  return (
    <Pressable
      {...tourTarget}
      accessibilityRole="tab"
      accessibilityLabel={tr.tabs[name]}
      accessibilityState={{ selected: focused }}
      onPress={onPress}
      // A quarter of the bar each, the room a word needs as the text grows, with a margin that keeps it off the screen's edge.
      style={{ flex: 1, minHeight: th.size.touch, alignItems: 'center', gap: th.space.xs, paddingHorizontal: th.space.xs }}
    >
      <Icon testID="tab-icon" size={iconSize} color={color} strokeWidth={th.stroke.regular} />
      {/* One line, shrunk only where the word would not fit: broken in two, « Historique » stops reading as one word. */}
      {!iconOnly && (
        <Body size="caption" weight={focused ? 'bold' : 'regular'} color={color} numberOfLines={1} adjustsFontSizeToFit>
          {tr.tabs[name]}
        </Body>
      )}
      {/* Without its word, the open tab is told by a bar under its icon as well as by colour. */}
      {iconOnly && focused && (
        <View testID="tab-indicator" style={{ width: iconSize, height: th.space.xs, borderRadius: th.radius.pill, backgroundColor: color }} />
      )}
    </Pressable>
  );
}
