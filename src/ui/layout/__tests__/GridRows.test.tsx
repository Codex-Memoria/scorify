import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { hostChildren } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { firstOf, required } from '@/test/required';
import { classic } from '@/theme/themes';
import { GridRows } from '@/ui/layout/GridRows';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

const rowOf = (letter: string) => required(screen.getByText(letter).parent, `the row of ${letter}`);

describe('GridRows', () => {
  it('lays its items out a given number to a row, a gap apart', async () => {
    await renderApp(
      <GridRows items={LETTERS} perRow={3} gap="xs">
        {(letter) => <Text key={letter}>{letter}</Text>}
      </GridRows>
    );

    expect(rowOf('B')).toBe(rowOf('A'));
    expect(rowOf('C')).toBe(rowOf('A'));
    expect(rowOf('D')).not.toBe(rowOf('A'));
    expect(rowOf('E')).toBe(rowOf('D'));
    expect(rowOf('A')).toHaveStyle({ flexDirection: 'row', gap: classic.space.xs });
  });

  it('pads the last row with empty cells, so its buttons keep the width of the others', async () => {
    await renderApp(
      <GridRows items={LETTERS} perRow={3} gap="xs">
        {(letter) => <Text key={letter}>{letter}</Text>}
      </GridRows>
    );

    const cells = hostChildren(rowOf('D'));
    const [, , filler] = firstOf(cells, 3, 'the cells of the last row');
    expect(cells).toHaveLength(3);
    expect(filler).toHaveStyle({ flex: 1 });
    expect(hostChildren(filler)).toHaveLength(0);
  });

  it('draws nothing for no items', async () => {
    await renderApp(
      <GridRows items={[]} perRow={3} gap="xs">
        {(letter: string) => <Text key={letter}>{letter}</Text>}
      </GridRows>
    );

    expect(screen.queryByText(/./)).toBeNull();
  });
});
