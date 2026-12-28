import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import { GameCard } from '@/components/GameCard';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { styleOf } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { classic } from '@/theme/themes';
import { gameFacts } from '@/utils/gameCard';
import { templateBadge } from '@/utils/ruleLabels';

const facts = gameFacts(fr, { minPlayers: 2, maxPlayers: 8 }, { playMinutes: { min: 30, max: 30 }, minAge: 8 });
const badge = templateBadge(classic, { id: 'skyjo', name: 'Skyjo' });

afterEach(() => {
  jest.restoreAllMocks();
});

describe('GameCard', () => {
  it('is one button named after the game, whose value reads its details aloud', async () => {
    await renderApp(
      <GameCard
        name="Skyjo"
        badge={badge}
        lead="Cartes"
        facts={facts}
        rules="Cible 100"
        aside="3 parties"
        onPress={() => {}}
        accessibilityLabel="Skyjo"
      />
    );

    const details = ['Cartes', ...facts.map((fact) => fact.a11y), 'Cible 100'].join(', ');
    expect(screen.getByRole('button', { name: 'Skyjo' })).toHaveAccessibilityValue({ text: details });
  });

  it('leaves the lead out of the value for a game of one’s own', async () => {
    await renderApp(<GameCard name="Mon jeu" badge={badge} lead={undefined} facts={facts} onPress={() => {}} accessibilityLabel="Mon jeu" />);

    expect(screen.getByRole('button', { name: 'Mon jeu' })).toHaveAccessibilityValue({ text: facts.map((fact) => fact.a11y).join(', ') });
  });

  it('writes the initials of its badge, the aside and the rules on the card', async () => {
    await renderApp(
      <GameCard
        name="Skyjo"
        badge={badge}
        lead="Cartes"
        facts={facts}
        rules="Cible 100"
        aside="3 parties"
        onPress={() => {}}
        accessibilityLabel="Skyjo"
      />
    );

    for (const text of [badge.text, '3 parties', 'Cible 100']) expect(screen.getByText(text)).toBeOnTheScreen();
  });

  it.each([
    ['beside the name', false, 'row'],
    ['under the name at the largest text size', true, 'column'],
  ] as const)('puts the aside %s', async (_place, largest, direction) => {
    if (largest) atLargestText();
    await renderApp(
      <GameCard name="Skyjo" badge={badge} lead="Cartes" facts={facts} aside="3 parties" onPress={() => {}} accessibilityLabel="Skyjo" />
    );

    const nameLine = required(screen.getByText('Skyjo').parent, 'the name line');
    expect(styleOf(nameLine).flexDirection).toBe(direction);
    expect(within(nameLine).getByText('3 parties')).toBeOnTheScreen();
  });

  it('opens when pressed', async () => {
    const opened: string[] = [];
    await renderApp(
      <GameCard name="Skyjo" badge={badge} lead="Cartes" facts={facts} onPress={() => opened.push('Skyjo')} accessibilityLabel="Skyjo" />
    );

    await userEvent.press(screen.getByRole('button', { name: 'Skyjo' }));

    expect(opened).toEqual(['Skyjo']);
  });
});
