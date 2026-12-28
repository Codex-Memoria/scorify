import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Modal, Pressable, Text, View } from 'react-native';
import { heardAnnouncements, isGroupedByAncestor, modalHostOf, modalOf, radiosOutsideGroups, repeatedButtonNames } from '@/test/a11y';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('radiosOutsideGroups', () => {
  it('names the radio buttons that sit in no radio group, however the group and the name are written', async () => {
    await render(
      <View>
        <View role="radiogroup">
          <Pressable role="radio" aria-label="In a group" />
        </View>
        <View accessibilityRole="radiogroup">
          <Pressable accessibilityRole="radio" accessibilityLabel="In an older group" />
        </View>
        <Pressable role="radio" aria-label="Alone" />
        <Pressable accessibilityRole="radio" accessibilityLabel="Alone too" />
      </View>
    );

    expect(radiosOutsideGroups(screen)).toEqual(['Alone', 'Alone too']);
  });

  it('says so for a radio button that has no explicit name', async () => {
    await render(
      <Pressable role="radio">
        <Text>Named by its text</Text>
      </Pressable>
    );

    expect(radiosOutsideGroups(screen)).toEqual(['(no explicit name)']);
  });
});

describe('repeatedButtonNames', () => {
  it('gives once each explicit name that more than one button has', async () => {
    await render(
      <View>
        <Pressable role="button" aria-label="Same" />
        <Pressable accessibilityRole="button" accessibilityLabel="Same" />
        <Pressable role="button" aria-label="Same" />
        <Pressable role="button" aria-label="Other" />
      </View>
    );

    expect(repeatedButtonNames(screen)).toEqual(['Same']);
  });

  it('leaves out the buttons named by their text, which it cannot tell apart from a label', async () => {
    await render(
      <View>
        <Pressable role="button">
          <Text>Same</Text>
        </Pressable>
        <Pressable role="button">
          <Text>Same</Text>
        </Pressable>
      </View>
    );

    expect(repeatedButtonNames(screen)).toEqual([]);
  });
});

describe('isGroupedByAncestor', () => {
  it('is true for an element inside a button, which iOS reads as one', async () => {
    await render(
      <Pressable role="button">
        <Text>Inside</Text>
      </Pressable>
    );

    expect(isGroupedByAncestor(screen.getByText('Inside'))).toBe(true);
  });

  it('is false for a button that no screen-reader element holds', async () => {
    await render(
      <View>
        <Pressable role="button" aria-label="Alone" />
      </View>
    );

    expect(isGroupedByAncestor(screen.getByRole('button', { name: 'Alone' }))).toBe(false);
  });
});

describe('modal lookups', () => {
  it('find the modal view and the native modal that hold an element', async () => {
    const close = jest.fn<() => void>();
    await render(
      <Modal visible onRequestClose={close}>
        <View accessibilityViewIsModal>
          <Text>Inside</Text>
        </View>
      </Modal>
    );

    const inside = screen.getByText('Inside');

    expect(modalOf(inside).props.accessibilityViewIsModal).toBe(true);
    expect(modalHostOf(inside).props.onRequestClose).toBe(close);
  });

  it('say which kind of modal an element is missing', async () => {
    await render(<Text>Outside</Text>);

    const outside = screen.getByText('Outside');

    expect(() => modalOf(outside)).toThrow('accessibilityViewIsModal');
    expect(() => modalHostOf(outside)).toThrow('onRequestClose');
  });
});

describe('heardAnnouncements', () => {
  it('gathers what screen readers are told, with or without options', () => {
    const heard = heardAnnouncements();

    AccessibilityInfo.announceForAccessibility('Saved');
    AccessibilityInfo.announceForAccessibilityWithOptions('Undone', { queue: true });

    expect(heard).toEqual(['Saved', 'Undone']);
  });
});
