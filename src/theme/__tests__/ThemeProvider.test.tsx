import { describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { useTheme } from '@/theme/ThemeProvider';

describe('useTheme', () => {
  it('says what is missing when a view reads the theme without its provider', async () => {
    await expect(renderHook(() => useTheme())).rejects.toThrow('useTheme needs a ThemeProvider above it');
  });
});
