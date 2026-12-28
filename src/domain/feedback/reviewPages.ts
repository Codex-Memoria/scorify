/**
 * The store page where a review is written, by system; null until the app is public on that store, which hides the
 * rating row and keeps the review from being requested. Kept here and not in app.json, whose store URLs would change the
 * runtime fingerprint and cut the installed builds from updates (decision 0046).
 */
export const REVIEW_PAGES: Readonly<Record<'android' | 'ios', string | null>> = { android: null, ios: null };
