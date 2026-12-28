import { useEffect } from 'react';
import { useFonts } from 'expo-font';
import { useServices } from '@/hooks/useServices';
import { fontAssets } from '@/theme/fonts';

/**
 * Whether the theme fonts are settled: loaded, or failed and logged, the app then showing the
 * system faces rather than staying on its splash screen.
 */
export function useAppFonts(): boolean {
  const { errors } = useServices();
  const [loaded, error] = useFonts(fontAssets);
  useEffect(() => {
    if (error) errors.record(new Error('Fonts not loaded', { cause: error }));
  }, [error, errors]);
  return loaded || error !== null;
}
