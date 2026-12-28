import { useRouter } from 'expo-router';

/** Goes back to the screen this one was opened from. */
export function useGoBack(): () => void {
  const router = useRouter();
  return () => router.back();
}
