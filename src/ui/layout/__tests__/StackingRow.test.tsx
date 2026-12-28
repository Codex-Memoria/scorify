import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { atLargestText } from '@/test/atLargestText';
import { renderApp } from '@/test/render';
import { StackingRow } from '@/ui/layout/StackingRow';

afterEach(() => {
  jest.restoreAllMocks();
});

const row = (
  <StackingRow gap="md">
    <Text>Points</Text>
  </StackingRow>
);

describe('StackingRow', () => {
  it('lays its children side by side', async () => {
    await renderApp(row);

    expect(screen.getByText('Points').parent).toHaveStyle({ flexDirection: 'row', gap: 12 });
  });

  it('stacks them at the largest text size, with the same gap', async () => {
    atLargestText();
    await renderApp(row);

    expect(screen.getByText('Points').parent).toHaveStyle({ flexDirection: 'column', gap: 12 });
  });
});
