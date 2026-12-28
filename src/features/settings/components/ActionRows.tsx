import React from 'react';
import type { LucideIcon } from 'lucide-react-native';
import { ChevronRight } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { rowDivider } from '@/ui/layout/rowDivider';
import { Body } from '@/ui/typography/Body';
import { settingsRowStyle } from '@/features/settings/utils/settingsRowStyle';
import { Tappable } from '@/ui/buttons/Tappable';

/** Something the settings do on a tap: share the log, export the data, send feedback… */
export interface SettingsAction {
  readonly key: string;
  readonly icon: LucideIcon;
  readonly title: string;
  /** Says what the tap does, under the title and to a screen reader. */
  readonly sub: string;
  /** Out of reach while there is nothing to do; `sub` then says why. */
  readonly disabled?: boolean;
  /** Set when the tap goes down a level to another page; the chevron shows only then. */
  readonly opensPage?: true;
  readonly onPress: () => void;
}

/** The actions a card lists. */
export interface ActionRowsProps {
  readonly actions: readonly SettingsAction[];
}

interface ActionRowProps {
  readonly action: SettingsAction;
  readonly last: boolean;
}

/** A card of tappable rows, each with an icon, a title and a hint. */
export function ActionRows({ actions }: Readonly<ActionRowsProps>): React.JSX.Element {
  return (
    <Card style={{ overflow: 'hidden' }}>
      {actions.map((action, i) => (
        <ActionRow key={action.key} action={action} last={i === actions.length - 1} />
      ))}
    </Card>
  );
}

function ActionRow({ action, last }: Readonly<ActionRowProps>): React.JSX.Element {
  const th = useTheme();
  const Icon = action.icon;
  return (
    <Tappable
      onPress={action.onPress}
      disabled={action.disabled}
      accessibilityRole="button"
      accessibilityHint={action.sub}
      style={[settingsRowStyle(th), rowDivider(th, last)]}
    >
      <Icon size={th.size.iconLg} color={th.colors.accent} strokeWidth={th.stroke.bold} />
      <Column flex={1} gap="xxs">
        <Body size="callout" weight="medium">
          {action.title}
        </Body>
        <Body size="small" muted>
          {action.sub}
        </Body>
      </Column>
      {action.opensPage && <ChevronRight size={th.size.iconMd} color={th.colors.textMuted} strokeWidth={th.stroke.regular} />}
    </Tappable>
  );
}
