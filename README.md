# Passport: Travel Discovery App

**IN3210 Mobile Applications Development, Assignment 2**
React Native CLI · TypeScript · Redux Toolkit · RTK Query · React Navigation

Passport lets you sign in, browse every country in the world, open a country's details, save favourites to a travel wishlist and attach a **personal note and photo** to each favourite.

| Index digit | Value | Meaning |
| --- | --- | --- |
| Last digit | **3** | Domain: **Travel & Countries** |
| Second-last digit | **4** | Twist: **Personal notes & photos** |
| Bonus | — | **Dark mode toggle** remembered after restart |

---

## Contents

1. [Screenshots](#screenshots)
2. [Features](#features)
3. [Setup](#setup)
4. [Technologies and where they are used](#technologies-and-where-they-are-used)
5. [Architecture overview](#architecture-overview)
6. [State management choice](#state-management-choice)
7. [Twist: personal notes & photos](#twist-personal-notes--photos)
8. [Testing](#testing)
9. [Key decisions](#key-decisions)
10. [AI usage](#ai-usage)
11. [Known limitations](#known-limitations)

---

## Screenshots

| Login | Home | Details |
| --- | --- | --- |
| ![Login](docs/screenshots/login.png) | ![Home](docs/screenshots/home.png) | ![Details](docs/screenshots/details.png) |

| Favourites | Twist: note & photo editor | Twist: note on Details |
| --- | --- | --- |
| ![Favourites](docs/screenshots/favourites.png) | ![Note editor](docs/screenshots/note-editor.png) | ![Note on details](docs/screenshots/note-details.png) |

| Dark mode (bonus) | Profile |
| --- | --- |
| ![Dark mode](docs/screenshots/dark-mode.png) | ![Profile](docs/screenshots/profile.png) |

---

## Features

**Core**

- **Authentication** with DummyJSON: login and simulated registration (`POST /users/add`), validated with react-hook-form and zod. Each field gets a clear error message.
- **Secure session**: access token, refresh token and profile are stored in the **iOS Keychain / Android Keystore** with `react-native-keychain`, never in AsyncStorage.
  - On launch, the stored token is checked with `/auth/me` and refreshed through `/auth/refresh` if it has expired.
  - If there is no connection, the user stays signed in with the stored session.
  - Logout clears everything.
- **Navigation**:
  - A separate auth flow, bottom tabs (Explore, Favourites, Profile) and Home → Details → Note stacks.
  - All route params are typed.
  - The user's name and avatar appear in the header and on Profile.
- **Home**:
  - Country cards show the flag image, name, capital and continent, and currency.
  - Loading, error-with-retry and empty states, plus pull-to-refresh.
  - Debounced search and continent filter chips.
  - Two columns on tablets.
- **Details**: receives **only the country code** and loads its own data. Shows the flag, native name, capital, continent, currency, calling code, languages and regions, with a favourite toggle.
- **Favourites**: add or remove from Home, Details and the Favourites tab. Favourites persist across restarts (AsyncStorage) and work offline, because a snapshot of each country is saved.
- **Styling**: every colour, spacing, radius, typography and size value comes from `src/theme/tokens.ts`. Every icon is a **Feather** icon, every touch target is at least **48dp**, and layouts adapt to tablets and landscape.

**Twist: personal notes & photos.** See the [Twist section](#twist-personal-notes--photos).

**Bonus: dark mode.** Profile → Appearance offers Light, Dark or System. The choice is persisted and applied to the app and the navigation chrome.

---

## Setup

### Prerequisites

- Node.js ≥ 22.11 and npm
- JDK 17, Android Studio with an Android SDK (API 36) and an emulator or device
- For iOS (macOS only): Xcode 16+, CocoaPods

Follow the official [React Native environment setup](https://reactnative.dev/docs/set-up-your-environment) for the "React Native CLI" workflow.

### Install and run

```bash
git clone https://github.com/HIRUNIRASANGI/passport.git
cd passport
npm install

# Android
npm start            # Metro bundler, in one terminal
npm run android      # build and install, in another terminal

# iOS (macOS)
cd ios && bundle install && bundle exec pod install && cd ..
npm run ios
```

### Demo account

DummyJSON only accepts its own test users. On the login screen, tap **Use demo account**, or enter:

```
username: emilys
password: emilyspass
```

Registration calls DummyJSON's `POST /users/add`, which returns a new user but **does not store it**. After registering, the app returns to Login with a welcome message and asks you to sign in with the demo account.

### No API keys needed

None of the APIs need a key: DummyJSON, the Countries GraphQL API and flagcdn.com. The app runs straight after `npm install`.

### Useful scripts

| Command | What it does |
| --- | --- |
| `npm test` | Jest unit tests |
| `npm run test:coverage` | Jest with a coverage report |
| `npm run lint` | ESLint (`@react-native` config) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run validate` | typecheck + lint + tests |
| `npm run test:e2e` | Maestro E2E flow (needs a running device and the [Maestro CLI](https://maestro.mobile.dev)) |

---

## Technologies and where they are used

| Concern | Library | Where |
| --- | --- | --- |
| Language | TypeScript (strict, from `@react-native/typescript-config`) | everywhere |
| Navigation | `@react-navigation/native`, `native-stack`, `bottom-tabs` | `src/navigation/` |
| State | `@reduxjs/toolkit`, `react-redux` | `src/app/store.ts`, `features/*/…Slice.ts` |
| Server data | RTK Query (`createApi`) | `features/auth/api/authApi.ts`, `features/countries/api/countriesApi.ts` |
| GraphQL transport | custom RTK Query base query over `fetchBaseQuery` | `src/services/api/graphqlBaseQuery.ts` |
| Async side effects | `createAsyncThunk` + listener middleware | `features/auth/authThunks.ts`, `features/notes/notesThunks.ts`, `src/app/listeners.ts` |
| Secure token storage | `react-native-keychain` | `features/auth/services/sessionStorage.ts` |
| App data persistence | `@react-native-async-storage/async-storage` | `src/app/persistence.ts` + `listeners.ts` |
| Forms and validation | `react-hook-form`, `zod`, `@hookform/resolvers` | `features/auth/validation.ts`, `features/notes/validation.ts`, screens |
| Camera / gallery | `react-native-image-picker` + `PermissionsAndroid` | `features/notes/services/photoService.ts` |
| File storage for photos | `@dr.pogodin/react-native-fs` | `features/notes/services/photoService.ts` |
| Icons | `react-native-vector-icons/Feather` (only through `AppIcon`) | `src/components/AppIcon.tsx` |
| Safe areas | `react-native-safe-area-context` | `App.tsx`, `FormScreen` |
| Testing | Jest (+ Maestro flow) | `src/**/__tests__/`, `.maestro/` |

**APIs**

| API | Used for |
| --- | --- |
| [DummyJSON](https://dummyjson.com/docs/auth) | login, register (simulated), current user, token refresh |
| [Countries GraphQL API](https://countries.trevorblades.com) | country list and details |
| [flagcdn.com](https://flagcdn.com) | flag images by ISO code |

---

## Architecture overview

The code is organised **by feature**. Each feature folder holds its own API, state, components, screens and tests. Shared building blocks live outside the features.

```
src/
├── app/                    # wiring: store, typed hooks, persistence, bootstrap, root App
│   ├── App.tsx             # Provider → SafeArea → ThemeProvider → RootNavigator
│   ├── store.ts            # configureStore: reducers, RTK Query + listener middleware
│   ├── listeners.ts        # persists slices to AsyncStorage when they change
│   ├── persistence.ts      # AsyncStorage load/save (no secrets)
│   ├── bootstrap.ts        # start-up: hydrate saved data, then restore the session
│   └── actions.ts          # shared `app/hydrated` action
├── config/env.ts           # API base URLs
├── theme/                  # design tokens (light/dark), ThemeProvider, makeStyles
├── components/             # shared UI: Button, IconButton, TextField, Chip, StateViews…
├── hooks/                  # useDebouncedValue, useResponsiveColumns
├── services/api/           # graphqlBaseQuery, error-message helpers
├── navigation/             # typed param lists, Root/Auth/Tabs/stack navigators
└── features/
    ├── auth/               # authApi, authSlice, authThunks, sessionStorage (Keychain), validation, Login/Register
    ├── countries/          # countriesApi, types, utils, CountryCard/FlagImage/InfoTile, Home & Details
    ├── favourites/         # favouritesSlice, useFavouriteToggle, FavouriteButton, Favourites screen
    ├── notes/              # twist: notesSlice, thunks, listeners, photoService, NoteSection, NoteEditor
    ├── settings/           # settingsSlice (theme mode), ThemeModeSelector
    └── profile/            # Profile screen
```

**Layers stay separate:**

```
Screens / components  ──(hooks: useAppSelector, useXQuery, useXMutation)──▶  Redux store
        │                                                                    │
        │ dispatch(thunk)                                                    ├─ slices (pure reducers)
        ▼                                                                    ├─ RTK Query caches
   thunks / listeners ──▶ services (Keychain, AsyncStorage, file system,     └─ listener middleware
                                    image picker, HTTP via RTK Query)
```

- **Screens** never call `fetch`, AsyncStorage, the Keychain or the file system directly. They use hooks and dispatch thunks.
- **Reducers** are pure. Side effects such as file copies, Keychain writes and storage writes live in thunks, services and listeners.
- **Services** are small modules that wrap one native API each. They are mocked in tests.

**Navigation tree**

```
RootNavigator (switches on auth status; shows Splash while restoring)
├── Auth (native stack): Login · Register
└── Main (bottom tabs)
    ├── HomeTab (stack): Home → CountryDetails { code } → NoteEditor { code }
    ├── FavouritesTab (stack): Favourites → CountryDetails { code } → NoteEditor { code }
    └── ProfileTab: Profile (user info, appearance, sign out)
```

Param lists live in `src/navigation/types.ts`. The `ReactNavigation.RootParamList` global is declared there, so `useNavigation()` is typed everywhere.

---

## State management choice

**Redux Toolkit + RTK Query, with `createAsyncThunk` and the listener middleware for side effects.**

| Kind of state | Tool | Why |
| --- | --- | --- |
| Server data (countries, auth endpoints) | **RTK Query** | Built-in caching, loading/error flags, refetch and request de-duplication. Details screens reuse cached data, and pull-to-refresh is just `refetch()`. Hand-written thunks for this would mean re-implementing a cache. |
| Client state (auth session, favourites, notes, theme) | **RTK slices** | Simple, serialisable state with pure, unit-testable reducers. |
| Multi-step async work (save session to Keychain, restore or refresh a session, copy a photo then save a note) | **`createAsyncThunk`** | These flows call native services and chain several steps. Thunks keep that logic out of components and are easy to test with mocked services. |
| Cross-cutting reactions (write to AsyncStorage when a slice changes, delete a photo when a favourite is removed) | **Listener middleware** | Reducers stay pure and screens stay unaware of persistence. |

I chose RTK Query over plain thunks for the network layer because both APIs are read-heavy and benefit from caching. I chose thunks over Redux-Saga because the async flows are short and linear: sagas would add generator boilerplate without any real benefit here.

Persistence is a small listener (about 40 lines) rather than `redux-persist`. It saves only the `settings`, `favourites` and `notes` slices, each under its own versioned key. On start-up a single `app/hydrated` action restores them, and each slice checks the stored shape (`sanitiseFavourites`, `sanitiseNotes`, `isThemeMode`), so corrupt or old data can't crash the app.

---

## Twist: personal notes & photos

Users can attach a short note (up to 280 characters) and a photo to **any favourite**. Both persist across restarts, are shown on the Details screen, and can be edited or removed.

**How it works**

1. **Details → "Add note & photo"** opens `NoteEditorScreen` (route param: country code only). Non-favourites see a locked hint instead.
2. **Photo capture**
   - `photoService.takePhoto()` first requests the Android `CAMERA` runtime permission with a rationale.
   - Results are `granted`, `denied` or `blocked` (*never ask again*).
   - Then `react-native-image-picker`'s `launchCamera` opens the camera.
   - On iOS the system asks for permission itself, and a denial comes back as `errorCode: 'permission'`.
3. **Gallery**: `pickFromGallery()` uses the **system photo picker** (Android 13+ / iOS 14+), which needs no storage permission. A denial on older systems is still handled.
4. **Permission handling** (`toPhotoPickResult` maps the picker response to `picked`, `cancelled`, `permission-denied` or `error`):
   - **Denied**: an explanation, and the user can still write a note or choose a gallery photo.
   - **Blocked**: an alert with an **Open Settings** button (`Linking.openSettings()`).
   - **No camera**: a clear message.
5. **Validation**: a zod schema requires *a note or a photo* and enforces the 280-character limit. A live counter shows progress.
6. **Saving** is done by the `saveNote` thunk:
   - A newly picked photo is **copied from the picker's temporary cache into the app's documents folder**, because the OS can clear the cache.
   - Only the **file name** is stored: iOS changes the app container path on updates, so absolute paths would break.
   - The note is saved to `notesSlice`, which the listener persists to AsyncStorage.
   - A replaced photo file is deleted.
7. **Editing and removing**
   - The editor pre-fills the existing note.
   - The *Remove photo*, *Delete note* and Details *Remove* actions all confirm first.
   - An unsaved-changes guard (`usePreventRemove`) asks before discarding edits.
8. **Unfavouriting** a country that has a note asks for confirmation. `notesSlice` then drops the note (it reacts to `favouriteRemoved`), and a listener deletes the photo file so no orphaned images remain.
9. **Favourites cards** show a small note preview with a photo thumbnail.

Native configuration:

- Android: `CAMERA` permission and an optional `android.hardware.camera` feature in `AndroidManifest.xml`.
- iOS: `NSCameraUsageDescription` and `NSPhotoLibraryUsageDescription` in `Info.plist`.

---

## Testing

```bash
npm test          # 59 tests in 7 suites
npm run validate  # typecheck + lint + tests
```

| Suite | What it checks |
| --- | --- |
| `features/auth/__tests__/validation.test.ts` | Login and registration rules and their exact error messages (required fields, email, password strength, matching passwords, username characters, accented names) |
| `features/auth/__tests__/authThunks.test.ts` | Sign-in stores the session in the (mocked) Keychain. Restore checks the token with `/auth/me`, refreshes expired tokens, signs out on a rejected refresh and stays signed in offline. Sign-out clears everything. |
| `features/favourites/__tests__/favouritesSlice.test.ts` | Add (newest first, no duplicates), remove, hydrate, sanitising corrupt storage, memoised selectors |
| `features/notes/__tests__/notes.test.ts` | Note save, trim and cap; edit; remove; removal when unfavourited; hydrate; note validation; image-picker result mapping; file-extension and date helpers |
| `app/__tests__/persistence.test.ts` | The listener writes slices to AsyncStorage. A "restart" (fresh store + hydrate) restores favourites. Hydrating causes no write-back, and corrupt data is ignored. |
| `features/countries/__tests__/countryUtils.test.ts` | Accent-insensitive search by name, capital or code, continent filter, formatting helpers |
| `services/api/__tests__/errorMessage.test.ts` | User-facing messages for network, timeout, API, server and GraphQL errors |

Native modules (Keychain, AsyncStorage, file system, image picker) are replaced with in-memory fakes in `jest.setup.js`, and `fetch` is mocked per test.

**E2E**: `.maestro/login-and-favourite.yaml` covers the empty-form errors, demo login, search, Details and favouriting. It needs the Maestro CLI and a running device (`npm run test:e2e`).

---

## Key decisions

1. **Countries GraphQL API instead of REST Countries.** The suggested REST Countries v3.1 API has been shut down, and the new v5 needs a personal API key. Putting a key in a public repo is not safe, and asking every marker to sign up for a key could cause problems. The brief allows another free API in the same domain, so I used the keyless [Countries GraphQL API](https://countries.trevorblades.com), with flag images from [flagcdn.com](https://flagcdn.com). The downside is that it has no population or area data, so the app shows capital, currency, calling code, languages and regions instead.
2. **RTK Query for API calls.** RTK Query gives caching, loading and error states, and refetching without extra code. Because the API is GraphQL, I added a small `graphqlBaseQuery` that turns GraphQL errors into normal RTK Query errors. This means every screen handles errors the same way, and I did not need a separate GraphQL client such as Apollo.
3. **Thunks instead of Redux-Saga.** My async flows are short and run step by step, for example "save the session to the Keychain" or "copy the photo, then save the note". `createAsyncThunk` handles this simply. Sagas would add more code without a real benefit for an app of this size.
4. **The whole session is stored in the Keychain.** The brief does not allow tokens in AsyncStorage, so the access token, refresh token and user profile are saved together in the Keychain. I also keep the profile there so the user's name can still be shown if the app starts offline.
5. **The user stays signed in when offline.** When the app starts, it checks the saved token. If there is no internet, it keeps the saved session instead of logging the user out. If the token has expired, it tries to refresh it, and only clears the session if the refresh fails.
6. **Auth flow chosen by the root navigator.** `RootNavigator` shows either the Auth screens or the Main tabs depending on whether the user is signed in. This is the approach React Navigation recommends. A signed-out user cannot go back into the app, and logout needs no extra navigation code.
7. **The Details screen receives only the country code.** Details gets `{ code }` and loads its own data with `useGetCountryQuery(code)`. This keeps the route params small, lets the screen work from any entry point, and RTK Query can show cached data straight away.
8. **Favourites save a copy of the card data.** Each favourite keeps the fields needed for its card, so the Favourites tab works offline and does not need extra API calls.
9. **Notes belong to favourites, and photos are copied.** A note can only be added to a favourite. If the user removes the favourite, the app asks first and then deletes the note and photo, so no hidden data or unused files are left. A picked photo is copied from the picker's temporary folder into the app's own folder, because the system can clear the temporary folder. Only the file name is saved, because the full path can change on iOS after an update.
10. **My own small persistence code instead of redux-persist.** A short listener saves only the settings, favourites and notes slices to AsyncStorage when they change. When the app starts, each slice checks the saved data, so old or broken data cannot crash the app.
11. **One design system.** All colours, spacing and font sizes are in `src/theme/tokens.ts`, all icons go through one `AppIcon` component using Feather, and touch targets are at least 48dp. This keeps the design consistent and makes the dark mode bonus easy to support.
12. **React Native 0.84 instead of the newest 0.89.** Version 0.89 was only two days old when I started. 0.84 was the newest version that all the native libraries I needed (Keychain, image picker, file system) supported reliably.

---

## AI usage

AI tools were used in this project. What they were used for, and what I checked and changed myself, is described in [AI_USAGE.md](AI_USAGE.md).

---

## Known limitations

- DummyJSON does not store registered users, so only its seeded accounts can sign in.
- Favourites and notes are stored per device, not per user account: they stay after logout. For a real multi-user app I would namespace the storage keys by user ID.
- The iOS project is configured (Info.plist permissions, fonts) but was developed and tested on Android. Run `pod install` before building for iOS.
