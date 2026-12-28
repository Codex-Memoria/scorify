import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { atLargestText } from '@/test/atLargestText';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { Title } from '@/ui/typography/Title';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Title', () => {
  it('sets titles in the display face, and bold ones in its heavier cut', async () => {
    await renderApp(
      <>
        <Title>Parties</Title>
        <Title bold>Tarot</Title>
      </>
    );

    expect(screen.getByText('Parties')).toHaveStyle({ fontFamily: classic.fonts.display });
    expect(screen.getByText('Tarot')).toHaveStyle({ fontFamily: classic.fonts.displayBold });
  });

  it('stops growing before its longest word breaks in two, and otherwise grows with the phone’s text', async () => {
    atLargestText();
    await renderApp(
      <>
        <Title>Fléchettes</Title>
        <Title>Tarot</Title>
      </>
    );

    expect(screen.getByText('Fléchettes').props.maxFontSizeMultiplier).toBeLessThan(2);
    expect(screen.getByText('Tarot')).not.toHaveProp('maxFontSizeMultiplier');
  });
});
