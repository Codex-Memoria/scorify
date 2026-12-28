import React from 'react';
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent } from '@testing-library/react-native';
import { GoalStepper } from '@/components/GoalStepper';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';

pressOnFakeClock();

const LABELS = { down: 'Moins', up: 'Plus', none: 'Aucun objectif' };
const button = (name: string) => screen.getByRole('button', { name });

describe('GoalStepper', () => {
  it('steps a goal down and up', async () => {
    const onStep = jest.fn();
    await renderApp(<GoalStepper value={10} labels={LABELS} onStep={onStep} onAdd={jest.fn()} />);

    await userEvent.press(button('Moins'));
    await userEvent.press(button('Plus'));

    expect(onStep.mock.calls).toEqual([[-1], [1]]);
  });

  it('says there is no goal, and switches it on with +', async () => {
    const onAdd = jest.fn();
    const onStep = jest.fn();
    await renderApp(<GoalStepper value={undefined} labels={LABELS} onStep={onStep} onAdd={onAdd} />);
    expect(screen.getByLabelText('Aucun objectif')).toBeOnTheScreen();
    expect(button('Moins')).toBeDisabled();

    await userEvent.press(button('Plus'));

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onStep).not.toHaveBeenCalled();
  });

  it.each([
    { value: 5, off: 'Moins', on: 'Plus' },
    { value: 20, off: 'Plus', on: 'Moins' },
  ])('turns « $off » off at $value, a bound of the goal', async ({ value, off, on }) => {
    await renderApp(<GoalStepper value={value} labels={LABELS} bounds={{ min: 5, max: 20 }} onStep={jest.fn()} onAdd={jest.fn()} />);

    expect(button(off)).toBeDisabled();
    expect(button(on)).toBeEnabled();
  });

  it('takes a goal typed in its box', async () => {
    const onChange = jest.fn();
    await renderApp(<GoalStepper value={10} labels={LABELS} typed={{ label: 'Objectif', onChange }} onStep={jest.fn()} onAdd={jest.fn()} />);

    await fireEvent.changeText(screen.getByLabelText('Objectif'), '250');

    expect(onChange).toHaveBeenLastCalledWith(250);
  });
});
