import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { Body } from '@/ui/typography/Body';

describe('Body', () => {
  it('writes on the page background in the page colours', async () => {
    await renderApp(
      <>
        <Body tone="page">Plain</Body>
        <Body tone="page" muted>
          Quiet
        </Body>
      </>
    );

    expect(screen.getByText('Plain')).toHaveStyle({ color: classic.colors.onBg });
    expect(screen.getByText('Quiet')).toHaveStyle({ color: classic.colors.onBgMuted });
  });
});
