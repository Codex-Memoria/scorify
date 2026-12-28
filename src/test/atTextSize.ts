import { Dimensions } from 'react-native';
import { jest } from '@jest/globals';

/** The phone's text at `fontScale` on a 360 dp screen. A test restores the spy with `jest.restoreAllMocks`. */
export function atTextSize(fontScale: number): void {
  jest.spyOn(Dimensions, 'get').mockReturnValue({ width: 360, height: 740, scale: 3, fontScale });
}
