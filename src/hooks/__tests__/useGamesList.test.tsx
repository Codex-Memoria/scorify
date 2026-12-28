import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { toTemplateId } from '@/domain/game/ids';
import { useGamesList } from '@/hooks/useGamesList';
import fr from '@/i18n/fr';
import { TestProviders } from '@/test/render';
import { required } from '@/test/required';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
});

const sectionKeys = (result: { current: ReturnType<typeof useGamesList> }): string[] => result.current.sections.map((section) => section.key);

describe('useGamesList', () => {
  it('offers the catalogue alone while the user has no game of their own', async () => {
    const { result } = await renderHook(() => useGamesList(), { wrapper: TestProviders });

    expect(sectionKeys(result)).toEqual(['all']);
  });

  it('adds « Tes jeux » once a game is saved', async () => {
    const { result } = await renderHook(() => useGamesList(), { wrapper: TestProviders });

    await act(() => testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Skyjo', catalogId: 'skyjo' }));

    expect(sectionKeys(result)).toEqual(['mine', 'all']);
  });

  it('narrows the sections to the search, and widens them again once it is cleared', async () => {
    const { result } = await renderHook(() => useGamesList(), { wrapper: TestProviders });

    await act(() => result.current.setQuery('zzzz'));
    expect(result.current.sections).toEqual([]);

    await act(() => result.current.setQuery(''));
    expect(sectionKeys(result)).toEqual(['all']);
  });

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
