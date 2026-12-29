/** A site of the app in Rybbit: production, test or development. The server takes no other. */
export type RybbitSiteId = '1' | '2' | '3';

/**
 * The site a build sends to, from its update channel: the tries of the testers and the developers stay out of what people use.
 * The channel is part of the installed build, so an over-the-air update never moves a phone to another site.
 */
export function rybbitSiteOf(channel: string | null): RybbitSiteId {
  if (channel === 'production') return '1';
  if (channel === 'preview') return '2';

  return '3';
}
