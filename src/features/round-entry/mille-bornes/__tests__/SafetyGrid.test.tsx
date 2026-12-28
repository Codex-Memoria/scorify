import React from 'react';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import type { TestInstance } from 'test-renderer';
import type { Safety } from '@/domain/rulesets/mille-bornes/milleBornes';
import { SAFETY_CARDS } from '@/domain/rulesets/mille-bornes/milleBornes';
import { SafetyGrid } from '@/features/round-entry/mille-bornes/components/SafetyGrid';
import type { SafetyCard } from '@/features/round-entry/mille-bornes/hooks/useMilleBornesSheetScreen';
import fr from '@/i18n/fr';
import { hostChildren } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetApp } from '@/test/testApp';

jest.mock('lucide-react-native', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  const { iconModule } = jest.requireActual<typeof import('@/test/lucide.mock')>('@/test/lucide.mock');
  const drawnAs = (testID: string) =>
    function DrawnIcon() {
      return <View testID={testID} />;
    };

  return iconModule({ Fuel: drawnAs('fuel'), CircleDot: drawnAs('tire'), SteeringWheel: drawnAs('wheel'), Siren: drawnAs('siren') });
});

const inTheDeck = (card: Safety): SafetyCard => ({ card, isMine: false, isCoupFourre: false, isElsewhere: false, state: '—' });

const tileOf = (card: Safety): TestInstance =>
  screen.getByRole('button', { name: fr.milleBornes.safetyLabel(fr.milleBornes.safetyNames[card], 'Ana', '—') });

beforeEach(() => {
  resetApp();
});

describe('SafetyGrid', () => {
  it('draws each safety with an icon of its own, hidden from screen readers', async () => {
    await renderApp(<SafetyGrid sideName="Ana" cards={SAFETY_CARDS.map(inTheDeck)} onTap={() => undefined} />);

    const icons = SAFETY_CARDS.map((card) => {
      const box = required(hostChildren(tileOf(card))[0], 'the icon box');
      expect(box.props['aria-hidden']).toBe(true);

      return hostChildren(box).map((icon) => String(icon.props.testID));
    });

    expect(icons).toEqual([['fuel'], ['tire'], ['wheel'], ['siren']]);
  });

  it('tells which safety is tapped, by the name its tile writes', async () => {
    const tapped: Safety[] = [];
    await renderApp(<SafetyGrid sideName="Ana" cards={SAFETY_CARDS.map(inTheDeck)} onTap={(card) => tapped.push(card)} />);

    await userEvent.press(tileOf('drivingAce'));

    expect(tapped).toEqual(['drivingAce']);
    expect(within(tileOf('drivingAce')).getByText(fr.milleBornes.safetyNames.drivingAce)).toBeOnTheScreen();
  });
});
