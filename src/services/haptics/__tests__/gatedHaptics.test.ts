import { describe, expect, it } from '@jest/globals';
import { gatedHaptics } from '@/services/haptics/gatedHaptics';
import { createMemoryHaptics } from '@/test/fakes';

describe('gated haptics', () => {
  it('lets each vibration through while it is allowed, and holds it back once it is not', () => {
    const phone = createMemoryHaptics();
    let allowed: readonly string[] = ['selection', 'key'];
    const haptics = gatedHaptics(phone, (kind) => allowed.includes(kind));

    haptics.selection();
    haptics.key();
    allowed = [];
    haptics.key();
    haptics.selection();
    haptics.success();

    expect(phone.felt).toEqual(['selection', 'key']);
  });
});
