import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent } from '@testing-library/react-native';
import { harmonies } from '@/catalog/games/harmonies.game';
import type { Game, SheetLine } from '@/domain/game/types';
import FinalScoreSheet from '@/features/round-entry/screens/FinalScoreSheetScreen';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

const BASE = harmonies.rules.sheetLines ?? [];
const CRESCENDO = harmonies.expansions?.[0]?.lines ?? [];
const { trees, water, animals } = fr.sheetLines;

async function open(sheetLines: readonly SheetLine[], templateId: Game['templateId'] = null, guests: readonly string[] = ['Alice']): Promise<Game> {
  const game = await testApp().services.games.start({
    templateId,
    name: 'Harmonies',
    rules: { ...harmonies.rules, sheetLines },
    participants: guests.map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  await renderApp(<FinalScoreSheet />);

  return game;
}

const type = (name: string, value: string) => fireEvent.changeText(screen.getByLabelText(fr.finalScore.boxA11y(name, 'Alice')), value);
const subtotal = (block: string, value: string) => screen.getByLabelText(fr.common.labelled(fr.finalScore.subtotalOf(block), value));
const total = (value: string) => screen.getByLabelText(fr.common.labelled(fr.finalScore.total, value));

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('the Harmonies pad', () => {
  it('subtotals the landscapes and the eight animal cards, then saves every box', async () => {
    const game = await open(BASE);
    expect(subtotal(animals, '–')).toBeOnTheScreen();

    await type(trees, '4');
    await type(water, '19');
    await type(`${animals} 1`, '5');
    await type(`${animals} 8`, '16');

    expect(subtotal(fr.finalScore.landscapes, '23')).toBeOnTheScreen();
    expect(subtotal(animals, '21')).toBeOnTheScreen();
    expect(total('44')).toBeOnTheScreen();
    expect(screen.queryByText('Crescendo')).not.toBeOnTheScreen();

    await userEvent.press(screen.getByRole('button', { name: fr.finalScore.validate }));
    const saved = required(
      testApp()
        .store.getState()
        .games.find(({ id }) => id === game.id),
      'the game'
    );
    expect(Object.values(saved.rounds[0]?.sheet ?? {})).toMatchObject([{ trees: 4, water: 19, animals: 5, 'animals#8': 16 }]);
  });

  it('keeps its names and subtotals under the largest text', async () => {
    atLargestText();
    await open(BASE);
    await type(trees, '4');

    expect(screen.getByText(trees)).toBeOnTheScreen();
    expect(subtotal(fr.finalScore.landscapes, '4')).toBeOnTheScreen();
  });

  describe('its scoring reminder', () => {
    const toggle = () => screen.getByRole('button', { name: fr.guide.open });
    const openFromCatalog = async (lines: readonly SheetLine[]) =>
      open(lines, (await testApp().services.templates.ensureCatalogGame(harmonies, 'fr')).id);

    it('starts with which total wins', async () => {
      await openFromCatalog(BASE);
      await userEvent.press(toggle());

      expect(screen.getByText(fr.rules.highestWins)).toBeOnTheScreen();
    });

    it('folds again when touched again', async () => {
      await openFromCatalog(BASE);
      await userEvent.press(toggle());
      expect(toggle()).toBeExpanded();

      await userEvent.press(toggle());

      expect(toggle()).toBeCollapsed();
    });

    it('folds again for the next seat, whose page starts on its boxes', async () => {
      const { id } = await testApp().services.templates.ensureCatalogGame(harmonies, 'fr');
      await open(BASE, id, ['Alice', 'Bruno']);
      await userEvent.press(toggle());

      await userEvent.press(screen.getByRole('button', { name: fr.finalScore.nextSeat('Bruno') }));

      expect(toggle()).toBeCollapsed();
    });

    it('adds what the expansion changes when it is played', async () => {
      await openFromCatalog([...BASE, ...CRESCENDO]);
      await userEvent.press(toggle());

      expect(screen.getByLabelText('Murmures. Cube seul sur sa case : 2. Avec un cube animal : 5')).toBeOnTheScreen();
      expect(screen.getByLabelText(/^Arbres, face D\. Hauteur 1 : 2\./)).toBeOnTheScreen();
    });
  });
});
