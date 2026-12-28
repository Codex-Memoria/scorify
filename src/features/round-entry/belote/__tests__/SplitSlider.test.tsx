import React, { useState } from 'react';
import { describe, expect, it } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { SplitSlider } from '@/features/round-entry/belote/components/SplitSlider';

function Split({ disabled = false }: { disabled?: boolean }) {
  const [value, setValue] = useState(81);
  return (
    <SplitSlider
      value={value}
      total={162}
      onChange={setValue}
      leftColor="blue"
      rightColor="green"
      label="Partage"
      valueText={`${value}`}
      disabled={disabled}
    />
  );
}

const slider = () => screen.getByLabelText('Partage');
const touch = (pageX: number, locationX: number) => ({ nativeEvent: { pageX, locationX } });

describe('SplitSlider', () => {
  it('puts the split under the finger, held between both ends while dragging', async () => {
    await renderApp(<Split />);
    await fireEvent(slider(), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 324, height: 44 } } });
    // The bar starts at page x 20: a touch at 220 is 200 px in, 100 points out of 162.
    await fireEvent(slider(), 'touchStart', { nativeEvent: { pageX: 210, pageY: 100 } });
    expect(slider().props.onMoveShouldSetResponder({ nativeEvent: { pageX: 220, pageY: 101 } })).toBe(true);
    await fireEvent(slider(), 'responderGrant', touch(220, 200));
    expect(slider()).toHaveAccessibilityValue({ now: 100 });
    await fireEvent(slider(), 'responderMove', touch(-40, 0));
    expect(slider()).toHaveAccessibilityValue({ now: 0 });
    await fireEvent(slider(), 'responderMove', touch(900, 0));
    expect(slider()).toHaveAccessibilityValue({ now: 162 });
  });

  it('steps a point at a time for screen readers', async () => {
    await renderApp(<Split />);
    await fireEvent(slider(), 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    expect(slider()).toHaveAccessibilityValue({ now: 80 });
  });

  it('leaves a scroll that starts on the bar to the sheet', async () => {
    await renderApp(<Split />);
    await fireEvent(slider(), 'touchStart', { nativeEvent: { pageX: 100, pageY: 100 } });
    expect(slider().props.onMoveShouldSetResponder({ nativeEvent: { pageX: 103, pageY: 140 } })).toBe(false);
    expect(slider()).toHaveAccessibilityValue({ now: 81 });
  });

  it('keeps a drag it has taken from a scroll view that asks for it', async () => {
    await renderApp(<Split />);

    expect(await fireEvent(slider(), 'responderTerminationRequest')).toBe(false);
  });

  it('leaves the split alone for a touch before the bar is laid out', async () => {
    await renderApp(<Split />);

    await fireEvent(slider(), 'responderGrant', touch(220, 200));

    expect(slider()).toHaveAccessibilityValue({ now: 81 });
  });

  it('takes neither drags nor steps while locked', async () => {
    await renderApp(<Split disabled />);
    expect(slider().props.accessibilityActions).toEqual([]);
    await fireEvent(slider(), 'touchStart', { nativeEvent: { pageX: 100, pageY: 100 } });
    expect(slider().props.onMoveShouldSetResponder({ nativeEvent: { pageX: 160, pageY: 100 } })).toBe(false);
  });
});
