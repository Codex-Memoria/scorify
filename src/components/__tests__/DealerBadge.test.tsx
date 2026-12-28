import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { DealerBadge } from '@/components/DealerBadge';
import { renderApp } from '@/test/render';
import { BOXED_TEXT_SCALE } from '@/theme/scale';
import { classic } from '@/theme/themes';

describe('DealerBadge', () => {
  it('writes the word in a pill by default', async () => {
    await renderApp(<DealerBadge />);

    expect(screen.getByLabelText('Distribue ce tour')).toBeOnTheScreen();
    expect(screen.getByText('DONNE')).toBeOnTheScreen();
  });

  it('shrinks to a lettered dot for tight tables, with the same label', async () => {
    await renderApp(<DealerBadge compact />);

    expect(screen.getByLabelText('Distribue ce tour')).toBeOnTheScreen();
    expect(screen.getByText('D')).toBeOnTheScreen();
    expect(screen.queryByText('DONNE')).not.toBeOnTheScreen();
  });

  it('lets the pill grow with the phone text, so the word is never cut at its foot', async () => {
    await renderApp(<DealerBadge />);

    const pill = screen.getByLabelText('Distribue ce tour');
    expect(pill).toHaveStyle({ minHeight: classic.size.iconMd });
    expect(pill).not.toHaveStyle({ height: classic.size.iconMd });
  });

  it('keeps the dot letter inside its fixed circle', async () => {
    await renderApp(<DealerBadge compact />);

    expect(screen.getByText('D').props.maxFontSizeMultiplier).toBe(BOXED_TEXT_SCALE);
  });
});
