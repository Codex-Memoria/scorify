import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import type { GameHeroProps } from '@/features/play/components/GameHero';
import { GameHero } from '@/features/play/components/GameHero';
import fr from '@/i18n/fr';
import { atTextSize } from '@/test/atTextSize';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';

const LONG_NAME = 'Mille Sabords de la grande soirée entre amis du vendredi';
const LABEL = fr.game.endlessLabel(LONG_NAME);
const STARTED_AT = 1_700_000_000_000;

afterEach(() => {
  jest.restoreAllMocks();
});

/** The header at ×1 of a game with a guide, a table view and rounds counted; `changes` replace what a test looks at. */
async function renderHero(changes: Partial<GameHeroProps> = {}): Promise<void> {
  atTextSize(1);
  await renderApp(
    <GameHero
      label={LABEL}
      winText={undefined}
      startedAt={STARTED_AT}
      mode="table"
      onModeChange={() => {}}
      leaderText="Camille"
      played={6}
      roundName={fr.roundWords.round.name}
      countsRounds
      onBack={() => {}}
      onOpenGuide={() => {}}
      onToggleMenu={() => {}}
      {...changes}
    />
  );
}

describe('game header at ×1 with a long game name and the timer', () => {
  it('keeps the name out of the row of the back button, the timer and the menus', async () => {
    await renderHero();

    const navRow = required(screen.getByRole('button', { name: fr.game.backHome }).parent, 'the navigation row');
    expect(within(navRow).queryByText(LABEL)).not.toBeOnTheScreen();
    expect(within(navRow).getByRole('timer')).toBeOnTheScreen();
    expect(within(navRow).getByRole('button', { name: fr.game.options })).toBeOnTheScreen();
  });
});

describe('game header guide button', () => {
  it('opens the rules guide when it is pressed', async () => {
    const onOpenGuide = jest.fn<() => void>();
    await renderHero({ onOpenGuide });

    await userEvent.press(screen.getByRole('button', { name: fr.guide.open }));

    expect(onOpenGuide).toHaveBeenCalledTimes(1);
  });
});

describe('game header win direction', () => {
  it('says under the game name which total wins', async () => {
    await renderHero({ winText: fr.rules.lowestWins });

    expect(screen.getByText(fr.rules.lowestWins)).toBeOnTheScreen();
  });
});

describe('game header view switch', () => {
  it('offers the chart, and counts the round, for a game of rounds', async () => {
    await renderHero();

    expect(screen.getByRole('radio', { name: fr.game.chart })).toBeOnTheScreen();
    expect(screen.getByText(fr.roundWords.round.name)).toBeOnTheScreen();
  });

  it('shows « Scores » as the chosen view in the menu at ×2', async () => {
    atTextSize(2);
    await renderApp(
      <GameHero
        label={LABEL}
        winText={undefined}
        startedAt={STARTED_AT}
        mode="table"
        onModeChange={() => {}}
        leaderText="Camille"
        played={6}
        roundName={fr.roundWords.round.name}
        countsRounds
        onBack={() => {}}
        onOpenGuide={undefined}
        onToggleMenu={() => {}}
      />
    );

    expect(screen.getByRole('button', { name: fr.common.labelled(fr.game.view, 'Scores') })).toBeOnTheScreen();
  });
});
