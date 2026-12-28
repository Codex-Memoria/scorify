import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import TemplateEditor from '@/features/library/screens/TemplateEditorScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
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

describe('Belote and Coinche variants', () => {
  it('saves where a failed taker’s announcements and belote go', async () => {
    await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Coinche', calculator: 'coinche' });
    await renderApp(<TemplateEditor />);

    await userEvent.press(screen.getByRole('radio', { name: 'Perdues' }));
    await userEvent.press(required(screen.getAllByRole('radio', { name: 'À la défense' })[1], 'a second « À la défense »'));
    await userEvent.press(screen.getByRole('button', { name: 'OK' }));

    await waitFor(() => expect(testApp().store.getState().templates[0]?.coinche).toEqual({ failedAnnouncements: 'lost', failedBelote: 'defense' }));
  });

  it('keeps both of two variants chosen before the first is drawn', async () => {
    await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Coinche', calculator: 'coinche' });
    await renderApp(<TemplateEditor />);
    const helpsBid = screen.getByRole('switch', { name: fr.coincheVariants.beloteHelpsBid });
    const roundToTen = screen.getByRole('switch', { name: fr.coincheVariants.roundToTen });

    await act(async () => {
      await fireEvent.press(helpsBid);
      await fireEvent.press(roundToTen);
    });
    await userEvent.press(screen.getByRole('button', { name: 'OK' }));

    await waitFor(() => expect(testApp().store.getState().templates[0]?.coinche).toEqual({ beloteHelpsBid: false, roundToTen: true }));
  });

  it('offers the same choices for a Belote game', async () => {
    await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Belote', calculator: 'belote' });
    await renderApp(<TemplateEditor />);

    expect(screen.getByText('Variantes de la Belote')).toBeOnTheScreen();
    await userEvent.press(required(screen.getAllByRole('radio', { name: 'Au preneur' })[0], '« Au preneur »'));
    await userEvent.press(screen.getByRole('button', { name: 'OK' }));

    await waitFor(() => expect(testApp().store.getState().templates[0]?.belote).toEqual({ failedAnnouncements: 'kept' }));
  });

  it('rounds Belote scores to the nearest ten when asked', async () => {
    await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Belote', calculator: 'belote' });
    await renderApp(<TemplateEditor />);

    await userEvent.press(screen.getByRole('switch', { name: 'Arrondir les scores à la dizaine' }));
    await userEvent.press(screen.getByRole('button', { name: 'OK' }));

    await waitFor(() => expect(testApp().store.getState().templates[0]?.belote).toEqual({ roundToTen: true }));
  });

  it('saves the Coinche variants that change what a made contract scores and what a failed one falls back to', async () => {
    await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Coinche', calculator: 'coinche' });
    await renderApp(<TemplateEditor />);

    await userEvent.press(screen.getByRole('radio', { name: fr.coincheVariants.bidOnly }));
    await userEvent.press(screen.getByRole('radio', { name: fr.coincheVariants.failedBase(162) }));
    await userEvent.press(screen.getByRole('radio', { name: fr.coincheVariants.multipliesBid }));
    await userEvent.press(screen.getByRole('switch', { name: fr.coincheVariants.beloteHelpsBid }));
    await userEvent.press(screen.getByRole('switch', { name: fr.coincheVariants.roundToTen }));
    await userEvent.press(screen.getByRole('button', { name: 'OK' }));

    await waitFor(() =>
      expect(testApp().store.getState().templates[0]?.coinche).toEqual({
        madeScore: 'bidOnly',
        failedBase: 162,
        multiplies: 'bid',
        beloteHelpsBid: false,
        roundToTen: true,
      })
    );
  });

  it('goes back to the first base of a failed Coinche contract', async () => {
    await testApp().services.templates.save({
      ...QUICK_RULES,
      id: toTemplateId('t1'),
      name: 'Coinche',
      calculator: 'coinche',
      coinche: { failedBase: 162 },
    });
    await renderApp(<TemplateEditor />);
    expect(screen.getByRole('radio', { name: fr.coincheVariants.failedBase(162) })).toBeChecked();

    await userEvent.press(screen.getByRole('radio', { name: fr.coincheVariants.failedBase(160) }));
    await userEvent.press(screen.getByRole('button', { name: 'OK' }));

    await waitFor(() => expect(testApp().store.getState().templates[0]?.coinche).toEqual({ failedBase: 160 }));
  });

  it('shows a made capot bid at 250 alone, and saves the choice to add the points made', async () => {
    await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Coinche', calculator: 'coinche' });
    await renderApp(<TemplateEditor />);

    expect(screen.getByRole('radio', { name: fr.coincheVariants.capotBidOnly })).toBeChecked();
    await userEvent.press(screen.getByRole('radio', { name: fr.coincheVariants.capotBidPlusPoints }));
    await userEvent.press(screen.getByRole('button', { name: 'OK' }));

    await waitFor(() => expect(testApp().store.getState().templates[0]?.coinche).toEqual({ capotScore: 'bidPlusPoints' }));
  });

  it('saves the Coinche variants that multiply announcements and keep the defence’s points', async () => {
    await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Coinche', calculator: 'coinche' });
    await renderApp(<TemplateEditor />);

    await userEvent.press(screen.getByRole('switch', { name: 'La coinche multiplie aussi les annonces et la belote' }));
    await userEvent.press(screen.getByRole('switch', { name: 'Coinché et réussi, la défense garde ses points' }));
    await userEvent.press(screen.getByRole('button', { name: 'OK' }));

    await waitFor(() =>
      expect(testApp().store.getState().templates[0]?.coinche).toEqual({ multipliesAnnouncements: true, defenseKeepsPoints: true })
    );
  });
});
