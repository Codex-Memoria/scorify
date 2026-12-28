import React from 'react';
import { View } from 'react-native';
import { Check } from 'lucide-react-native';
import type { LocaleSetting } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { rowDivider } from '@/ui/layout/rowDivider';
import { Body } from '@/ui/typography/Body';
import { settingsRowStyle } from '@/features/settings/utils/settingsRowStyle';
import { Tappable } from '@/ui/buttons/Tappable';

/** A language the app can speak, by its own name; `system` follows the phone. */
export interface LanguageOption {
  readonly value: LocaleSetting;
  readonly label: string;
}

/** The languages offered, the one chosen, and what choosing one does. */
export interface LanguagePickerProps {
  /** What the group is called, read by screen readers: the section's title. */
  readonly label: string;
  readonly options: readonly LanguageOption[];
  readonly selected: LocaleSetting;
  readonly onSelect: (value: LocaleSetting) => void;
}

interface LanguageRowProps {
  readonly option: LanguageOption;
  readonly on: boolean;
  readonly last: boolean;
  readonly onSelect: (value: LocaleSetting) => void;
}

/** The app's languages as a group of radio rows. */
export function LanguagePicker({ label, options, selected, onSelect }: Readonly<LanguagePickerProps>): React.JSX.Element {
  return (
    <Card style={{ overflow: 'hidden' }}>
      <View accessibilityRole="radiogroup" accessibilityLabel={label}>
        {options.map((option, i) => (
          <LanguageRow key={option.value} option={option} on={option.value === selected} last={i === options.length - 1} onSelect={onSelect} />
        ))}
      </View>
    </Card>
  );
}

function LanguageRow({ option, on, last, onSelect }: Readonly<LanguageRowProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Tappable
      onPress={() => onSelect(option.value)}
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      style={[settingsRowStyle(th), rowDivider(th, last)]}
    >
      <Body size="callout" weight={on ? 'bold' : 'medium'} style={{ flex: 1 }}>
        {option.label}
      </Body>
      {on ? <Check size={th.size.iconLg} color={th.colors.accent} strokeWidth={th.stroke.bold} /> : null}
    </Tappable>
  );
}
