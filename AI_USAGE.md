# AI Usage

This document records how AI tools were used in building Passport, as the assignment requires.

## Tool used

- Claude (Anthropic, model Claude Opus 5.5)

## What the AI did

| Area | AI contribution |
| --- | --- |
| Requirements | Read the assignment brief and worked out the topic from the index number (last digit 3 → Travel & Countries; second-last digit 4 → Personal notes & photos). |
| API research | Found that the suggested REST Countries v3.1 API has been shut down and that v5 needs an API key. Compared keyless alternatives and proposed the Countries GraphQL API plus flagcdn.com. |
| Project setup | Scaffolded the React Native 0.84 CLI project. Chose and installed libraries (React Navigation, Redux Toolkit/RTK Query, react-native-keychain, AsyncStorage, react-hook-form + zod, image picker, file system, Feather icons) and set up the native permissions. |
| Code | Wrote the TypeScript source in `src/`: theme tokens and shared components, store and persistence, auth (DummyJSON + Keychain), navigation, country list and details, favourites, the notes & photos twist, and the dark mode bonus. |
| Tests | Wrote the Jest unit tests, the native-module mocks in `jest.setup.js`, and the Maestro E2E flow. |
| Documentation | Wrote `README.md`, including the architecture overview, state-management choice and Key decisions. |
| Git and tooling | Made the feature-based commits and pushed the repository to GitHub. Fixed the `gradlew` script and helped set up the Android emulator. |
| Bug fixes | Fixed the Metro bundle error I reported (see "Correcting the AI's output" below) and the `react-native-fs` version problem, which was solved by pinning the version. |

## What I did myself

- **Decisions.** I chose to start the project with the React Native CLI, to build the dark mode toggle as the bonus, and to use the keyless Countries GraphQL API from the options the AI gave after REST Countries v3.1 turned out to be retired. I did not accept every suggestion the AI made.
- **Testing.** I ran the app on the emulator and went through the full demo flow: login → country list → details → favourite → restart the app → notes & photos. I also tried the camera and gallery permission paths, including denying the permission.
- **Screenshots and video.** I took the README screenshots and recorded the demo video, including the technical walkthrough.
- **Code review.** I read through most of the code so that I could explain it in the video, including the navigation setup, the Redux store and RTK Query API, the login and Keychain logic, and the notes & photos feature.

## Correcting the AI's output

- **What the AI gave me:** a complete project that passed type checking, linting and all 59 Jest tests.
- **What was wrong:** when I ran the app myself on 12 December, the Metro bundle failed to build. The automated checks had not caught this, because they do not run the real app.
- **What I did:** I reported the error to the AI with the details of what I saw, it found the cause and made a fix commit, and I ran the app again to confirm that it built and worked.

Apart from this bug, I also asked the AI to change parts of the app that I was not happy with, and I rejected some of its suggestions instead of using them as they were.

## How the output was verified

Checks run during development:

- `npm run typecheck` (`tsc --noEmit`): no errors.
- `npm run lint` (ESLint, `@react-native` config): no errors or warnings.
- `npm test`: 59 Jest tests in 7 suites pass.
- The GraphQL queries and DummyJSON endpoints the app uses were called live to confirm their response shapes.

Checks I did myself:

- Ran the app on the emulator and completed the full demo flow.
- Tested the camera and gallery permissions, including the denied case.
- Confirmed the Metro fix by running the app again after the fix.

## What I learned

The main lesson for me was that passing tests does not prove an app works. Type checks, lint and unit tests all passed, but the app still did not build when I ran it, so testing on a real emulator is necessary. Reading the code also helped me understand how RTK Query fetches and caches API data, why the login token is kept in the Keychain instead of plain AsyncStorage, and how the app asks for and handles camera and gallery permissions.
