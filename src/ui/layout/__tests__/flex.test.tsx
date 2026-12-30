import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { Row } from '@/ui/layout/Row';

describe('Row', () => {
  it('wraps its children onto further lines when asked', async () => {
    await renderApp(<Row accessibilityLabel="Règles" wrap gap="xs" />);

    expect(screen.getByLabelText('Règles')).toHaveStyle({ flexWrap: 'wrap', gap: 4 });
  });
});
