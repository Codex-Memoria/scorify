import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { Pressable } from '@/ui/buttons/Pressable';
import { SharedPresses } from '@/ui/buttons/SharedPresses';

/** The controls pressed, in order, once « A » is pressed and « B » 40 ms after it. */
async function pressedAmong(Around: React.ComponentType<{ readonly children: React.ReactNode }>): Promise<readonly string[]> {
  const pressed: string[] = [];
  await render(
    <Around>
      {['A', 'B'].map((name) => (
        <Pressable key={name} accessibilityRole="button" onPress={() => pressed.push(name)}>
          <Text>{name}</Text>
        </Pressable>
      ))}
    </Around>
  );
  await fireEvent.press(screen.getByRole('button', { name: 'A' }), { nativeEvent: { timestamp: 1000 } });
  await fireEvent.press(screen.getByRole('button', { name: 'B' }), { nativeEvent: { timestamp: 1040 } });

  return pressed;
}

describe('Pressable', () => {
  it('ignores the ghost of a press on a control that shares its presses', async () => {
    expect(await pressedAmong(SharedPresses)).toEqual(['A']);
  });
});
