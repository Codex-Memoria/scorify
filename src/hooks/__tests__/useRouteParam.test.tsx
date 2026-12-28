import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { useRouteId, useRouteParam } from '@/hooks/useRouteParam';
import { resetRouter, setParams } from '@/test/router';

afterEach(() => {
  resetRouter();
});

describe('route parameters', () => {
  it('give one value, the first of a repeated parameter', async () => {
    setParams({ id: ['g1', 'g2'], from: 'home' });
    const { result } = await renderHook(() => [useRouteParam('id'), useRouteParam('from'), useRouteParam('edit')]);
    expect(result.current).toEqual(['g1', 'home', undefined]);
  });

  it('give the [id] segment of a route under one', async () => {
    setParams({ id: 'g1' });

    const { result } = await renderHook(() => useRouteId());

    expect(result.current).toBe('g1');
  });

  it('refuse a route under [id] without one', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    await expect(renderHook(() => useRouteId())).rejects.toThrow('Route without an id');
  });
});
