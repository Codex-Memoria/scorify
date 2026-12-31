import { useState } from 'react';
import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, screen, userEvent } from '@testing-library/react-native';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { StepButton } from '@/ui/buttons/StepButton';
import { Body } from '@/ui/typography/Body';

interface CounterProps {
  readonly max: number;
}

/** A count its button raises up to `max`. */
function Counter({ max }: Readonly<CounterProps>): React.JSX.Element {
  const [count, setCount] = useState(0);
  return (
    <>
      <Body testID="count">{count}</Body>
      <StepButton label="Plus 1" symbol="+" onPress={() => setCount(count + 1)} disabled={count === max} />
    </>
  );
}

const shownCount = (): number => Number(screen.getByTestId('count').props.children);

/** Lets the clock run while the button is held, one short stretch at a time so that each step is drawn before the next. */
async function waitHeld(durationMs: number): Promise<void> {
  const stretchMs = 10;
  for (let waitedMs = 0; waitedMs < durationMs; waitedMs += stretchMs) await act(() => jest.advanceTimersByTime(stretchMs));
}

pressOnFakeClock();

describe('StepButton', () => {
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

  it('steps once when tapped, and faster and faster while held', async () => {
    await renderApp(<Counter max={100} />);
    const button = screen.getByRole('button', { name: 'Plus 1' });

    await userEvent.press(button);
    expect(shownCount()).toBe(1);

    await fireEvent(button, 'longPress');
    await waitHeld(1000);
    const afterOneSecond = shownCount();
    await waitHeld(1000);
    const afterTwoSeconds = shownCount();
    expect(afterOneSecond).toBeGreaterThan(2);
    expect(afterTwoSeconds - afterOneSecond).toBeGreaterThan(afterOneSecond);

    await fireEvent(button, 'pressOut');
    await waitHeld(1000);
    expect(shownCount()).toBe(afterTwoSeconds);
  });

  it('stops at the bound while still held', async () => {
    await renderApp(<Counter max={3} />);

    await fireEvent(screen.getByRole('button', { name: 'Plus 1' }), 'longPress');
    await waitHeld(2000);

    expect(shownCount()).toBe(3);
  });

  it('fades and is announced unavailable while disabled', async () => {
    await renderApp(<StepButton label="Moins 1 pour Ana" symbol="−" disabled onPress={() => {}} />);

    const button = screen.getByRole('button', { name: 'Moins 1 pour Ana' });
    expect(button).toBeDisabled();
    expect(button).toHaveStyle({ opacity: classic.opacity.disabled });
  });
});
