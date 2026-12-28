import { AppState } from 'react-native';

/** Calls the listener each time the app comes back to the foreground; returns the unsubscribe. */
export function onForeground(listener: () => void): () => void {
  const subscription = AppState.addEventListener('change', (status) => {
    if (status === 'active') listener();
  });
  return () => subscription.remove();
}
