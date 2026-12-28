import { describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';
import { styleOf } from '@/test/hostElements';
import type { HostElement } from '@/test/hostElements';
import { renderInTheme } from '@/test/renderInTheme';
import { themeList } from '@/theme/themes';
import { Button } from '@/ui/buttons/Button';
import { HeaderAction } from '@/ui/buttons/HeaderAction';
import { IconButton } from '@/ui/buttons/IconButton';
import { StepButton } from '@/ui/buttons/StepButton';
import { TextLink } from '@/ui/buttons/TextLink';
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
];

/** The space a control takes a tap in beyond its own box, above and below. */
function slopOf({ props: { hitSlop } }: HostElement): number {
  if (typeof hitSlop === 'number') return 2 * hitSlop;
  const { top = 0, bottom = 0 } = (hitSlop ?? {}) as { readonly top?: number; readonly bottom?: number };

  return top + bottom;
}

/** The least height a tap is taken on: the control's own, or a line of its text, which is at least as tall as its size. */
function targetHeightOf(control: HostElement): number {
  const { minHeight, height } = styleOf(control);
  const own = minHeight ?? height ?? styleOf(screen.getByText('Go')).fontSize;

  return Number(own) + slopOf(control);
}

describe('touch targets', () => {
  it.each(CONTROLS)('%s is at least 48 pt tall in every theme', async (_name, control) => {
    const heights: [string, number][] = [];
    for (const { id } of themeList) {
      await renderInTheme(id, control);
      heights.push([id, targetHeightOf(screen.getByRole('button', { name: 'Go' }))]);
      await screen.unmount();
    }

    expect(heights.filter(([, height]) => !(height >= TARGET_PT))).toEqual([]);
  });
});
