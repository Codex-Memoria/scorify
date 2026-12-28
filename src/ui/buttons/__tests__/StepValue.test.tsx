import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { StyleSheet } from 'react-native';
import { screen } from '@testing-library/react-native';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { StepValue } from '@/ui/buttons/StepValue';

const THOUSAND = fr.format.score(1000);

describe('StepValue', () => {
  it('keeps its number on one line, however large the text', async () => {
    await renderApp(<StepValue value={1000} size="lead" minWidthPt={64} />);

    expect(screen.getByText(THOUSAND)).toHaveProp('numberOfLines', 1);
  });

  it('gives its number at least the room asked for and grows past it, so a large number is neither cut nor wrapped', async () => {
    await renderApp(<StepValue value={1000} size="lead" minWidthPt={64} />);

    const style = StyleSheet.flatten(screen.getByText(THOUSAND).props.style);
    expect(style.minWidth).toBe(64);
    expect(style.width).toBeUndefined();
    expect(style.textAlign).toBe('center');
  });

  it('shows the children it is given when the number is not a score', async () => {
    await renderApp(
      <StepValue size="callout" minWidthPt={24}>
        {3}
      </StepValue>
    );

    expect(screen.getByText('3')).toHaveProp('numberOfLines', 1);
  });
});
