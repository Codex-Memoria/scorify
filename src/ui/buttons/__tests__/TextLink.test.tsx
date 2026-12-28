import { describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { renderInTheme } from '@/test/renderInTheme';
import { classic } from '@/theme/themes';
import { TextLink } from '@/ui/buttons/TextLink';

describe('TextLink', () => {
  it('is a button that runs its action', async () => {
    const pressed: string[] = [];
    await renderInTheme('classic', <TextLink label="Tout voir" onPress={() => pressed.push('all')} />);

    await userEvent.press(screen.getByRole('button', { name: 'Tout voir' }));

    expect(pressed).toEqual(['all']);
  });

  it.each(['footnote', 'small', 'callout'] as const)('reaches the touch size around %s text', async (size) => {
    await renderInTheme('classic', <TextLink label="Tout voir" size={size} onPress={() => {}} />);

    // A target's size is not measured off-device: the text's least height plus the slop is.
    const { hitSlop } = screen.getByRole('button').props;
    expect(classic.type[size] + hitSlop.top + hitSlop.bottom).toBeGreaterThanOrEqual(classic.size.touch);
  });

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
