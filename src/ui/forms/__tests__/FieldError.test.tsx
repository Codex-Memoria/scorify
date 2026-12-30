import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { FieldError } from '@/ui/forms/FieldError';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('FieldError', () => {
  it('writes what is wrong in the danger colour, as an assertive live region', async () => {
    await renderApp(<FieldError message="Donne un nom au jeu." />);

    const error = screen.getByText('Donne un nom au jeu.');
    expect(error).toHaveStyle({ color: classic.colors.danger });
    expect(error).toHaveProp('accessibilityLiveRegion', 'assertive');
  });
});
