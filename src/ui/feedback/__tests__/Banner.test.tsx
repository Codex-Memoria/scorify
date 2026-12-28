import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { Platform, StyleSheet, Text } from 'react-native';
import { heardAnnouncements, isGroupedByAncestor } from '@/test/a11y';
import { atLargestText } from '@/test/atLargestText';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { Banner } from '@/ui/feedback/Banner';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Banner', () => {
  it('is said by screen readers as it appears, as one alert in plain words', async () => {
    const said = heardAnnouncements();
    await renderApp(
      <Banner icon={null} label="Ana est à 12 pts de l’objectif.">
        Ana est à <Text>12</Text> pts de l’objectif.
      </Banner>
    );

    expect(said).toEqual(['Ana est à 12 pts de l’objectif.']);
    expect(screen.getByRole('alert', { name: 'Ana est à 12 pts de l’objectif.' })).toHaveProp('accessibilityLiveRegion', 'polite');
  });

  it('leaves the saying to the live region on Android, which would otherwise say it twice', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    const said = heardAnnouncements();

    await renderApp(
      <Banner icon={null} label="Ana est à 12 pts de l’objectif.">
        Ana est à 12 pts de l’objectif.
      </Banner>
    );

    expect(said).toEqual([]);
    expect(screen.getByRole('alert', { name: 'Ana est à 12 pts de l’objectif.' })).toHaveProp('accessibilityLiveRegion', 'polite');
  });

  describe('with an action', () => {
    it('offers it as a button of its own, outside the text a screen reader reads as one', async () => {
      const pressed: string[] = [];
      await renderApp(
        <Banner icon={null} role="text" label="Tour supprimé" action={{ label: 'Annuler', onPress: () => pressed.push('undo') }}>
          Tour supprimé
        </Banner>
      );

      const action = screen.getByRole('button', { name: 'Annuler' });
      await userEvent.press(action);

      expect(pressed).toEqual(['undo']);
      expect(isGroupedByAncestor(action)).toBe(false);
      expect(screen.getByLabelText('Tour supprimé')).toHaveProp('accessibilityRole', 'text');
    });

    it.each([
      ['beside the message at the regular text size', false, 'row'],
      ['under the message at the largest text size, where beside it the message would break letter by letter', true, 'column'],
    ])('sets the action %s', async (_, largest, direction) => {
      if (largest) atLargestText();
      await renderApp(
        <Banner icon={null} role="text" label="Ronde 2 verwijderd" action={{ label: 'Ongedaan maken', onPress: () => {} }}>
          Ronde 2 verwijderd
        </Banner>
      );

      const banner = required(screen.getByLabelText('Ronde 2 verwijderd').parent, 'the banner box');
      expect(StyleSheet.flatten(banner.props.style).flexDirection).toBe(direction);
      expect(isGroupedByAncestor(screen.getByRole('button', { name: 'Ongedaan maken' }))).toBe(false);
    });
  });

  describe('with an announcement', () => {
    const banner = (label: string) => (
      <Banner icon={null} role="text" label={label} announcement="Ana franchit 100 : la partie se termine.">
        {label}
      </Banner>
    );

    it('says the announcement once, not the label that changes as the player types, and leaves no live region', async () => {
      const said = heardAnnouncements();
      const { rerender } = await renderApp(banner('Ana franchit 100 : Ana gagne avec 120.'));
      await rerender(banner('Ana franchit 100 : Ana gagne avec 1 200.'));

      expect(said).toEqual(['Ana franchit 100 : la partie se termine.']);
      expect(screen.getByLabelText('Ana franchit 100 : Ana gagne avec 1 200.')).toHaveProp('accessibilityLiveRegion', 'none');
      expect(screen.getByLabelText('Ana franchit 100 : Ana gagne avec 1 200.')).toHaveProp('accessibilityRole', 'text');
    });

    it('says it on Android too, where no live region carries it', async () => {
      jest.replaceProperty(Platform, 'OS', 'android');
      const said = heardAnnouncements();

      await renderApp(banner('Ana franchit 100 : Ana gagne avec 120.'));

      expect(said).toEqual(['Ana franchit 100 : la partie se termine.']);
    });
  });
});
