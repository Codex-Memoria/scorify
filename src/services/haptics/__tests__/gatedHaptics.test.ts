import { describe, expect, it } from '@jest/globals';
import { HAPTICS } from '@/domain/preferences';
import { gatedHaptics } from '@/services/haptics/gatedHaptics';
import { createMemoryHaptics } from '@/test/fakes';
import { createTestApp } from '@/test/testApp';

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

describe('the app’s vibrations', () => {
  it('are felt by default', () => {
    const app = createTestApp();

    app.services.device.haptics.success();

    expect(app.haptics.felt).toEqual(['success']);
  });

  it('stop once the setting is off, and come back when it is on', () => {
    const app = createTestApp();

    app.services.preferences.set(HAPTICS.key, 'off');
    app.services.device.haptics.selection();
    app.services.preferences.set(HAPTICS.key, 'on');
    app.services.device.haptics.selection();

    expect(app.haptics.felt).toEqual(['selection']);
  });
});
