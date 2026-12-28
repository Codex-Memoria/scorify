import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import type { TabBarProps } from '@/components/TabBar';
import { TabBar } from '@/components/TabBar';
import { atLargestText } from '@/test/atLargestText';
import { styleOf } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { resetApp } from '@/test/testApp';
import { classic } from '@/theme/themes';

// The shared icon stand-in draws nothing; this one keeps the size each icon is given.
jest.mock('lucide-react-native', () => {
  const { Icon } = jest.requireActual<typeof import('@/test/lucide.mock')>('@/test/lucide.mock');
  return { __esModule: true, House: Icon, Users: Icon, Dices: Icon, History: Icon };
});

const ROUTES = ['index', 'players', 'games', 'history'].map((name) => ({ key: `${name}-key`, name }));

/** The navigator side of the bar, recording the tabs it opened; a test can make a tab press be taken over. */
function fakeTabs(prevented = false): Pick<TabBarProps, 'emitter' | 'navigateToTab'> & { readonly visited: string[] } {
  const visited: string[] = [];
  return { visited, emitter: { emit: () => ({ defaultPrevented: prevented }) }, navigateToTab: (key) => void visited.push(key) };
}

/** The drawn width of the first tab's icon. */
function iconWidth(): unknown {
  return styleOf(within(screen.getByRole('tab', { name: 'Accueil' })).getByTestId('tab-icon')).width;
}

beforeEach(() => {
  resetApp();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('tab bar', () => {
  it('shows the words under the icons and no indicator below the largest text tier', async () => {
    const tabs = fakeTabs();
    await renderApp(<TabBar state={{ index: 0, routes: ROUTES }} emitter={tabs.emitter} navigateToTab={tabs.navigateToTab} />);

    expect(['Accueil', 'Joueurs', 'Jeux', 'Historique'].map((label) => screen.queryByText(label) !== null)).toEqual([true, true, true, true]);
    expect(screen.queryByTestId('tab-indicator')).toBeNull();
  });

  it('keeps each word on one line in an equal share of the bar, shrunk only where it would not fit', async () => {
    const tabs = fakeTabs();
    await renderApp(<TabBar state={{ index: 0, routes: ROUTES }} emitter={tabs.emitter} navigateToTab={tabs.navigateToTab} />);

    for (const label of ['Accueil', 'Joueurs', 'Jeux', 'Historique']) {
      expect(styleOf(screen.getByRole('tab', { name: label })).flex).toBe(1);
      expect(screen.getByText(label).props).toMatchObject({ numberOfLines: 1, adjustsFontSizeToFit: true });
    }
  });

  it('keeps the name, the role and the 48 pt target of each tab with the icons alone at the largest text tier', async () => {
    atLargestText();
    const tabs = fakeTabs();
    await renderApp(<TabBar state={{ index: 0, routes: ROUTES }} emitter={tabs.emitter} navigateToTab={tabs.navigateToTab} />);

    for (const label of ['Accueil', 'Joueurs', 'Jeux', 'Historique']) {
      expect(screen.queryByText(label)).toBeNull();
      const tab = screen.getByRole('tab', { name: label });
      expect(styleOf(tab).minHeight).toBeGreaterThanOrEqual(classic.size.touch);
    }
  });

  it('draws bigger icons with the icons alone and the normal size otherwise', async () => {
    const tabs = fakeTabs();
    const { unmount } = await renderApp(<TabBar state={{ index: 0, routes: ROUTES }} emitter={tabs.emitter} navigateToTab={tabs.navigateToTab} />);
    const normal = iconWidth();
    await unmount();
    atLargestText();
    await renderApp(<TabBar state={{ index: 0, routes: ROUTES }} emitter={tabs.emitter} navigateToTab={tabs.navigateToTab} />);
    const alone = iconWidth();

    expect([normal, alone]).toEqual([classic.size.iconLg, classic.size.iconXl]);
  });

  it('marks the open tab with a bar of its own at the largest text tier, and opens another one when pressed', async () => {
    atLargestText();
    const tabs = fakeTabs();
    await renderApp(<TabBar state={{ index: 1, routes: ROUTES }} emitter={tabs.emitter} navigateToTab={tabs.navigateToTab} />);

    const indicator = screen.getByTestId('tab-indicator');
    expect(screen.getAllByTestId('tab-indicator')).toHaveLength(1);
    expect(screen.getByRole('tab', { name: 'Joueurs', selected: true })).toContainElement(indicator);
    await userEvent.press(screen.getByRole('tab', { name: 'Jeux' }));

    expect(tabs.visited).toEqual(['games-key']);
  });

  it('marks the open tab and opens another one when pressed', async () => {
    const tabs = fakeTabs();
    await renderApp(<TabBar state={{ index: 0, routes: ROUTES }} emitter={tabs.emitter} navigateToTab={tabs.navigateToTab} />);

    expect(screen.getByRole('tab', { name: 'Accueil', selected: true })).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('tab', { name: 'Joueurs' }));
    await userEvent.press(screen.getByRole('tab', { name: 'Accueil' }));

    expect(tabs.visited).toEqual(['players-key']);
  });

  it('draws no tab for a route it has no icon for', async () => {
    const tabs = fakeTabs();
    const routes = [...ROUTES, { key: 'settings-key', name: 'settings' }];
    await renderApp(<TabBar state={{ index: 0, routes }} emitter={tabs.emitter} navigateToTab={tabs.navigateToTab} />);

    expect(screen.getAllByRole('tab')).toHaveLength(ROUTES.length);
  });

  it('leaves a press taken over by the screen to it', async () => {
    const tabs = fakeTabs(true);
    await renderApp(<TabBar state={{ index: 0, routes: ROUTES }} emitter={tabs.emitter} navigateToTab={tabs.navigateToTab} />);

    await userEvent.press(screen.getByRole('tab', { name: 'Joueurs' }));

    expect(tabs.visited).toEqual([]);
  });
});
