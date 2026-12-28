import { describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';
import { hostChildren, styleOf } from '@/test/hostElements';
import type { HostElement } from '@/test/hostElements';
import { renderInTheme } from '@/test/renderInTheme';
import { themeList } from '@/theme/themes';
import { Button } from '@/ui/buttons/Button';
import { HeaderAction } from '@/ui/buttons/HeaderAction';
import { IconButton } from '@/ui/buttons/IconButton';
import { StepButton } from '@/ui/buttons/StepButton';
import { TextLink } from '@/ui/buttons/TextLink';
import { ChoiceMenu } from '@/ui/forms/ChoiceMenu';
import { NumberField } from '@/ui/forms/NumberField';
import { RemovableChip } from '@/ui/forms/RemovableChip';
import { SearchField } from '@/ui/forms/SearchField';
import { Segmented } from '@/ui/forms/Segmented';
import { TextField } from '@/ui/forms/TextField';
import { Toggle } from '@/ui/forms/Toggle';
import { ToggleRow } from '@/ui/forms/ToggleRow';
import { SheetHeader } from '@/ui/layout/SheetHeader';

/** The least height of a touch target on Android, and of WCAG 2.2 with room to spare. */
const TARGET_PT = 48;

const press = jest.fn();
const CONTROLS: readonly (readonly [name: string, control: React.JSX.Element])[] = [
  ['a button', <Button key="button" label="Go" onPress={press} />],
  ['a header action', <HeaderAction key="action" label="Go" onPress={press} />],
  [
    'an icon button',
    <IconButton key="icon" label="Go" onPress={press}>
      <Text>+</Text>
    </IconButton>,
  ],
  ['a step button', <StepButton key="step" label="Go" symbol="+" onPress={press} />],
  ['a small step button', <StepButton key="small" label="Go" symbol="+" size="sm" onPress={press} />],
  ['a text link', <TextLink key="link" label="Go" onPress={press} />],
  ['the smallest text link', <TextLink key="footnote" label="Go" size="footnote" onPress={press} />],
  ['the action of a sheet', <SheetHeader key="sheet" title="Title" action="Go" onAction={press} />],
  ['a switch', <Toggle key="toggle" label="Go" value onChange={press} />],
  ['a row that is a switch', <ToggleRow key="row" title="Go" value onChange={press} />],
  ['a removable chip', <RemovableChip key="chip" label="Go" accessibilityLabel="Go" onRemove={press} />],
  ['a segment', <Segmented key="segment" label="Group" options={[{ value: 'go', label: 'Go' }]} value="go" onChange={press} />],
  ['a menu', <ChoiceMenu key="menu" label="Menu" options={[{ value: 'go', label: 'Go' }]} value="go" onChange={press} />],
  ['a text field', <TextField key="field" label="Go" value="" onChangeText={press} />],
  ['a number field', <NumberField key="number" label="Go" value={10} onChange={press} />],
  ['a search field', <SearchField key="search" label="Go" placeholder="Search" value="" onChangeText={press} />],
];

/** The space a control takes a tap in beyond its own box, above and below. */
function slopOf({ props: { hitSlop } }: HostElement): number {
  if (typeof hitSlop === 'number') return 2 * hitSlop;
  const { top = 0, bottom = 0 } = (hitSlop ?? {}) as { readonly top?: number; readonly bottom?: number };

  return top + bottom;
}

/** The least height an element is drawn at: the one its style sets, or that of its tallest child; a line of text is at least as tall as its size. */
function leastHeightOf(element: HostElement): number {
  const { minHeight, height, fontSize } = styleOf(element);

  return Number(minHeight ?? height ?? fontSize ?? Math.max(0, ...hostChildren(element).map(leastHeightOf)));
}

/** The control on screen, by the name a screen reader says: its text on a button, its label on the others. */
const control = (): HostElement => screen.queryByRole('button', { name: /\bGo$/ }) ?? screen.getByLabelText('Go');

describe('touch targets', () => {
  it.each(CONTROLS)('%s is at least 48 pt tall in every theme', async (_name, shown) => {
    const heights: [string, number][] = [];
    for (const { id } of themeList) {
      await renderInTheme(id, shown);
      heights.push([id, leastHeightOf(control()) + slopOf(control())]);
      await screen.unmount();
    }

    expect(heights.filter(([, height]) => !(height >= TARGET_PT))).toEqual([]);
  });
});
