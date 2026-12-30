import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { hostChildren } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { firstOf, required } from '@/test/required';
import { GridRows } from '@/ui/layout/GridRows';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

const rowOf = (letter: string) => required(screen.getByText(letter).parent, `the row of ${letter}`);

describe('GridRows', () => {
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
});
