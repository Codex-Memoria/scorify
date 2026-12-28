import { useT } from '@/i18n';
import { useServices } from '@/hooks/useServices';
import { useUnreadableRecords } from '@/store/selectors';

/** What the home tells of damaged records left out of the load, and closing it. */
export interface UnreadableRecordsNotice {
  readonly title: string;
  readonly message: string;
  /** Acknowledges the loss: it is not told again. */
  readonly close: () => void;
}

/** The notice of damaged records left out at start, up until the user closes it; none when nothing was left out. */
export function useUnreadableRecordsNotice(): UnreadableRecordsNotice | undefined {
  const tr = useT();
  const { app } = useServices();
  const unreadable = useUnreadableRecords();
  if (unreadable === 0) return undefined;
  return { title: tr.errorLog.unreadableTitle, message: tr.errorLog.unreadable(unreadable), close: app.acknowledgeUnreadableRecords };
}
