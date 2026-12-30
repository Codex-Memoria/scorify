import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { StyleSheet } from 'react-native';
import { screen } from '@testing-library/react-native';
import { atLargestText } from '@/test/atLargestText';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { SettingRow } from '@/ui/forms/SettingRow';
import { Body } from '@/ui/typography/Body';

afterEach(() => {
  jest.restoreAllMocks();
});

/** The box that lays out the title and the controls: the title block's parent. */
const layoutBox = () => required(screen.getByText('Objectif').parent?.parent, 'the row’s layout box');

describe('SettingRow', () => {
  it('sets its controls under the title at the largest text size, where beside it they would break its words', async () => {
    atLargestText();
    await renderApp(
      <SettingRow title="Objectif" sub="Fin dès qu’il est atteint">
        <Body>Contrôles</Body>
      </SettingRow>
    );

    expect(StyleSheet.flatten(layoutBox().props.style).flexDirection).toBe('column');
    expect(screen.getByText('Contrôles').parent?.parent).toBe(layoutBox());
  });

  it('leaves its text to screen readers when the controls do not name it', async () => {
    await renderApp(
      <SettingRow title="Objectif">
        <Body>Contrôles</Body>
      </SettingRow>
    );

    const title = screen.getByText('Objectif').parent;
    expect(title).toHaveProp('importantForAccessibility', 'auto');
    expect(title).toHaveProp('accessibilityElementsHidden', false);
  });
});
