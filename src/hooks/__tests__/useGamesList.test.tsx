import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { useGamesList } from '@/hooks/useGamesList';
import fr from '@/i18n/fr';
import { TestProviders } from '@/test/render';
import { required } from '@/test/required';
import { resetApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
});

describe('useGamesList', () => {
  it('keeps the filter a choice makes, and lifts every filter at once, the search staying', async () => {
    const { result } = await renderHook(() => useGamesList(), { wrapper: TestProviders });
    await act(() => result.current.setQuery('s'));
    const all = required(result.current.sections[0], 'the catalogue').data.length;

    await act(() => result.current.filters.choose('category', 'dice'));
    const dice = required(result.current.sections[0], 'the dice games').data.length;
    expect(result.current.filters.groups.find((group) => group.key === 'category')?.selected?.label).toBe(fr.catalog.categories.dice);
    expect(dice).toBeLessThan(all);

    await act(() => result.current.clearFilters());
    expect(result.current.query).toBe('s');
    expect(required(result.current.sections[0], 'the catalogue').data).toHaveLength(all);
  });
});
