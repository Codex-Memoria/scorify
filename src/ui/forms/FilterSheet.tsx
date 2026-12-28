import React from 'react';
import { ScrollView } from 'react-native';
import { Check } from 'lucide-react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/buttons/Button';
import { Tappable } from '@/ui/buttons/Tappable';
import { ModalCard } from '@/ui/feedback/ModalCard';
import type { FilterGroup, FilterModel } from '@/lib/filterGroups';
import { Column } from '@/ui/layout/Column';
import { rowDivider } from '@/ui/layout/rowDivider';
import { SheetHeader } from '@/ui/layout/SheetHeader';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';

/** The filters to choose from, and what lifting every one and closing the sheet do. */
export interface FilterSheetProps<G extends string> {
  readonly filters: FilterModel<G>;
  readonly onClear: () => void;
  readonly onClose: () => void;
}

interface FilterGroupListProps<G extends string> {
  readonly group: FilterGroup<G>;
  readonly onChoose: FilterModel<G>['choose'];
}

interface OptionRowProps {
  readonly label: string;
  readonly checked: boolean;
  readonly last: boolean;
  readonly onPress: () => void;
}

/** The tallest the sheet gets: its header and « Tout afficher » stay in view, the groups scroll between them (German at text ×2). */
const MAX_SHEET_HEIGHT = '90%';

/**
 * The filters as a bottom sheet, built as the player detail is: one list of single choices per group,
 * « all » first, applied at once, the sheet staying open. « Fermer », the backdrop and Back close it.
 */
export function FilterSheet<G extends string>({ filters, onClear, onClose }: Readonly<FilterSheetProps<G>>): React.JSX.Element {
  const tr = useT();
  return (
    <ModalCard placement="bottom" onDismiss={onClose} style={{ paddingTop: 0, paddingHorizontal: 0, maxHeight: MAX_SHEET_HEIGHT }}>
      <SheetHeader title={tr.filters.title} action={tr.common.close} onAction={onClose} />
      <ScrollView style={{ flexShrink: 1 }} persistentScrollbar>
        <Column gap="lg" paddingX="xl" paddingTop="md">
          {filters.groups.map((group) => (
            <FilterGroupList key={group.key} group={group} onChoose={filters.choose} />
          ))}
        </Column>
      </ScrollView>
      <Column paddingX="xl" paddingTop="md">
        <Button label={tr.filters.clearAll} variant="secondary" onPress={onClear} />
      </Column>
    </ModalCard>
  );
}

function FilterGroupList<G extends string>({ group, onChoose }: Readonly<FilterGroupListProps<G>>): React.JSX.Element {
  const th = useTheme();
  const { key, label, allLabel, options, selected } = group;
  return (
    <Column>
      <Label heading color={th.colors.textMuted}>
        {label}
      </Label>
      <Column accessibilityRole="radiogroup" accessibilityLabel={label}>
        <OptionRow label={allLabel} checked={selected === undefined} last={options.length === 0} onPress={() => onChoose(key, undefined)} />
        {options.map((option, i) => (
          <OptionRow
            key={option.key}
            label={option.label}
            checked={option.key === selected?.key}
            last={i === options.length - 1}
            onPress={() => onChoose(key, option.key)}
          />
        ))}
      </Column>
    </Column>
  );
}

/** A choice on a line of its own, the one made marked by a tick, a tint and a bolder name: never by colour alone. */
function OptionRow({ label, checked, last, onPress }: Readonly<OptionRowProps>): React.JSX.Element {
  const th = useTheme();
  return (
    <Tappable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked }}
      style={[
        {
          minHeight: th.size.touch,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: th.space.md,
          paddingVertical: th.space.sm,
          paddingHorizontal: th.space.md,
          backgroundColor: checked ? th.colors.selectedTint : undefined,
        },
        rowDivider(th, last),
      ]}
    >
      <Body weight={checked ? 'bold' : 'regular'} style={{ flexShrink: 1 }}>
        {label}
      </Body>
      {checked ? <Check size={th.size.iconMd} color={th.colors.selected.bg} strokeWidth={th.stroke.bold} /> : null}
    </Tappable>
  );
}
