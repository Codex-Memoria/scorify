import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { Platform, StyleSheet } from 'react-native';
import { heardAnnouncements, isGroupedByAncestor } from '@/test/a11y';
import { atLargestText } from '@/test/atLargestText';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { Banner } from '@/ui/feedback/Banner';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Banner', () => {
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
});
