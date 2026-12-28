import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { LogChip } from '@/features/round-entry/components/LogChip';
import { renderApp } from '@/test/render';

describe('LogChip', () => {
  it('is read by the label it is given, in place of its short text', async () => {
    await renderApp(<LogChip text="B +3" color={0} accessibilityLabel="Mène 3 : Bleus +3" />);

    expect(screen.getByLabelText('Mène 3 : Bleus +3')).toBeOnTheScreen();
  });

  it('stays silent without a label, where the log around it says what it shows', async () => {
    await renderApp(<LogChip text="B" color={0} />);

    expect(screen.getByText('B').parent).toHaveProp('accessible', false);
  });
});
