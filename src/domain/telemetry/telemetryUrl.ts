/**
 * The address, without a last slash, under which the errors (`/errors`) and the usage (`/usage`) the user agreed to send go
 * (decision 0048). Null until the server is up: nothing is asked and nothing leaves the phone. It is public and holds no secret.
 */
export const TELEMETRY_URL: string | null = 'http://10.0.2.2:18081/telemetry';
