import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen } from '@testing-library/react-native';
import type { KeyboardEvent } from 'react-native';
import { DeviceEventEmitter, Platform, StyleSheet, Text } from 'react-native';
import { renderApp } from '@/test/render';
import { FooterInset } from '@/ui/layout/FooterInset';

// The phone's reduce-motion setting, as Reanimated reads it.
let mockReducedMotion = false;
// Reanimated's animated view takes its transition props to the native side and hands the host none: a plain view shows what it was given.
jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual<{ default: object }>('react-native-reanimated');
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { __esModule: true, ...actual, default: { ...actual.default, View }, useReducedMotion: () => mockReducedMotion };
});

afterEach(() => {
  mockReducedMotion = false;
  jest.restoreAllMocks();
});

const OWN_PT = 4;
const TOP_PT = 16;

/** The padding and transition of the frame around `Contenu`. */
const frameStyle = () => StyleSheet.flatten(screen.getByText('Contenu').parent?.props.style);

const raiseKeyboard = (durationMs: number): Promise<void> => {
  const frame = { height: 259, screenY: 481, screenX: 0, width: 360 };
  const event: KeyboardEvent = { duration: durationMs, easing: 'keyboard', startCoordinates: frame, endCoordinates: frame, isEventFromThisApp: true };
  return act(async () => {
    DeviceEventEmitter.emit('keyboardWillShow', event);
  });
};

describe('FooterInset', () => {
  it('moves its bottom padding to the keyboard over the time the system announces', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    await renderApp(
      <FooterInset ownPt={OWN_PT} topPt={TOP_PT}>
        <Text>Contenu</Text>
      </FooterInset>
    );

    await raiseKeyboard(400);

    expect(frameStyle()).toMatchObject({ paddingBottom: 14, transitionProperty: 'paddingBottom', transitionDuration: 400 });
  });

  it('keeps its own look beside the padding it animates', async () => {
    await renderApp(
      <FooterInset ownPt={OWN_PT} topPt={TOP_PT} style={{ paddingTop: TOP_PT }}>
        <Text>Contenu</Text>
      </FooterInset>
    );

    expect(frameStyle()).toMatchObject({ paddingTop: TOP_PT });
  });

  it('jumps to its padding when the phone asks for reduced motion', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    mockReducedMotion = true;
    await renderApp(
      <FooterInset ownPt={OWN_PT} topPt={TOP_PT}>
        <Text>Contenu</Text>
      </FooterInset>
    );

    await raiseKeyboard(400);

    expect(frameStyle()).toMatchObject({ paddingBottom: 14, transitionDuration: 0 });
  });
});
