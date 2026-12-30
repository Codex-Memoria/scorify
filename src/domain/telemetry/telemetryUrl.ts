/**
 * The address, without a last slash, under which go the errors (`/errors`) and the usage (`/usage`) the user agreed to send, and the
 * messages they write to the team (`/messages`). Null asks nothing and sends nothing (decision 0048). It is public and holds no secret.
 */
export const TELEMETRY_URL: string | null = 'https://api.codex-memoria.fr/telemetry';
