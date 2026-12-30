import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { Score } from '@/ui/typography/Score';

describe('Score', () => {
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
