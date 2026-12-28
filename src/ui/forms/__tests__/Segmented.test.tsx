import React, { useState } from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { StyleSheet } from 'react-native';
import { fireEvent, screen, userEvent, within } from '@testing-library/react-native';
import { atLargestText } from '@/test/atLargestText';
import { renderInTheme } from '@/test/renderInTheme';
import { themeList, themes } from '@/theme/themes';
import { Segmented } from '@/ui/forms/Segmented';

const OPTIONS = [
  { value: 'table', label: 'Tableau' },
  { value: 'chart', label: 'Courbes' },
] as const;

function Harness(): React.JSX.Element {
  const [value, setValue] = useState<'table' | 'chart'>('table');
  return <Segmented label="Affichage" options={OPTIONS} value={value} onChange={setValue} />;
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Segmented', () => {
  it('tells screen readers which option is chosen, and chooses the one pressed', async () => {
    await renderInTheme('classic', <Harness />);

    await userEvent.press(screen.getByRole('radio', { name: 'Courbes' }));

    expect(screen.getByRole('radio', { name: 'Courbes' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Tableau' })).not.toBeChecked();
  });

  it('stacks its options one under another, for large text', async () => {
    await renderInTheme('classic', <Segmented label="Zone" options={OPTIONS} value="table" onChange={() => undefined} stacked />);

    expect(screen.getByLabelText('Zone')).toHaveStyle({ flexDirection: 'column' });
  });

  it('stacks its options by itself once one would take two lines beside another', async () => {
    atLargestText();
    const options = [
      { value: 'highest', label: '↑ Plus grand' },
      { value: 'lowest', label: '↓ Plus petit' },
    ];
    await renderInTheme('classic', <Segmented label="Qui gagne" options={options} value="highest" onChange={() => undefined} />);

    expect(screen.getByLabelText('Qui gagne')).toHaveStyle({ flexDirection: 'column' });
  });

  it('goes by the width it is given, once laid out', async () => {
    await renderInTheme('classic', <Harness />);
    expect(screen.getByLabelText('Affichage')).toHaveStyle({ flexDirection: 'row' });

    await fireEvent(screen.getByLabelText('Affichage'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 100, height: 48 } } });

    expect(screen.getByLabelText('Affichage')).toHaveStyle({ flexDirection: 'column' });
  });

  it.each([false, true])('centres the label of every option, so one that wraps lines up with one that does not (stacked: %s)', async (stacked) => {
    await renderInTheme('classic', <Segmented label="Zone" options={OPTIONS} value="table" onChange={() => undefined} stacked={stacked} />);

    for (const option of OPTIONS) {
      expect(screen.getByText(option.label)).toHaveStyle({ textAlign: 'center' });
    }
  });

  it('announces its options as one named radio group', async () => {
    await renderInTheme('classic', <Harness />);

    const group = screen.getByLabelText('Affichage');

    expect(group).toHaveProp('accessibilityRole', 'radiogroup');
    expect(within(group).getAllByRole('radio')).toHaveLength(OPTIONS.length);
  });

  it.each(themeList.map((th) => th.id))('gives each option a target of the touch size within its track in %s', async (themeId) => {
    await renderInTheme(themeId, <Harness />);

    // A target's size is not measured off-device: its height plus the slop around it is. A slop past
    // the track would not count, a touch never reaching outside its parent's bounds.
    const { padding } = themes[themeId].segment.surface;
    for (const option of screen.getAllByRole('radio')) {
      const { minHeight } = StyleSheet.flatten(option.props.style);
      const slop = option.props.hitSlop ?? {};
      expect(Math.max(slop.top ?? 0, slop.bottom ?? 0)).toBeLessThanOrEqual(padding);
      expect(Number(minHeight) + (slop.top ?? 0) + (slop.bottom ?? 0)).toBeGreaterThanOrEqual(themes[themeId].size.touch);
    }
  });
});
