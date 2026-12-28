import { screen, within } from '@testing-library/react-native';
import { modalOf } from '@/test/a11y';

/** The confirmation « Terminer la partie ? » of a round sheet, once it is on screen. */
export async function endConfirmation(): Promise<ReturnType<typeof within>> {
  return within(modalOf(await screen.findByText('Terminer la partie ?')));
}
