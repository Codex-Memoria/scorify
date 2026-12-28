import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { StepButton } from '@/ui/buttons/StepButton';

describe('StepButton', () => {
  it('draws a score step at the control size, above the touch minimum', async () => {
    await renderApp(<StepButton label="Plus 1 pour Ana" symbol="+" onPress={() => {}} />);

    expect(screen.getByRole('button', { name: 'Plus 1 pour Ana' })).toHaveStyle({ width: classic.size.control, height: classic.size.control });
  });

  it('writes the step it moves by after its symbol, widening to its text from the control size', async () => {
    await renderApp(<StepButton label="Retirer 100 à Ana" symbol="−" amount="100" onPress={() => {}} />);

    const button = screen.getByRole('button', { name: 'Retirer 100 à Ana' });
    expect(button).toHaveTextContent('−100');
    expect(button).toHaveStyle({ minWidth: classic.size.control, height: classic.size.control });
    expect(button).not.toHaveStyle({ width: classic.size.control });
  });

  it('reaches the touch size at the small control size, through its slop', async () => {
    await renderApp(<StepButton label="Moins 1 pour Ana" symbol="−" size="sm" onPress={() => {}} />);

    // A target's size is not measured off-device: the button's height plus the slop around it is.
    const button = screen.getByRole('button', { name: 'Moins 1 pour Ana' });
    expect(button).toHaveStyle({ height: classic.size.controlSm });
    expect(classic.size.controlSm + 2 * button.props.hitSlop).toBeGreaterThanOrEqual(classic.size.touch);
  });

  it('fades and is announced unavailable while disabled', async () => {
    await renderApp(<StepButton label="Moins 1 pour Ana" symbol="−" disabled onPress={() => {}} />);

    const button = screen.getByRole('button', { name: 'Moins 1 pour Ana' });
    expect(button).toBeDisabled();
    expect(button).toHaveStyle({ opacity: classic.opacity.disabled });
  });
});
