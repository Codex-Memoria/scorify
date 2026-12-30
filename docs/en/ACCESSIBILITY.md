# Accessibility

[Français](../fr/ACCESSIBILITY.md) · **English**

What Scorify does so that everyone can use it, and what is not done or not tried yet.

## Done, and checked by a test

- **Screen readers**: every element you can press has a role and a name. Calculated totals and messages are announced.
- **Text size**: texts follow the phone's setting. In the few boxes of a fixed height, such as the tiles of the home screen, they stop at
  140%.
- **Contrast**: every theme meets level AA of the WCAG. The High contrast theme reaches level AAA for its texts.
- **Touch targets**: at least 48 points tall, whatever the theme.
- **Motion**: the app's animations follow the phone's “reduce motion” setting.
- **Darts**: the board is played by touch. With a screen reader, a keypad replaces it.
- **No time limit, no account, no visual puzzle to solve.**

## Left to do

- **A full trial with TalkBack and with VoiceOver** on a phone. Automatic tests do not replace it.
- **A trial with voice commands**, Voice Access or Voice Control.
- **The very large text sizes of iOS**, beyond 200%: only the darts entry is tested at these sizes.
- **The width of the quick buttons**: six in a row, they are about 46 points wide on a small screen.
- **The colours of the chart**: nothing guarantees that two players can be told apart without perceiving colours.
- **The phone's dark mode**: the app does not follow it. A dark theme is chosen in the settings.

## A problem?

Write to <contact@codex-memoria.fr> or open an [issue](https://github.com/Codex-Memoria/scorify/issues). In the app, “Report a bug” opens a
mail to the same address.
