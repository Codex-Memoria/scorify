import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent, waitFor } from '@testing-library/react-native';
import TemplateEditor from '@/features/library/screens/TemplateEditorScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { toTemplateId } from '@/domain/game/ids';
import { pressOnFakeClock } from '@/test/pressClock';

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
  setParams({ id: 't1' });
});

describe('Baby-foot bar rules', () => {
  it('saves what a demi is worth, the repeated demi and the gamelle for the game', async () => {
    await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Baby-foot', calculator: 'babyfoot' });
    await renderApp(<TemplateEditor />);

    expect(screen.getByText(fr.barRules.variantsTitle)).toBeOnTheScreen();
    expect(screen.queryByRole('switch', { name: fr.barRules.repeatedDemi })).not.toBeOnTheScreen();
    await userEvent.press(screen.getByRole('radio', { name: fr.barRules.demiChoices.pending }));
    await userEvent.press(screen.getByRole('switch', { name: fr.barRules.repeatedDemi }));
    await userEvent.press(screen.getByRole('switch', { name: fr.barRules.gamelle }));
    await userEvent.press(screen.getByRole('button', { name: 'OK' }));

    await waitFor(() => expect(testApp().store.getState().templates[0]?.babyfoot).toEqual({ demi: 'pending', repeatedDemi: true, gamelle: true }));
  });
});
