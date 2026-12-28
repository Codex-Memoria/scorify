import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { Score } from '@/ui/typography/Score';

describe('Score', () => {
  it('writes a value with the language’s thousands separator, and children as they are given', async () => {
    await renderApp(
      <>
        <Score value={1000} />
        <Score>Quatre-vingt</Score>
      </>
    );

    expect(screen.getByText(fr.format.score(1000))).toBeOnTheScreen();
    expect(screen.getByText('Quatre-vingt')).toBeOnTheScreen();
  });

  it('sets its text in the mono face, bold ones in the heavier cut', async () => {
    await renderApp(
      <>
        <Score>Plain</Score>
        <Score bold>Bold</Score>
      </>
    );

    expect(screen.getByText('Plain')).toHaveStyle({ fontFamily: classic.fonts.mono });
    expect(screen.getByText('Bold')).toHaveStyle({ fontFamily: classic.fonts.monoBold });
  });
});
