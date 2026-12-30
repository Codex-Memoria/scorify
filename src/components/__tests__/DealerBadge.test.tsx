import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { DealerBadge } from '@/components/DealerBadge';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';

describe('DealerBadge', () => {
  it('lets the pill grow with the phone text, so the word is never cut at its foot', async () => {
    await renderApp(<DealerBadge />);

    const pill = screen.getByLabelText('Distribue ce tour');
    expect(pill).toHaveStyle({ minHeight: classic.size.iconMd });
    expect(pill).not.toHaveStyle({ height: classic.size.iconMd });
  });
});
