import { beforeEach, describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { toPlayerId } from '@/domain/game/ids';
import { useParticipantName } from '@/hooks/useParticipantName';
import fr from '@/i18n/fr';
import { TestProviders } from '@/test/render';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
});

describe('useParticipantName', () => {
  it('names a guest by their name and a registered player by theirs', async () => {
    const player = await testApp().services.players.save({ name: 'Ada', avatar: 'fox' });
    const { result } = await renderHook(() => useParticipantName(), { wrapper: TestProviders });

    expect(result.current({ guestName: 'Ana' })).toBe('Ana');
    expect(result.current({ playerId: player.id })).toBe('Ada');
  });

  it('names a deleted player in the language of the app', async () => {
    const { result } = await renderHook(() => useParticipantName(), { wrapper: TestProviders });

    expect(result.current({ playerId: toPlayerId('gone') })).toBe(fr.common.deletedPlayer);
  });
});
