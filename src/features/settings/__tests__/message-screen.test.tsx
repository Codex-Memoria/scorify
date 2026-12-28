import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import MessageScreen from '@/features/settings/screens/MessageScreen';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

const SERVER = 'https://telemetry.test';

/** What the messages sent say. */
const sent = (): readonly unknown[] =>
  testApp()
    .transport.posts.filter(({ url }) => url === `${SERVER}/messages`)
    .map(({ body }) => JSON.parse(String(body.properties)) as unknown);

const write = (label: string, text: string): Promise<void> => fireEvent.changeText(screen.getByLabelText(label), text);
const pressSend = (): Promise<void> => userEvent.press(screen.getByRole('button', { name: fr.message.send }));

beforeEach(() => {
  resetApp();
  resetRouter();
  testApp().telemetrySetup.url = SERVER;
  testApp().feedbackSetup.supportEmail = 'team@scorify.test';
});

describe('the message page', () => {
  it('sends an idea without any consent to the usage, then says it arrived and empties the field', async () => {
    setParams({ kind: 'idea' });
    await renderApp(<MessageScreen />);
    await write(fr.message.prompts.idea, 'Un mode nuit');

    await pressSend();

    expect(await screen.findByLabelText(`${fr.message.sentTitle}. ${fr.message.sent}`)).toBeOnTheScreen();
    expect(sent()).toEqual([{ kind: 'idea', message: 'Un mode nuit' }]);
    expect(screen.getByLabelText(fr.message.prompts.idea)).toHaveDisplayValue('');
  });

  it('keeps the text when the server did not take it, and says so', async () => {
    testApp().transport.state.takes = false;
    setParams({ kind: 'idea' });
    await renderApp(<MessageScreen />);
    await write(fr.message.prompts.idea, 'Un mode nuit');

    await pressSend();

    expect(await screen.findByText(fr.message.notSent)).toBeOnTheScreen();
    expect(screen.getByLabelText(fr.message.prompts.idea)).toHaveDisplayValue('Un mode nuit');
  });

  it('has nothing to send while the text is blank', async () => {
    setParams({ kind: 'idea' });
    await renderApp(<MessageScreen />);
    await write(fr.message.prompts.idea, '  \n');

    await pressSend();

    expect(sent()).toEqual([]);
  });

  it('is about the game its guide opened it for, and says what goes with the message', async () => {
    setParams({ kind: 'game', game: 'cascadia' });
    await renderApp(<MessageScreen />);

    expect(screen.getByRole('header', { name: 'Cascadia' })).toBeOnTheScreen();
    expect(screen.getByText(`${fr.message.privacy} ${fr.message.withBuild}`)).toBeOnTheScreen();
    await write(fr.message.prompts.game, 'Il manque les ours');
    await pressSend();

    await waitFor(() => expect(sent()).toEqual([expect.objectContaining({ kind: 'game', game: 'cascadia', version: '1.0.0-test' })]));
  });

  it('opens on the game that was searched for', async () => {
    setParams({ kind: 'missingGame', text: 'Quilles finlandaises' });
    await renderApp(<MessageScreen />);

    expect(screen.getByLabelText(fr.message.prompts.missingGame)).toHaveDisplayValue('Quilles finlandaises');
  });

  it('is an idea when the route names no message the app knows', async () => {
    setParams({ kind: 'game', game: 'gone' });
    await renderApp(<MessageScreen />);

    expect(screen.getByRole('header', { name: fr.message.titles.idea })).toBeOnTheScreen();
  });

  it('hands the text to the mail app for whoever wants an answer', async () => {
    setParams({ kind: 'idea' });
    await renderApp(<MessageScreen />);
    await write(fr.message.prompts.idea, 'Un mode nuit');

    await userEvent.press(screen.getByRole('button', { name: fr.message.mail }));

    await waitFor(() => expect(testApp().feedback.mails).toEqual([expect.stringContaining(`subject=${fr.feedback.ideaSubject}&body=Un mode nuit`)]));
    expect(sent()).toEqual([]);
  });

  it('gives the address when no mail app can take the text', async () => {
    testApp().feedback.openMail = async () => 'noMailApp';
    setParams({ kind: 'bug' });
    await renderApp(<MessageScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.message.mail }));

    expect(await screen.findByLabelText(`${fr.feedback.noMailTitle}. ${fr.feedback.noMailBody('team@scorify.test')}`)).toBeOnTheScreen();
  });
});
