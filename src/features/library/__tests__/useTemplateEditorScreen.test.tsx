import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { DEFAULT_RULES, QUICK_RULES } from '@/domain/game/scoring';
import { useTemplateEditorScreen } from '@/features/library/hooks/useTemplateEditorScreen';
import fr from '@/i18n/fr';
import { heardAnnouncements } from '@/test/a11y';
import { TestProviders } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { toTemplateId } from '@/domain/game/ids';

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

async function editTemplate(fields: Partial<typeof QUICK_RULES> = {}) {
  await testApp().services.templates.save({ ...QUICK_RULES, ...fields, id: toTemplateId('t1'), name: 'Skyjo' });
  setParams({ id: 't1' });
  const { result } = await renderHook(() => useTemplateEditorScreen(), { wrapper: TestProviders });
  return result;
}

describe('template editor draft', () => {
  it('says the score step and the player bounds each stepper sets', async () => {
    const result = await editTemplate({ scoreStep: 10, minPlayers: 2, maxPlayers: 4 });
    const said = heardAnnouncements();

    await act(() => result.current.scoreStep.raise());
    await act(() => result.current.maxPlayers.raise());

    expect(said).toEqual([
      fr.common.labelled(fr.template.step, fr.format.score(25)),
      `${fr.common.labelled(fr.template.min, '2')}, ${fr.common.labelled(fr.template.max, '5')}`,
    ]);
  });

  it.each([
    ['raises', 'raise', 10, 25],
    ['lowers', 'lower', 100, 50],
  ] as const)('%s the score step by one step offered', async (_verb, move, from, to) => {
    const result = await editTemplate({ scoreStep: from });

    await act(() => result.current.scoreStep[move]());

    expect(result.current.draft.scoreStep).toBe(to);
  });

  it('counts two presses made before the first one is drawn as two steps', async () => {
    const result = await editTemplate({ scoreStep: 10, minPlayers: 2, maxPlayers: 4 });
    const drawn = result.current;

    await act(() => {
      drawn.scoreStep.raise();
      drawn.scoreStep.raise();
      drawn.maxPlayers.raise();
      drawn.maxPlayers.raise();
    });

    expect(result.current.draft).toMatchObject({ scoreStep: 50, minPlayers: 2, maxPlayers: 6 });
  });

  it('counts two quick presses on the target of a point race as two steps', async () => {
    const result = await editTemplate();
    await act(() => result.current.setCounting('perPoint'));
    await act(() => result.current.pointRace.setPressWorth(1));
    const start = required(result.current.draft.targetScore, 'a point race has a target');
    const drawn = result.current;

    await act(() => {
      drawn.pointRace.stepTarget(1);
      drawn.pointRace.stepTarget(1);
    });

    expect(result.current.draft.targetScore).toBe(start + 2);
  });

  it('starts a game made by hand from the default rules', async () => {
    setParams({ id: 'new' });
    const { result } = await renderHook(() => useTemplateEditorScreen(), { wrapper: TestProviders });

    expect(result.current.draft).toEqual({ name: '', ...DEFAULT_RULES });
  });

  it('keeps the quick buttons a user switched off while the step moves', async () => {
    const result = await editTemplate({ scoreStep: 10, quickButtons: false });

    await act(() => result.current.scoreStep.raise());

    expect(result.current.draft).toMatchObject({ scoreStep: 25, quickButtons: false });
  });

  it('never lets the minimum of players pass the maximum', async () => {
    const result = await editTemplate({ minPlayers: 4, maxPlayers: 4 });

    await act(() => result.current.minPlayers.raise());
    await act(() => result.current.maxPlayers.lower());

    expect([result.current.draft.minPlayers, result.current.draft.maxPlayers]).toEqual([4, 4]);
  });

  it('saves a new game under the name typed', async () => {
    setParams({ id: 'new' });
    const { result } = await renderHook(() => useTemplateEditorScreen(), { wrapper: TestProviders });

    await act(() => result.current.update({ name: 'Uno' }));
    await act(() => result.current.save());

    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(
      testApp()
        .store.getState()
        .templates.map((t) => t.name)
    ).toEqual(['Uno']);
  });
});
