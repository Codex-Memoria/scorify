import { describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { useT } from '..';

describe('useT', () => {
  it('says what is missing when a view reads the dictionary without its provider', async () => {
    await expect(renderHook(() => useT())).rejects.toThrow('useT needs an I18nProvider above it');
  });
});
