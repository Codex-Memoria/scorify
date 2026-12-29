import { describe, expect, it } from '@jest/globals';
import type { TeamMessage } from '@/domain/feedback/teamMessage';
import { MESSAGE_MAX_LENGTH, teamMessageBodyOf } from '@/domain/feedback/teamMessage';

const BUILD = { version: '1.0.0', update: 'embedded', system: 'android 36' };
const MESSAGE: TeamMessage = { kind: 'idea', text: 'Un mode nuit', theme: 'classic', locale: 'fr' };

/** The body that sends `message`, its properties read back from their JSON text. */
function readBody(message: TeamMessage) {
  const { properties, ...event } = JSON.parse(teamMessageBodyOf(message, { siteId: '2', build: BUILD }, 'message-1')) as { properties: string };

  return { event, text: properties, properties: JSON.parse(properties) as unknown };
}

describe('the body of a message to the team', () => {
  it('holds an idea alone, under an id of its own', () => {
    const { event, properties } = readBody(MESSAGE);

    expect(event).toEqual({ type: 'custom_event', site_id: '2', event_name: 'message', anonymous_id: 'message-1' });
    expect(properties).toEqual({ kind: 'idea', message: 'Un mode nuit' });
  });

  it('carries what helps reproduce a bug, or a mistake in a game', () => {
    const { properties } = readBody({ ...MESSAGE, kind: 'game', game: 'cascadia', text: 'Il manque les ours' });

    expect(properties).toEqual({ kind: 'game', message: 'Il manque les ours', game: 'cascadia', ...BUILD, theme: 'classic', locale: 'fr' });
  });

  it('fits what the server takes at its longest, each character escaped', () => {
    const { text } = readBody({ ...MESSAGE, kind: 'game', game: 'terraforming-mars', text: '"'.repeat(MESSAGE_MAX_LENGTH) });

    expect(text.length).toBeLessThanOrEqual(2048);
  });

  it('drops the half of an emoji the limit cut, and keeps the whole ones', () => {
    expect(readBody({ ...MESSAGE, text: `Bravo 🎲${'🎲'.charAt(0)}` }).properties).toMatchObject({ message: 'Bravo 🎲' });
  });
});
