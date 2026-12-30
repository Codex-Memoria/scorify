import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { GameCard } from '@/components/GameCard';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { gameFacts } from '@/utils/gameCard';
import { templateBadge } from '@/utils/ruleLabels';

const facts = gameFacts(fr, { minPlayers: 2, maxPlayers: 8 }, { playMinutes: { min: 30, max: 30 }, minAge: 8 });
const badge = templateBadge(classic, { id: 'skyjo', name: 'Skyjo' });

afterEach(() => {
  jest.restoreAllMocks();
});

describe('GameCard', () => {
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
});
