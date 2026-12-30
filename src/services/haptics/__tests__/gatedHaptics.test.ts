import { describe, expect, it } from '@jest/globals';
import { gatedHaptics } from '@/services/haptics/gatedHaptics';
import { createMemoryHaptics } from '@/test/fakes';

describe('gated haptics', () => {
  it('lets a vibration through while it is allowed, and holds it back once it is not', () => {
    const phone = createMemoryHaptics();
    let allowed = true;
    const haptics = gatedHaptics(phone, () => allowed);

    haptics.selection();
    allowed = false;
    haptics.selection();
    haptics.success();

    expect(phone.felt).toEqual(['selection']);
  });
});
