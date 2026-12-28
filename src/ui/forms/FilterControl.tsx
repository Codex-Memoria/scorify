import React, { useState } from 'react';
import { Keyboard } from 'react-native';
import { SlidersHorizontal } from 'lucide-react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/ui/buttons/Button';
import type { FilterModel } from '@/lib/filterGroups';
import { activeFilters } from '@/lib/filterGroups';
import { FilterSheet } from '@/ui/forms/FilterSheet';
import { RemovableChip } from '@/ui/forms/RemovableChip';
import { Column } from '@/ui/layout/Column';
import { FlexBox } from '@/ui/layout/FlexBox';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';

/** The filters to offer, what lifting every one does, and the field that sits beside the button. */
export interface FilterControlProps<G extends string> {
  readonly filters: FilterModel<G>;
  readonly onClear: () => void;
  /** A search field, say: it takes the width the button leaves, and the button drops under it from the large text tier up (decision 0014). */
  readonly children?: React.ReactNode;
}

/**
 * « Filtres · 2 », the button that opens the filters as a sheet, with the filters in force under it
 * as chips that lift each one in a tap. The same control on every screen that filters a list.
 */
export function FilterControl<G extends string>({ filters, onClear, children }: Readonly<FilterControlProps<G>>): React.JSX.Element {
  const tr = useT();
  const th = useTheme();
  const scale = useTextScale();
  const [isOpen, setOpen] = useState(false);
  const active = activeFilters(filters.groups);
  const isStacked = scale !== 'regular';
  // In a column, a field that grows would be given a height.
  const field = children && !isStacked ? <Column flex={1}>{children}</Column> : children;
  const open = (): void => {
    // The sheet would sit over the keyboard of a search field.
    Keyboard.dismiss();
    setOpen(true);
  };
  return (
    <Column gap="sm">
      <FlexBox direction={isStacked ? 'column' : 'row'} align={isStacked ? 'stretch' : 'center'} gap="sm">
        {field}
        <Button
          label={tr.filters.button(active.length)}
          accessibilityLabel={tr.filters.buttonA11y(active.length)}
          variant="secondary"
          icon={<SlidersHorizontal size={th.size.iconMd} color={th.button.secondary.fg} strokeWidth={th.stroke.regular} />}
          onPress={open}
        />
      </FlexBox>
      {active.length > 0 ? (
        <Row wrap gap="sm">
          {active.map(({ groupKey, label }) => (
            <RemovableChip
              key={groupKey}
              label={label}
              accessibilityLabel={tr.filters.remove(label)}
              onRemove={() => filters.choose(groupKey, undefined)}
            />
          ))}
        </Row>
      ) : null}
      {isOpen ? <FilterSheet filters={filters} onClear={onClear} onClose={() => setOpen(false)} /> : null}
    </Column>
  );
}
