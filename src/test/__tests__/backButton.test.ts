import { describe, expect, it } from '@jest/globals';
import { BackHandler } from 'react-native';
import { installBackButton } from '@/test/backButton';

const backButton = installBackButton();

describe('the back button stand-in', () => {
  it('runs the latest handler first and stops at the one that takes the press', () => {
    const heard: string[] = [];
    BackHandler.addEventListener('hardwareBackPress', () => {
      heard.push('oldest');
      return true;
    });
    BackHandler.addEventListener('hardwareBackPress', () => {
      heard.push('middle');
      return true;
    });
    BackHandler.addEventListener('hardwareBackPress', () => {
      heard.push('latest');
      return false;
    });

    const isTaken = backButton.press();

    expect(heard).toEqual(['latest', 'middle']);
    expect(isTaken).toBe(true);
  });

  it('keeps the other handlers when a handler already removed is removed again', () => {
    let backs = 0;
    const gone = BackHandler.addEventListener('hardwareBackPress', () => true);
    BackHandler.addEventListener('hardwareBackPress', () => {
      backs += 1;
      return true;
    });
    gone.remove();

    gone.remove();

    expect(backButton.press()).toBe(true);
    expect(backs).toBe(1);
  });
});
