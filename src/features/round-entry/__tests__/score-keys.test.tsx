import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Dimensions, Platform } from 'react-native';
import { KEY_HAPTICS, SCORE_KEYS } from '@/domain/preferences';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { installBackButton } from '@/test/backButton';
import { hideKeyboard, showKeyboard } from '@/test/keyboard';
import { landOnKey, numberKey, pressKey } from '@/test/numberKeys';
import { pressOnFakeClock } from '@/test/pressClock';
import { resetRouter, setFocused } from '@/test/router';
import { MILLE_SABORDS_RULES, openRoundSheet, reachScoreField, scoreFieldOf } from '@/test/roundSheet';
import { resetApp, testApp } from '@/test/testApp';

pressOnFakeClock();
const backButton = installBackButton();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(async () => {
  // The Keyboard module remembers the last frame it was given, which the next test would start under.
  await hideKeyboard();
  jest.restoreAllMocks();
});

const key = (name: string) => screen.getByRole('button', { name });
const isPadUp = (): boolean => numberKey(fr.numberPad.close) !== null;

describe('the bar above an iPhone’s keyboard', () => {
  it('changes the sign of the score typed in', async () => {
    await openRoundSheet();
    await fireEvent.changeText(scoreFieldOf('Ana'), '300');

    await fireEvent(scoreFieldOf('Ana'), 'focus');
    await showKeyboard();
    await pressKey(fr.numberPad.sign);

    expect(scoreFieldOf('Ana')).toHaveProp('value', '-300');
    expect(numberKey(fr.common.next)).toBeOnTheScreen();
  });

  it('has no sign where a score cannot be negative, and « OK » on the last field', async () => {
    await openRoundSheet({ rules: { ...MILLE_SABORDS_RULES, allowNegative: false } });

    await fireEvent(scoreFieldOf('Cléo'), 'focus');
    await showKeyboard();

    expect(numberKey(fr.common.ok)).toBeOnTheScreen();
    expect(numberKey(fr.numberPad.sign)).toBeNull();
  });

  it('leaves Android its own keyboard, which has both keys', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    await openRoundSheet();

    await fireEvent(scoreFieldOf('Ana'), 'focus');
    await showKeyboard();

    expect(scoreFieldOf('Ana')).toHaveProp('keyboardType', 'numeric');
    expect(numberKey(fr.numberPad.sign)).toBeNull();
  });
});

describe('the phone’s keyboard', () => {
  it('has its text selected on the way in only, which Android would do again after the first key', async () => {
    await openRoundSheet();
    expect(scoreFieldOf('Ana')).toHaveProp('selectTextOnFocus', true);

    await fireEvent(scoreFieldOf('Ana'), 'focus');

    expect(scoreFieldOf('Ana')).toHaveProp('selectTextOnFocus', false);
  });
});

describe('the app’s number pad', () => {
  const valueOf = (name: string): unknown => scoreFieldOf(name).props.value;

  beforeEach(() => {
    testApp().services.preferences.set(SCORE_KEYS.key, 'app');
  });

  it('types each seat’s score, then goes on to the next one until the last, which puts it away', async () => {
    await openRoundSheet({ names: ['Ana', 'Ben'] });

    await reachScoreField('Ana');
    for (const name of ['5', '0', '7', fr.numberPad.erase, '0', fr.numberPad.sign]) await pressKey(name);
    await pressKey(fr.common.next);
    await pressKey('8');

    expect(valueOf('Ana')).toBe('-500');
    expect(valueOf('Ben')).toBe('8');

    await pressKey(fr.common.ok);

    expect(isPadUp()).toBe(false);
  });

  it('keeps the second tap of a double tap on « OK » from the button it uncovers', async () => {
    await openRoundSheet({ names: ['Ana', 'Ben'] });
    await reachScoreField('Ben');
    const isTakenFromFooter = () => fireEvent(key(fr.roundWords.round.validate), 'startShouldSetResponderCapture');

    await pressKey(fr.common.ok);
    expect(await isTakenFromFooter()).toBe(true);

    jest.advanceTimersByTime(400);
    expect(await isTakenFromFooter()).toBe(false);
  });

  it('types both digits of two thumbs, the second landing before the first is drawn or lifted', async () => {
    await openRoundSheet();
    await reachScoreField('Ana');

    await act(async () => {
      const [first, second] = [landOnKey('2'), landOnKey('5')];
      first.lift();
      second.lift();
    });

    expect(valueOf('Ana')).toBe('25');
  });

  it('goes on from what a physical keyboard or a paste wrote, over which the phone’s own stays down', async () => {
    await openRoundSheet();
    await reachScoreField('Ana');
    expect(scoreFieldOf('Ana')).toHaveProp('showSoftInputOnFocus', false);

    await fireEvent.changeText(scoreFieldOf('Ana'), '12');
    await pressKey('5');

    expect(valueOf('Ana')).toBe('125');
  });

  it('keeps the digit typed before the phone says that « next » moved the focus', async () => {
    await openRoundSheet();
    await reachScoreField('Ana');

    await pressKey(fr.common.next);
    await pressKey('8');
    await fireEvent(scoreFieldOf('Ben'), 'focus');
    await pressKey('9');

    expect(valueOf('Ben')).toBe('89');
  });

  it('makes what it types heard, and felt under the finger until the setting is turned off', async () => {
    await openRoundSheet();
    await reachScoreField('Ana');

    await pressKey('7');
    await pressKey(fr.numberPad.erase);
    testApp().services.preferences.set(KEY_HAPTICS.key, 'off');
    await pressKey('8');

    expect(testApp().haptics.felt).toEqual(['key', 'key']);
    await pressKey(fr.numberPad.close);
    expect(testApp().keySound.heard()).toBe(4);
  });

  it('takes back the key a system gesture began on', async () => {
    await openRoundSheet();
    await reachScoreField('Ana');
    await pressKey('7');

    await act(async () => landOnKey(fr.numberPad.erase).cancel());
    await act(async () => landOnKey(fr.common.next).cancel());

    expect(valueOf('Ana')).toBe('7');
    expect(isPadUp()).toBe(true);
  });

  it('leaves the score deduced from the round total deduced, once the key pressed on it is taken back', async () => {
    await openRoundSheet({ names: ['Ana', 'Ben'], rules: { ...QUICK_RULES, roundTotal: 100 } });
    await reachScoreField('Ben');

    await act(async () => landOnKey('4').cancel());
    await reachScoreField('Ana');
    for (const name of ['3', '0']) await pressKey(name);

    expect(valueOf('Ben')).toBe('70');
  });

  it('types the key TalkBack or VoiceOver presses, which no finger lands on', async () => {
    await openRoundSheet();
    await reachScoreField('Ana');

    await fireEvent(screen.getByRole('keyboardkey', { name: '4' }), 'click', { nativeEvent: {} });
    await fireEvent(screen.getByRole('keyboardkey', { name: '2' }), 'accessibilityTap');

    expect(valueOf('Ana')).toBe('42');
  });

  it('takes the footer’s place in a window too low for both, and gives it back', async () => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({ width: 360, height: 400, scale: 3, fontScale: 1 });
    await openRoundSheet();
    const footer = () => screen.queryByRole('button', { name: fr.roundWords.round.validate });
    expect(footer()).toBeOnTheScreen();

    await reachScoreField('Ana');
    expect(footer()).toBeNull();

    await pressKey(fr.numberPad.close);
    expect(footer()).toBeOnTheScreen();
  });

  it('erases on and on while its key is held', async () => {
    await openRoundSheet();
    await reachScoreField('Ana');
    for (const name of ['1', '2', '3', '4']) await pressKey(name);

    const erase = await act(async () => landOnKey(fr.numberPad.erase));
    expect(valueOf('Ana')).toBe('123');

    for (let steps = 0; steps < 5; steps += 1) await act(async () => jest.advanceTimersByTime(500));
    await act(async () => erase.cancel());

    expect(valueOf('Ana')).toBe('');
  });

  it('says whose score comes next, which its keys do not', async () => {
    const said = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    await openRoundSheet();
    await reachScoreField('Ana');

    await pressKey(fr.common.next);

    expect(said).toHaveBeenLastCalledWith(expect.stringContaining('Ben'));
  });

  it('brings the screen reader to its keys for a field reached by hand, and leaves it on « next »', async () => {
    const focus = jest.mocked(AccessibilityInfo.sendAccessibilityEvent);
    await openRoundSheet();
    await reachScoreField('Ana');
    focus.mockClear();

    await pressKey(fr.common.next);
    expect(focus).not.toHaveBeenCalled();

    await reachScoreField('Ana');
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it('starts the number of a field reached again anew', async () => {
    await openRoundSheet();
    await reachScoreField('Ana');
    await pressKey('5');
    await pressKey(fr.numberPad.close);

    await reachScoreField('Ana');
    await pressKey('7');

    expect(valueOf('Ana')).toBe('7');
  });

  it('closes on Android’s back button, which then leaves the page', async () => {
    await openRoundSheet();
    await reachScoreField('Ana');

    await act(async () => expect(backButton.press()).toBe(true));

    expect(isPadUp()).toBe(false);
    expect(backButton.press()).toBe(false);
  });

  it('closes under a page opened over the sheet', async () => {
    await openRoundSheet();
    await reachScoreField('Ana');

    await act(async () => setFocused(false));

    expect(isPadUp()).toBe(false);
  });
});
