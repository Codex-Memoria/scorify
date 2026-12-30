import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { renderInTheme } from '@/test/renderInTheme';
import { classic } from '@/theme/themes';
import { TextLink } from '@/ui/buttons/TextLink';

describe('TextLink', () => {
  it('underlines an action on the page background, in the page’s text colour', async () => {
    await renderInTheme('classic', <TextLink label="Modifier" tone="page" onPress={() => {}} />);

    expect(screen.getByText('Modifier')).toHaveStyle({ color: classic.colors.onBg, textDecorationLine: 'underline' });
  });

  it('is named by its own text, or by the name it is given when the text leaves out what it is about', async () => {
    await renderInTheme(
      'classic',
      <>
        <TextLink label="Tout voir" onPress={() => {}} />
        <TextLink label="Modifier" accessibilityLabel="Modifier Ana" onPress={() => {}} />
      </>
    );

    expect(screen.getByRole('button', { name: 'Tout voir' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Modifier Ana' })).toBeOnTheScreen();
  });
});
