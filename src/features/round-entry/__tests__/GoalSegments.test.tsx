import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { GoalSegments } from '@/features/round-entry/components/GoalSegments';
import { styleOf } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';

describe('GoalSegments', () => {
  it('swaps the side’s colour and its ink on the segments passed a third time, and dots the ones passed twice', async () => {
    await renderApp(<GoalSegments count={2} filled={5} color={0} />);

    const [thirdLap, secondLap] = screen.getAllByTestId('goal-segment', { includeHiddenElements: true });

    expect(styleOf(required(thirdLap, 'a segment')).backgroundColor).toBe(styleOf(required(secondLap, 'a segment')).borderColor);
    expect(styleOf(required(thirdLap, 'a segment')).borderColor).toBe(styleOf(required(secondLap, 'a segment')).backgroundColor);
    expect(screen.getAllByTestId('goal-segment-dot', { includeHiddenElements: true })).toHaveLength(1);
  });
});
