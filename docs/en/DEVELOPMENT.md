# Developing Scorify

[Français](../fr/DEVELOPMENT.md) · **English**

[![CI](https://github.com/Codex-Memoria/scorify/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/Codex-Memoria/scorify/actions/workflows/ci.yml)

For the team, and for anyone who wants to build the app, read its code or reuse it. The team writes the code, and we are not looking for
developers: [Contributing to Scorify](CONTRIBUTING.md) tells how to help in other ways.

## In short

[Expo](https://expo.dev) and [React Native](https://reactnative.dev), in strict TypeScript, with SQLite for the games and Zustand for the
state of the app.

```mermaid
flowchart LR
  screens["Screens<br><i>features, ui</i>"] --> services["Use cases<br><i>services</i>"]
  services --> rules["Game rules<br><i>domain</i>"]
  services --> state["State<br><i>store</i>"]
  phone["Phone<br><i>platform</i>"] -. implements the ports .-> services
```

- **The rules are pure functions.** They know neither the screen, nor the database, nor the phone.
- **The layers are checked.** ESLint refuses an import in the wrong direction.
- **The tests cover at least 97% of the code**, and the CI refuses to go below.
- **Every choice is explained** in a short decision.

These pages are in French; the code and its comments are in English.

| To…                              | Read                                       |
| -------------------------------- | ------------------------------------------ |
| Find where a file goes           | [The architecture](../fr/ARCHITECTURE.md)  |
| Write code that matches the rest | [The style guide](../fr/STYLE.md)          |
| Understand a choice              | [The decisions](../fr/decisions/README.md) |
| Know how a version is released   | [The release guide](../fr/RELEASING.md)    |

## Getting started

You need Node.js 24, the version in `.nvmrc` that the CI also reads, and what it takes to build an
[Android](https://docs.expo.dev/workflow/android-studio-emulator/) or [iOS](https://docs.expo.dev/workflow/ios-simulator/) app.

```bash
git clone https://github.com/Codex-Memoria/scorify.git
cd scorify
npm ci
npm run android   # or: npm run ios
```

`npm run check` runs everything the CI checks, except the commit messages.

| Command                 | Role                                              |
| ----------------------- | ------------------------------------------------- |
| `npm start`             | Expo development server                           |
| `npm run android`       | Builds the app and opens it on Android            |
| `npm run ios`           | Builds the app and opens it on iOS (on a Mac)     |
| `npm run lint`          | Oxlint, ESLint, then the React Compiler check     |
| `npm run format`        | Formats with Prettier                             |
| `npm run typecheck`     | Strict TypeScript                                 |
| `npm test`              | Jest tests                                        |
| `npm run test:coverage` | Tests with the coverage thresholds                |
| `npm run deadcode`      | Unused files, exports and dependencies            |
| `npm run bench`         | Computing times over 500, then 1,000 games        |
| `npm run licences`      | List of the licences shown in the app             |
| `npm run doctor`        | Consistency of the dependencies with the Expo SDK |

The team's own process, from the issue to the merge, is in the [French page](../fr/DEVELOPMENT.md#de-lissue-à-la-fusion).
