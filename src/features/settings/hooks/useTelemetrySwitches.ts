import { SEND_ERRORS, SEND_USAGE } from '@/domain/preferences';
import type { ToggleCardProps } from '@/features/settings/components/ToggleCard';
import { usePreference } from '@/hooks/usePreference';
import { useServices } from '@/hooks/useServices';
import { useT } from '@/i18n';
import type { TelemetryPurpose } from '@/services/telemetry/createTelemetryService';

/** The switch of one purpose, and which one it allows. */
export interface TelemetrySwitch extends ToggleCardProps {
  readonly purpose: TelemetryPurpose;
}

/** The switches of what the app may send; none while there is no server to send to. */
export function useTelemetrySwitches(): readonly TelemetrySwitch[] {
  const { errors, errorsSub, usage, usageSub } = useT().telemetry;
  const { telemetry } = useServices();
  const [sendErrors] = usePreference(SEND_ERRORS);
  const [sendUsage] = usePreference(SEND_USAGE);
  if (!telemetry.isOffered()) return [];

  return [
    { purpose: 'errors', title: errors, sub: errorsSub, value: sendErrors === 'on', onChange: (on) => telemetry.allow('errors', on) },
    { purpose: 'usage', title: usage, sub: usageSub, value: sendUsage === 'on', onChange: (on) => telemetry.allow('usage', on) },
  ];
}
