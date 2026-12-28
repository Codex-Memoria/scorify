import type { UnavailableSheetView } from '@/features/round-entry/utils/unavailableSheet';

/** The sheet a sheet's hook gave, or a thrown error when the hook found the sheet unavailable. */
export function shown<View extends object>(view: View | UnavailableSheetView): View {
  if ('unavailable' in view) throw new Error(`The sheet is unavailable: ${view.unavailable}`);
  return view;
}
