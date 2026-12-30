import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { SearchField } from '@/ui/forms/SearchField';

describe('SearchField', () => {
  it('is outlined on the page background, where a filled box would not stand out', async () => {
    await renderApp(<SearchField value="" onChangeText={() => {}} placeholder="Chercher" label="Recherche" tone="page" />);

    expect(screen.getByLabelText('Recherche').parent).toHaveStyle({ borderWidth: 1, backgroundColor: classic.colors.surface });
  });
});
