import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { SearchField } from '@/ui/forms/SearchField';

describe('SearchField', () => {
  it('reports what is typed, under the label a screen reader reads, with its hint as the placeholder', async () => {
    const onChangeText = jest.fn();
    await renderApp(<SearchField value="" onChangeText={onChangeText} placeholder="Chercher un jeu" label="Recherche" />);

    await fireEvent.changeText(screen.getByLabelText('Recherche'), 'Tarot');

    expect(onChangeText).toHaveBeenCalledWith('Tarot');
    expect(screen.getByPlaceholderText('Chercher un jeu')).toBe(screen.getByLabelText('Recherche'));
  });

  it('is at least the touch target tall', async () => {
    await renderApp(<SearchField value="" onChangeText={() => {}} placeholder="Chercher" label="Recherche" />);

    expect(screen.getByLabelText('Recherche').parent).toHaveStyle({ minHeight: classic.size.touch });
  });

  it('is outlined on the page background, where a filled box would not stand out', async () => {
    await renderApp(<SearchField value="" onChangeText={() => {}} placeholder="Chercher" label="Recherche" tone="page" />);

    expect(screen.getByLabelText('Recherche').parent).toHaveStyle({ borderWidth: 1, backgroundColor: classic.colors.surface });
  });
});
