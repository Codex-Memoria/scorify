import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { InlineScore } from '@/ui/typography/InlineScore';

describe('InlineScore', () => {
  it('writes the number in the bold score face, with a true minus sign', async () => {
    await renderApp(<InlineScore value={-12} color={classic.colors.danger} />);

    expect(screen.getByText('−12')).toHaveStyle({ fontFamily: classic.fonts.monoBold, color: classic.colors.danger });
  });
});
