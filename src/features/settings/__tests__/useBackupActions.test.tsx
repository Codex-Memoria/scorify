import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, screen, userEvent } from '@testing-library/react-native';
import { createBackup, parseBackup } from '@/domain/backup/backup';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { useBackupActions } from '@/features/settings/hooks/useBackupActions';
import { openDialogs } from '@/test/a11y';
import { TestProviders } from '@/test/render';
import { resetApp, testApp } from '@/test/testApp';
import { toPlayerId, toTemplateId } from '@/domain/game/ids';
import type { NoticeContent } from '@/ui/feedback/NoticeBanner';

const aBackup = () =>
  createBackup(
    {
      players: [{ id: toPlayerId('p1'), name: 'Ana', avatar: 'superhero', createdAt: 0 }],
      templates: [{ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Uno', createdAt: 0 }],
      games: [],
    },
    0
  );

/** Presses the import row, collecting what the settings are told to show: `undefined` is a notice taken down. */
async function pressImport(): Promise<(NoticeContent | undefined)[]> {
  const told: (NoticeContent | undefined)[] = [];
  const { result } = await renderHook(() => useBackupActions((notice) => told.push(notice)), { wrapper: TestProviders });
  const action = result.current.find((a) => a.key === 'import');
  await act(async () => action?.onPress());
  return told;
}

const playerNames = (): string[] => {
  const { players } = testApp().store.getState();
  return players.map((p) => p.name);
};

beforeEach(() => {
  resetApp();
});

describe('useBackupActions', () => {
  it('says why a picked file cannot be imported, in the screen, and logs the field at fault', async () => {
    const cause = new Error('games[0].rulesSnapshot.scoreStep: not above 0');
    testApp().backupFiles.next = { ok: false, error: 'invalid', cause };

    const told = await pressImport();

    expect(told.at(-1)).toEqual({ kind: 'warning', message: fr.backup.errors.invalid });
    expect(openDialogs(screen)).toEqual([]);
    expect(testApp().errorLog.entries.map((e) => e.error)).toEqual([new Error('Backup file refused', { cause })]);
  });

  it('says the file is damaged, not that the import failed, when its export date is one no calendar can hold', async () => {
    testApp().backupFiles.next = parseBackup(JSON.stringify({ ...aBackup(), exportedAt: 1e20 }));

    const told = await pressImport();

    expect(told.at(-1)).toEqual({ kind: 'warning', message: fr.backup.errors.invalid });
    expect(openDialogs(screen)).toEqual([]);
  });

  it('merges the picked backup once the user chooses to, and tells how many games there are now', async () => {
    testApp().backupFiles.next = { ok: true, backup: aBackup() };
    const told = await pressImport();

    await userEvent.press(await screen.findByRole('button', { name: fr.backup.merge }));

    await act(async () => undefined);
    expect(told.at(-1)).toEqual({ kind: 'success', title: fr.backup.done, message: fr.backup.doneBody(0) });
    expect(playerNames()).toEqual(['Ana']);
    expect(openDialogs(screen)).toEqual([]);
  });

  it('replaces the data with the picked backup once the user chooses to', async () => {
    await testApp().services.players.save({ name: 'Zed', avatar: 'superhero' });
    testApp().backupFiles.next = { ok: true, backup: aBackup() };
    const told = await pressImport();

    await userEvent.press(await screen.findByRole('button', { name: fr.backup.replace }));

    await act(async () => undefined);
    expect(told.at(-1)).toEqual({ kind: 'success', title: fr.backup.done, message: fr.backup.doneBody(0) });
    expect(playerNames()).toEqual(['Ana']);
  });

  it('keeps the data and tells nothing when the user cancels the choice', async () => {
    await testApp().services.players.save({ name: 'Zed', avatar: 'superhero' });
    testApp().backupFiles.next = { ok: true, backup: aBackup() };
    const told = await pressImport();

    await userEvent.press(await screen.findByRole('button', { name: fr.confirm.cancel }));

    await act(async () => undefined);
    expect(playerNames()).toEqual(['Zed']);
    expect(told.filter(Boolean)).toEqual([]);
  });

  it('keeps the data and tells nothing when the user cancels the file picker', async () => {
    await testApp().services.players.save({ name: 'Zed', avatar: 'superhero' });

    const told = await pressImport();

    expect(playerNames()).toEqual(['Zed']);
    expect(told.filter(Boolean)).toEqual([]);
    expect(openDialogs(screen)).toEqual([]);
  });

  it('takes the previous notice down as the import starts', async () => {
    testApp().backupFiles.next = { ok: false, error: 'invalid', cause: new Error('bad') };

    const told = await pressImport();

    expect(told[0]).toBeUndefined();
  });
});
