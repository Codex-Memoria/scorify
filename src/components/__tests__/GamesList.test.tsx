import React from 'react';
import { Text } from 'react-native';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, screen, userEvent } from '@testing-library/react-native';
import type { GamesListProps } from '@/components/GamesList';
import { GamesList } from '@/components/GamesList';
import { toTemplateId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import { useGamesList } from '@/hooks/useGamesList';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import type { GameEntry } from '@/utils/gameSections';

interface HarnessProps {
  readonly onOpen: (entry: GameEntry) => void;
  readonly tone?: GamesListProps['tone'];
  readonly footer?: React.ReactElement;
}

/** The list as a screen builds it: from the games hook. */
function Harness({ onOpen, tone = 'page', footer }: Readonly<HarnessProps>): React.JSX.Element {
  const list = useGamesList();
  return <GamesList list={list} onOpen={onOpen} tone={tone} {...(footer ? { footer } : {})} />;
}

const search = (query: string): Promise<void> => fireEvent.changeText(screen.getByLabelText(fr.catalog.search), query);

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('GamesList', () => {
  it('shows the catalogue under « Tous les jeux », then the footer it is given', async () => {
    await renderApp(<Harness onOpen={() => {}} footer={<Text>Créer un jeu</Text>} />);

    expect(screen.getByRole('header', { name: fr.games.all })).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: fr.games.mine })).not.toBeOnTheScreen();
    expect(screen.getByText('Créer un jeu')).toBeOnTheScreen();
  });

  it('puts « Tes jeux » before « Tous les jeux » once a game is saved', async () => {
    await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Skyjo', catalogId: 'skyjo' });
    await renderApp(<Harness onOpen={() => {}} />);

    const titles = screen.getAllByRole('header').map((header) => header.props.children);

    expect(titles).toEqual([fr.games.mine, fr.games.all]);
  });

  it('says no game matches when the search leaves none, the search field staying', async () => {
    await renderApp(<Harness onOpen={() => {}} />);

    await search('zzzz');

    expect(screen.getByText(fr.catalog.none)).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: fr.games.all })).not.toBeOnTheScreen();
    expect(screen.getByLabelText(fr.catalog.search)).toBeOnTheScreen();
  });

  it('offers to ask the team for the game searched, named as it was typed', async () => {
    testApp().telemetrySetup.url = 'https://telemetry.test';
    await renderApp(<Harness onOpen={() => {}} />);
    await search(' Quilles finlandaises ');

    await userEvent.press(screen.getByRole('button', { name: fr.message.propose('Quilles finlandaises') }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/message', params: { kind: 'missingGame', text: 'Quilles finlandaises' } });
  });

  it('offers nothing to ask for while there is no server to take it', async () => {
    await renderApp(<Harness onOpen={() => {}} />);

    await search('zzzz');

    expect(screen.queryByRole('button', { name: fr.message.propose('zzzz') })).not.toBeOnTheScreen();
  });

  it('hands the game pressed to its caller', async () => {
    const opened: GameEntry[] = [];
    await renderApp(<Harness onOpen={(entry) => opened.push(entry)} />);
    await search('Skyjo');

    await userEvent.press(screen.getByRole('button', { name: 'Skyjo' }));

    expect(opened).toEqual([expect.objectContaining({ kind: 'catalogue' })]);
  });
});
