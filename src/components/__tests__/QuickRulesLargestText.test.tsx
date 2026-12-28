import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { StyleSheet } from 'react-native';
import { screen } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { QuickRules } from '@/components/QuickRules';
import { rulesEditOf } from '@/utils/rulesEdit';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';

afterEach(() => {
  jest.restoreAllMocks();
});

const RULES = { ...QUICK_RULES, targetScore: 1000, maxRounds: 10 };

async function renderQuickRules(): Promise<void> {
  await renderApp(<QuickRules edit={rulesEditOf(RULES, QUICK_RULES, false, () => undefined)} />);
}

describe('quick rules at the largest text size', () => {
  it('keeps the round limit on one line, in a box that grows with it', async () => {
    atLargestText();
    await renderQuickRules();

    const limit = screen.getByText(fr.format.score(10));
    const style = StyleSheet.flatten(limit.props.style);
    expect(limit).toHaveProp('numberOfLines', 1);
    expect(style.width).toBeUndefined();
    expect(style.minWidth).toBeGreaterThan(0);
  });

  it('puts the target’s stepper under its title and explanation, so neither is cut mid-word', async () => {
    atLargestText();
    await renderQuickRules();

    const box = required(screen.getByText(fr.newGame.pointsTarget).parent?.parent, 'the target row’s layout box');
    expect(StyleSheet.flatten(box.props.style).flexDirection).toBe('column');
    expect(screen.getByText(fr.newGame.pointsTargetHint).parent).toBe(screen.getByText(fr.newGame.pointsTarget).parent);
    expect(screen.getByRole('button', { name: fr.newGame.targetUp }).parent?.parent?.parent).toBe(box);
  });
});
