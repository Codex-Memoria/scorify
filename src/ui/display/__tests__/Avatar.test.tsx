import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import type { HostElement } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { BOXED_TEXT_SCALE } from '@/theme/scale';
import { classic } from '@/theme/themes';
import { Avatar } from '@/ui/display/Avatar';

/** The initials and the badge they sit on; avatars are hidden from screen readers. */
function badgeOf(initials: string): { initials: HostElement; badge: HostElement | null } {
  const text = screen.getByText(initials, { includeHiddenElements: true });
  return { initials: text, badge: text.parent };
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Avatar', () => {
  it('hides itself from screen readers', async () => {
    await renderApp(<Avatar name="Ada Lovelace" color={2} />);

    expect(screen.queryByText('AL')).not.toBeOnTheScreen();
    expect(screen.getByText('AL', { includeHiddenElements: true })).toBeOnTheScreen();
  });

  it('sizes the initials from the badge and caps their growth with the phone’s text size', async () => {
    await renderApp(<Avatar name="Ada Lovelace" color={2} size={48} />);

    const { initials } = badgeOf('AL');
    expect(initials).toHaveStyle({ fontSize: 17 });
    expect(initials).toHaveProp('maxFontSizeMultiplier', BOXED_TEXT_SCALE);
  });

  it('fades a player who sits out', async () => {
    await renderApp(<Avatar name="Ada Lovelace" color={2} dim />);

    const { initials, badge } = badgeOf('AL');
    expect(badge).toHaveStyle({ backgroundColor: classic.colors.border });
    expect(initials).toHaveStyle({ color: classic.colors.textMuted });
  });
});
