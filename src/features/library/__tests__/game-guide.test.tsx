import React from 'react';
import { StyleSheet } from 'react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, waitFor } from '@testing-library/react-native';
import { getCatalogGame } from '@/catalog/entries';
import { toTemplateId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import GameGuideSheet from '@/features/library/screens/GameGuideScreen';
import fr from '@/i18n/fr';
import { heardAnnouncements } from '@/test/a11y';
import { atLargestText } from '@/test/atLargestText';
import { layOutAround, measurePageAt, stopMeasuringPage } from '@/test/measuredScroller';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  stopMeasuringPage();
  jest.restoreAllMocks();
});

describe('game guide', () => {
  it('shows the summary, the scoring help and the variants of a catalogue game', async () => {
    setParams({ catalogId: 'belote' });
    await renderApp(<GameGuideSheet />);
    expect(screen.getByRole('header', { name: 'Belote' })).toBeOnTheScreen();
    expect(screen.getByText('Réglages par défaut')).toBeOnTheScreen();
    expect(screen.getByText('Compter les points')).toBeOnTheScreen();
    expect(screen.getByText(/162 points/)).toBeOnTheScreen();
    expect(screen.getByText(/501 points/)).toBeOnTheScreen();
  });

  it('says who made the game, and its players, playing time and age', async () => {
    setParams({ catalogId: 'skyjo' });
    await renderApp(<GameGuideSheet />);

    expect(screen.getByText('Magilano · Alexander Bernhardt · 2015')).toBeOnTheScreen();
    expect(screen.getByLabelText(fr.common.labelled(fr.guide.duration, '30 min'))).toBeOnTheScreen();
    expect(screen.getByLabelText(fr.common.labelled(fr.guide.age, '8+'))).toBeOnTheScreen();
  });

  it('gives each fact a line of its own at the largest text size, where a third of the row breaks its label', async () => {
    atLargestText();
    setParams({ catalogId: 'skyjo' });
    await renderApp(<GameGuideSheet />);

    const fact = screen.getByLabelText(fr.common.labelled(fr.guide.duration, '30 min'));
    expect(fact).toHaveStyle({ flexDirection: 'row' });
    expect(fact.parent).not.toHaveStyle({ flexDirection: 'row' });
  });

  it('says a game not confirmed at a table is new, and mails the team about it with the diagnostics', async () => {
    setParams({ catalogId: 'cascadia' });
    testApp().feedbackSetup.supportEmail = 'team@scorify.test';
    await renderApp(<GameGuideSheet />);

    expect(screen.getByText(fr.guide.unconfirmedNote)).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('link', { name: fr.guide.sendFeedback }));

    await waitFor(() => expect(testApp().feedback.mails).toHaveLength(1));
    const [mail] = testApp().feedback.mails;
    expect(mail).toContain(`subject=${fr.guide.feedbackSubject('Cascadia')}`);
    expect(mail).toContain(fr.guide.feedbackBody);
    expect(mail).toContain('Scorify 1.0.0\nandroid 34\n');
    expect(mail).toContain('Game: cascadia');
  });

  it('opens the page of the app on the game once there is a server to take the message', async () => {
    setParams({ catalogId: 'cascadia' });
    testApp().feedbackSetup.supportEmail = 'team@scorify.test';
    testApp().telemetrySetup.url = 'https://telemetry.test';
    await renderApp(<GameGuideSheet />);

    await userEvent.press(screen.getByRole('link', { name: fr.guide.sendFeedback }));

    await waitFor(() => expect(router.push).toHaveBeenCalledWith({ pathname: '/message', params: { kind: 'game', game: 'cascadia' } }));
  });

  it('gives the team’s address in the page when no mail app can take the message about a game, said as it appears', async () => {
    const said = heardAnnouncements();
    setParams({ catalogId: 'cascadia' });
    testApp().feedbackSetup.supportEmail = 'team@scorify.test';
    testApp().feedback.openMail = async () => 'noMailApp';
    await renderApp(<GameGuideSheet />);

    await userEvent.press(screen.getByRole('link', { name: fr.guide.sendFeedback }));

    const label = `${fr.feedback.noMailTitle}. ${fr.feedback.noMailBody('team@scorify.test')}`;
    expect(await screen.findByLabelText(label)).toBeOnTheScreen();
    expect(said).toContain(label);
    expect(screen.queryByRole('button', { name: fr.common.ok })).toBeNull();
  });

  it('brings the team’s address into sight when it lands under the footer', async () => {
    const scrollTo = measurePageAt({ viewport: [0, 100, 360, 400], block: [0, 440, 360, 80] });
    setParams({ catalogId: 'cascadia' });
    testApp().feedbackSetup.supportEmail = 'team@scorify.test';
    testApp().feedback.openMail = async () => 'noMailApp';
    await renderApp(<GameGuideSheet />);
    await userEvent.press(screen.getByRole('link', { name: fr.guide.sendFeedback }));

    await layOutAround(await screen.findByLabelText(new RegExp(`^${fr.feedback.noMailTitle}`)));

    await waitFor(() => expect(scrollTo).toHaveBeenCalledWith({ y: 80, animated: false }));
  });

  it('says nothing of the kind for a game already played at a table', async () => {
    setParams({ catalogId: 'skyjo' });
    await renderApp(<GameGuideSheet />);

    expect(screen.queryByText(fr.guide.unconfirmedNote)).not.toBeOnTheScreen();
    expect(screen.queryByRole('link', { name: fr.guide.sendFeedback })).not.toBeOnTheScreen();
  });

  it('offers to play the game, which is not the user’s own until that game starts', async () => {
    setParams({ catalogId: 'skyjo' });
    await renderApp(<GameGuideSheet />);

    await userEvent.press(screen.getByRole('button', { name: fr.guide.play }));

    expect(router.replace).toHaveBeenCalledWith({ pathname: '/game/new', params: { catalogId: 'skyjo' } });
    expect(testApp().store.getState().templates).toEqual([]);
  });

  it('offers to change the rules, opening the editor on the default rules while the game has no template', async () => {
    setParams({ catalogId: 'skyjo' });
    await renderApp(<GameGuideSheet />);

    await userEvent.press(screen.getByRole('button', { name: fr.guide.editRules }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/games/[id]', params: { id: 'new', catalogId: 'skyjo' } });
    expect(testApp().store.getState().templates).toEqual([]);
  });

  it('opens the editor on the template of a game the user already has', async () => {
    const template = await testApp().services.templates.ensureCatalogGame(required(getCatalogGame('skyjo'), 'Skyjo'), 'fr');
    setParams({ catalogId: 'skyjo' });
    await renderApp(<GameGuideSheet />);

    await userEvent.press(screen.getByRole('button', { name: fr.guide.editRules }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/games/[id]', params: { id: template.id } });
  });

  it('only shows the rules when opened from a running game, with no way to play or to change them', async () => {
    setParams({ catalogId: 'skyjo', rulesOnly: '1' });
    await renderApp(<GameGuideSheet />);

    expect(screen.getByText(fr.guide.defaults)).toBeOnTheScreen();
    expect(screen.queryByText(fr.guide.defaultsNote)).not.toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.guide.play })).not.toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.guide.editRules })).not.toBeOnTheScreen();
  });

  it.each([
    ['side by side', false, 'row'],
    ['one under the other at the largest text size', true, 'column'],
  ] as const)('puts the two buttons %s', async (_layout, largest, direction) => {
    if (largest) atLargestText();
    setParams({ catalogId: 'skyjo' });
    await renderApp(<GameGuideSheet />);

    const bar = screen.getByRole('button', { name: fr.guide.play }).parent;

    expect(StyleSheet.flatten(bar?.props.style).flexDirection).toBe(direction);
    expect(screen.getByRole('button', { name: fr.guide.editRules }).parent).toBe(bar);
  });

  it('closes when its close button is pressed', async () => {
    setParams({ catalogId: 'skyjo' });
    await renderApp(<GameGuideSheet />);

    await userEvent.press(screen.getByRole('button', { name: fr.common.close }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it('opens the official rules in the browser', async () => {
    setParams({ catalogId: 'molkky' });
    await renderApp(<GameGuideSheet />);
    await userEvent.press(screen.getByRole('link', { name: 'Règles officielles' }));
    expect(testApp().links.opened).toEqual(['https://ff-molkky.fr/regles/']);
  });

  it('tells the user when the official rules cannot be opened', async () => {
    testApp().links.state.refuses = true;
    setParams({ catalogId: 'molkky' });
    await renderApp(<GameGuideSheet />);
    await userEvent.press(screen.getByRole('link', { name: 'Règles officielles' }));
    expect(await screen.findByText('Ça n’a pas marché. Réessaie.')).toBeOnTheScreen();
  });

  describe('on a game made by hand', () => {
    beforeEach(async () => {
      await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Mon jeu', targetScore: 300 });
      setParams({ templateId: 't1' });
    });

    it('shows its name and its rules, with nothing the catalogue writes', async () => {
      await renderApp(<GameGuideSheet />);

      expect(screen.getByRole('header', { name: 'Mon jeu' })).toBeOnTheScreen();
      expect(screen.getByText(fr.guide.defaults)).toBeOnTheScreen();
      expect(screen.getByText('300')).toBeOnTheScreen();
      expect(screen.queryByText(fr.guide.summary)).not.toBeOnTheScreen();
      expect(screen.queryByText(fr.guide.scoring)).not.toBeOnTheScreen();
      expect(screen.queryByText(fr.guide.disclaimer)).not.toBeOnTheScreen();
    });

    it('offers to play it', async () => {
      await renderApp(<GameGuideSheet />);

      await userEvent.press(screen.getByRole('button', { name: fr.guide.play }));

      expect(router.replace).toHaveBeenCalledWith({ pathname: '/game/new', params: { templateId: 't1' } });
    });

    it('offers to change its rules in its editor', async () => {
      await renderApp(<GameGuideSheet />);

      await userEvent.press(screen.getByRole('button', { name: fr.guide.editRules }));

      expect(router.push).toHaveBeenCalledWith({ pathname: '/games/[id]', params: { id: 't1' } });
    });
  });

  it('says so when the game is not in the catalogue', async () => {
    setParams({ catalogId: 'nope' });
    await renderApp(<GameGuideSheet />);
    expect(screen.getByText('Cette fiche n’existe plus.')).toBeOnTheScreen();
  });
});
