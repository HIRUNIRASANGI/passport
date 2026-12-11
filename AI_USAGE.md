# AI Usage

This document records how AI tools were used in building Passport, as the assignment requires.

## Tool used

- **Claude Code** (Anthropic, model Claude Opus 5.5), used as a coding agent in VS Code.

## What the AI did

| Area | AI contribution |
| --- | --- |
| Requirements | Read the assignment brief and worked out the topic from the index number (last digit 3 → Travel & Countries; second-last digit 4 → Personal notes & photos). |
| API research | Found that the suggested REST Countries v3.1 API has been shut down and that v5 needs an API key. Compared keyless alternatives and proposed the Countries GraphQL API plus flagcdn.com. The student chose this option. |
| Project setup | Scaffolded the React Native 0.84 CLI project. Chose and installed libraries (React Navigation, Redux Toolkit/RTK Query, react-native-keychain, AsyncStorage, react-hook-form + zod, image picker, file system, Feather icons) and set up the native permissions. |
| Code | Wrote the TypeScript source in `src/`: theme tokens and shared components, store and persistence, auth (DummyJSON + Keychain), navigation, country list and details, favourites, the notes & photos twist, and the dark mode bonus. |
| Tests | Wrote the Jest unit tests, the native-module mocks in `jest.setup.js`, and the Maestro E2E flow. |
| Documentation | Wrote `README.md`, including the architecture overview, state-management choice and Key decisions. |
| Git | Made the feature-based commits. |

## Choices made by the student

- Which way to start the project: React Native CLI.
- Which bonus to build: dark mode toggle.
- Which country data source to use: the keyless Countries GraphQL API, chosen from the options the AI gave after REST Countries v3.1 turned out to be retired.

## How the output was verified

Verification done during development:

- `npm run typecheck` (`tsc --noEmit`): no errors.
- `npm run lint` (ESLint, `@react-native` config): no errors or warnings.
- `npm test`: 59 Jest tests in 7 suites pass.
- The GraphQL queries and DummyJSON endpoints the app uses were called live to confirm their response shapes.

The student is responsible for these final checks on a device or emulator:

- Run the app and go through the demo flow: login → list → details → favourite → restart → twist.
- Try the camera and gallery permission paths, including denying the permission.
- Take the README screenshots.
- Review the code well enough to explain it in the demo video's technical walkthrough.

## Student reflection

> *To be completed by the student before submission: what you reviewed or changed yourself, what you learned, and anything the AI got wrong that you corrected.*
