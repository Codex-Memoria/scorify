import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { toTemplateId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { GameTemplate } from '@/domain/game/types';
import TemplateEditor from '@/features/library/screens/TemplateEditorScreen';
import fr from '@/i18n/fr';
import { pressOnFakeClock } from '@/test/pressClock';
import { doubleTap, renderApp } from '@/test/render';
import { resetRouter, router, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

/** Opens the editor on a saved game counted at the end, with `rules` over it. */
async function openEditor(rules: Partial<GameTemplate> = {}): Promise<void> {
  const saved = { ...QUICK_RULES, id: toTemplateId('t1'), name: 'Jeu', createdAt: 0, allowNegative: false, finalScoring: true };
  await testApp().services.templates.save({ ...saved, ...rules });
  setParams({ id: 't1' });
  await renderApp(<TemplateEditor />);
}

const press = (name: string) => userEvent.press(screen.getByRole('button', { name }));
const field = (position: number) => screen.getByLabelText(fr.template.lineNumber(position));
const stored = () => testApp().db.stored('templates', 't1');

async function save(): Promise<void> {
  await press('OK');
  await waitFor(() => expect(router.back).toHaveBeenCalled());
}

describe('the score sheet of a game', () => {
  it('moves a line two places on two quick presses', async () => {
    const lines = ['A', 'B', 'C'].map((name, i) => ({ id: `custom-${i + 1}`, name }));
    await openEditor({ sheetLines: lines });

    await doubleTap(screen.getByRole('button', { name: fr.common.moveUp('C') }));
    await save();

    expect(stored()).toMatchObject({ sheetLines: [{ name: 'C' }, { name: 'A' }, { name: 'B' }] });
  });

  it('takes the lines the user adds, names and takes off the total, then saves them', async () => {
    await openEditor();
    expect(screen.getByText(fr.template.noLines)).toBeOnTheScreen();

    await press(fr.template.addLine);
    await fireEvent.changeText(field(1), 'Bonus ');
    await press(fr.template.addLine);
    await fireEvent.changeText(field(2), 'Malus');
    await userEvent.press(screen.getByRole('switch', { name: fr.template.lineSubtractedA11y('Malus') }));
    await press(fr.common.moveUp('Malus'));
    await save();

    expect(stored()).toMatchObject({
      allowNegative: true,
      sheetLines: [
        { id: 'custom-2', name: 'Malus', subtracts: true },
        { id: 'custom-1', name: 'Bonus' },
      ],
    });
  });

  it('refuses a line with no name and outlines it', async () => {
    await openEditor();
    const borderOf = (position: number) => StyleSheet.flatten(field(position).props.style).borderColor;
    await press(fr.template.addLine);
    await fireEvent.changeText(field(1), 'Bonus');
    await press(fr.template.addLine);
    const plain = borderOf(2);

    await press('OK');

    expect(await screen.findByText(fr.errors.sheetLineNameRequired)).toBeOnTheScreen();
    expect(borderOf(1)).toBe(plain);
    expect(borderOf(2)).not.toBe(plain);
    expect(router.back).not.toHaveBeenCalled();
  });

  it('shows the catalogue lines of a game saved before them, and keeps none once all are removed', async () => {
    await openEditor({ catalogId: 'everdell' });
    expect(field(1)).toHaveProp('value', fr.sheetLines.cards);

    for (const line of ['cards', 'pointTokens', 'prosperity', 'journey', 'events'] as const) await press(fr.template.removeLine(fr.sheetLines[line]));
    await save();

    expect(stored()).toMatchObject({ sheetLines: [] });
  });

  it('moves a line down, and counts one again that came off the total', async () => {
    await openEditor({
      sheetLines: [
        { id: 'custom-1', name: 'Malus', subtracts: true },
        { id: 'custom-2', name: 'Bonus' },
      ],
    });

    await press(fr.common.moveDown('Malus'));
    await userEvent.press(screen.getByRole('switch', { name: fr.template.lineSubtractedA11y('Malus') }));
    await save();

    expect(stored()).toMatchObject({
      sheetLines: [
        { id: 'custom-2', name: 'Bonus' },
        { id: 'custom-1', name: 'Malus' },
      ],
    });
    expect(stored()).not.toHaveProperty('sheetLines.1.subtracts');
  });

  it('is offered only to a game counted at the end', async () => {
    await openEditor({ finalScoring: false });
    expect(screen.queryByText(fr.template.sheetTitle)).toBeNull();

    await userEvent.press(screen.getByRole('switch', { name: fr.template.finalScoring }));

    expect(screen.getByText(fr.template.sheetTitle)).toBeOnTheScreen();
  });
});
