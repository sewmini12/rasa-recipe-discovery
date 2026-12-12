# Rasa – Recipe Discovery App

**Rasa** is an offline-first mobile recipe discovery application built with React Native, Expo SDK 58, TypeScript, Redux Toolkit, and React Navigation. It pairs a warm editorial design system (*Lora* serif display typography + *DM Sans* UI typography on a flat cream palette) with live recipe discovery from **TheMealDB**, token-based authentication via **DummyJSON**, and resilient local caching so saved favourites and recently viewed recipes remain accessible without an internet connection.

---

## Features

- **Authentication & Session Persistence**
  - Welcome onboarding screen (`WelcomeScreen`) and username/password login (`LoginScreen`) authenticated against DummyJSON (`POST /auth/login`).
  - Form validation using React Hook Form + Zod (`loginSchema`, `registerSchema`, `resetPasswordSchema`).
  - Secure JWT storage (`accessToken`, `refreshToken`) using **Expo SecureStore** (never stored in AsyncStorage).
  - Automatic session restoration on launch (`GET /auth/me` with `POST /auth/refresh` fallback on 401, and offline display-profile continuity when a SecureStore token exists).
  - Protected root navigation (`RootNavigator`) that automatically switches between `AuthNavigator` and `MainStackNavigator` based on Redux auth state.
  - Simulated registration flow (`RegisterScreen` via `POST /users/add`) and demonstration password-recovery flow (`ResetPasswordScreen` → `CheckEmailScreen`), both transparently documented as demo/simulated flows.
- **Recipe Discovery (`DiscoverScreen`)**
  - Live featured recipe card and weeknight recipe list fetched from TheMealDB (`GET /search.php?s=`).
  - Quick category chips, pull-to-refresh, inline favourite toggling, and dedicated offline / back-online states.
- **Explore, Search & Filtering (`ExploreScreen`, `SearchResultsScreen`, `FilterRecipesScreen`)**
  - Browse real TheMealDB cuisines (areas) and categories (`GET /list.php?a=list`, `GET /list.php?c=list`).
  - Keyword search (`GET /search.php?s={query}`) with empty-results view (`Nothing simmering.`) and quick suggestion chips.
  - Filter recipes by Category (`GET /filter.php?c={category}`) or Cuisine (`GET /filter.php?a={area}`) with apply and reset actions.
- **Recipe Details & Cooking Mode (`RecipeDetailsScreen`, `CookingModeScreen`)**
  - Independent recipe detail loading by `{ recipeId }` (`GET /lookup.php?i={id}`) with instant cached rendering when available.
  - Displays recipe photography, cuisine, category, ingredient count, tags, full ingredient + measurement rows, and parsed numbered instructions.
  - Step-by-step Cooking Mode with segmented/continuous progress bar, Previous/Next controls, and a `Ready to serve` completion view — immune to background connectivity refreshes.
- **Saved Favourites (`SavedScreen`)**
  - Persists full `FavouriteRecipe` records (including ingredients and steps) in AsyncStorage independently of the recently loaded recipe cache.
  - Supports offline viewing, local category filtering, removal with inline **Undo**, and an editorial empty state.
- **Profile & Logout (`ProfileScreen`)**
  - Displays authenticated user details (`firstName`, `lastName`, `email`, `@username`) and live counts of saved favourites and cached recipes on the device.
  - Logout clears Expo SecureStore tokens and cached user profile while preserving saved favourites and cached recipes.

---

## Screenshots

> Add actual device/emulator screenshots below after running manual Android QA:

| Welcome & Login | Discover (Online / Offline) | Explore & Search |
| --- | --- | --- |
| *Screenshot placeholder — `01 · Welcome` / `02 · Log in`* | *Screenshot placeholder — `06 · Discover` / `18 · Discover · Offline`* | *Screenshot placeholder — `07 · Explore` / `08 · Search results`* |

| Recipe Details | Cooking Mode | Saved & Profile |
| --- | --- | --- |
| *Screenshot placeholder — `11 · Recipe details`* | *Screenshot placeholder — `13 · Cooking Mode`* | *Screenshot placeholder — `16 · Saved` / `21 · Profile`* |

---

## Technology Stack

| Layer | Technology | Role |
| --- | --- | --- |
| Framework | React Native `0.88.1` + Expo SDK `58.1.1` | Cross-platform mobile runtime and tooling |
| Language | TypeScript `~6.0.3` (`strict: true`) | End-to-end static typing |
| State Management | Redux Toolkit `^2.16.0` + React Redux `^9.3.1` | Feature slices, async thunks, memoized selectors |
| Navigation | React Navigation `v7` (Native Stack + Bottom Tabs) | Auth-gated root flow, 4-tab bar, and recipe stack |
| Forms & Validation | React Hook Form `^7.92.0` + Zod `^4.6.7` | Typed form handling and schema validation |
| Secure Storage | `expo-secure-store` `~58.0.3` | Encrypted keychain/keystore storage for JWT tokens |
| Local Cache | `@react-native-async-storage/async-storage` `2.2.0` | Non-sensitive recipe cache and favourite persistence |
| Connectivity | `@react-native-community/netinfo` `12.0.1` | Live network detection and reconnection sync |
| Typography & Icons | `expo-font`, `@expo-google-fonts/lora`, `@expo-google-fonts/dm-sans`, `@expo/vector-icons` (`Feather`) | Editorial fonts and consistent 24px outline icons |
| Testing & Linting | Jest `~30.5.2`, `jest-expo` `~58.0.16`, ESLint `^9.39.5`, `eslint-config-expo` `~58.0.4` | Automated unit/integration tests and static linting |

---

## Architecture

Rasa follows a **feature-based modular architecture** separating UI components, domain state, API clients, and device storage adapters:

```text
rasa-recipe-discovery/
├── App.tsx                       # Font loading, SafeAreaProvider, Redux Provider, bootstrap
├── eslint.config.js              # Expo SDK 58 flat ESLint configuration
├── jest.config.js                # jest-expo test & coverage configuration
├── src/
│   ├── __tests__/                # Automated Jest test suites (4 suites, 31 tests)
│   ├── api/
│   │   ├── client/               # Typed fetch HTTP client (timeout + normalized ApiError)
│   │   ├── auth/                 # DummyJSON auth API client with Zod response checks
│   │   └── recipes/              # TheMealDB API client & DTO-to-domain mappers
│   ├── components/               # Reusable Figma UI components (buttons, inputs, cards, chips, banner, tab bar, icon wrapper)
│   ├── features/
│   │   ├── auth/                 # authSlice, authThunks, authSelectors, Zod authSchemas
│   │   ├── recipes/              # recipesSlice, recipesThunks, recipesSelectors
│   │   ├── favourites/           # favouritesSlice, favouritesThunks, favouritesSelectors
│   │   └── connectivity/         # connectivitySlice, singleton NetInfo monitoring thunk, selectors
│   ├── hooks/                    # useAppBootstrap (one-time startup hydration & cleanup)
│   ├── navigation/               # RootNavigator, AuthNavigator, MainTabNavigator, stacks/MainStackNavigator, types
│   ├── screens/
│   │   ├── auth/                 # Welcome, Login, Register, ResetPassword, CheckEmail
│   │   ├── discover/             # DiscoverScreen (online, offline, back-online states)
│   │   ├── explore/              # ExploreScreen, SearchResultsScreen, FilterRecipesScreen
│   │   ├── recipe-details/       # RecipeDetailsScreen & CookingModeScreen
│   │   ├── saved/                # SavedScreen (populated, empty, undo toast)
│   │   └── profile/              # ProfileScreen (account summary, offline counts, logout)
│   ├── services/
│   │   ├── storage/              # secureAuthStorage (SecureStore) & asyncCacheStorage (AsyncStorage)
│   │   └── network/              # networkMonitor (NetInfo wrapper)
│   ├── store/                    # Redux store configuration & typed hooks (useAppDispatch, useAppSelector)
│   ├── theme/                    # Design tokens (colors, typography, spacing, radius, shadows)
│   ├── types/                    # Shared strict TypeScript domain & DTO interfaces
│   └── utils/                    # Storage key constants & recipe formatting/step-parsing helpers
```

---

## State Management & Key Decisions

Rasa uses **Redux Toolkit** with **`createAsyncThunk`** configured in a single typed store (`src/store/index.ts`). All screens access state and dispatch actions through typed hooks (`useAppSelector` and `useAppDispatch` in `src/store/hooks.ts`).

### Why Redux Toolkit?
- **Shared cross-screen state:** Authentication status, loaded recipes, saved favourites, and live network connectivity are read and updated across 13 screens (for example, toggling a favourite on `RecipeDetailsScreen` immediately updates `DiscoverScreen`, `SearchResultsScreen`, `SavedScreen`, and `ProfileScreen`).
- **Predictable updates:** Centralizing state transitions in Redux reducers prevents inconsistent UI states between tabs and avoids deeply nested prop drilling or Context re-render cascades.
- **Modular feature slices:** Splitting the store into feature-focused slices (`auth`, `recipes`, `favourites`, `connectivity`) keeps domain logic, thunks, and selectors organized and maintainable.

### Why `createAsyncThunk`?
- **Two distinct APIs with custom persistence:** Rasa coordinates DummyJSON authentication endpoints (paired with **Expo SecureStore** for JWTs) alongside TheMealDB recipe endpoints (paired with **AsyncStorage** for offline caches and favourites).
- **Custom offline-first orchestration:** Thunks give direct, explicit control over reading AsyncStorage fallbacks when offline, preserving previously cached recipes when an online refresh fails, and triggering a silent background Discover refresh when NetInfo detects reconnection.
- **Comparison with alternatives:** While RTK Query and Redux-Saga can also support caching and side effects, RTK Query is primarily designed around server-cache synchronization with normalized endpoint caches, and Redux-Saga introduces generator-based boilerplate that is heavier than needed for this project's scope. `createAsyncThunk` keeps the async logic straightforward, strictly typed in TypeScript, and easy to trace alongside custom SecureStore and AsyncStorage adapters.

### Redux Slices

| Slice | Responsibilities & Key State | Screen Access |
| --- | --- | --- |
| **`auth`** | Manages `user`, `isAuthenticated`, `isRestoring`, `loginStatus`, `registerStatus`, `lastRegisteredUser`, and `error`. Handles login, simulated registration, startup session restoration, token refresh, and logout. | `RootNavigator` (protected route gate), `LoginScreen`, `RegisterScreen`, `DiscoverScreen`, `ProfileScreen` |
| **`recipes`** | Stores `discoverItems`, `lastSyncedAt`, `isFromCache`, `searchQuery`, `searchResults`, active category/area filters, `detailsById` (keyed by recipe ID), `categories`, and `areas`, each with dedicated loading and error fields. | `DiscoverScreen`, `ExploreScreen`, `SearchResultsScreen`, `FilterRecipesScreen`, `RecipeDetailsScreen`, `CookingModeScreen`, `ProfileScreen` |
| **`favourites`** | Stores persisted saved recipes (`byId`, `ids` ordered newest-first by `savedAt`, `hydrated`, and `lastRemoved` for inline undo). | `DiscoverScreen`, `SearchResultsScreen`, `RecipeDetailsScreen`, `CookingModeScreen`, `SavedScreen`, `ProfileScreen` |
| **`connectivity`** | Tracks live NetInfo status (`isConnected`, `isInternetReachable`, `isOnline`, `initialized`, `wasOffline`, `showBackOnlineBanner`, `lastChangedAt`). | All main screens (for `OfflineBanner` and offline controls) plus recipe/network thunks |

Derived list selectors (`selectWeeknightRecipes` and `selectFavouritesList`) are memoized using `createSelector` so repeated selector calls with unchanged inputs return stable array references and avoid unnecessary re-renders.

### Asynchronous State Handling
- **Lifecycle states:** Each `createAsyncThunk` dispatches `pending`, `fulfilled`, and `rejected` actions handled in slice `extraReducers`, updating `LoadingStatus` (`idle` | `loading` | `succeeded` | `failed`) and preserving cached items when a refresh fails.
- **Error propagation:** Thunks catch network, timeout, and API errors, normalize them via `getErrorMessage`, and return user-facing messages through `rejectWithValue` without exposing tokens or passwords.
- **Duplicate-request prevention:** `loadDiscoverRecipes`, `loadRecipeDetail`, and `loadRecipeTaxonomy` use `createAsyncThunk`'s `condition` option to skip redundant concurrent fetches unless `force: true` is explicitly passed, and `startNetworkMonitoring` uses a module-level singleton guard to avoid duplicate NetInfo listeners.

---

## Offline-First Design

| Data Category | Storage | Live vs. Cached Behaviour |
| --- | --- | --- |
| JWT Tokens (`accessToken`, `refreshToken`) | **Expo SecureStore** | Never written to AsyncStorage. Cleared on logout or failed token refresh. |
| Non-sensitive User Profile | AsyncStorage (`@rasa/auth_user_profile`) | Used on offline cold start when a valid SecureStore token exists. |
| Last Loaded Discover Feed | AsyncStorage (`@rasa/cached_recipe_list`) | Hydrated on startup; updated only on successful API fetch; **preserved if an API request fails**. |
| Opened Recipe Details | AsyncStorage (`@rasa/cached_recipe_details`) | LRU-bounded cache (up to 30 full recipes) allowing offline reading and Cooking Mode. |
| Saved Favourites | AsyncStorage (`@rasa/favourite_recipes`) | Full `FavouriteRecipe` records persisted independently; removing a favourite does not erase the recently loaded cache. |

- **Connectivity Monitoring:** `startNetworkMonitoring` registers a single NetInfo listener (guarded by a module-level singleton to prevent duplicates).
- **When Offline:** `OfflineBanner` appears on Discover, Explore, Search, Recipe Details, Cooking Mode, Saved, and Profile. Live search/filtering is honestly disabled while cached recipes and favourites remain readable and cookable. Opening an uncached recipe offline displays the `Not in your kitchen just yet.` fallback state.
- **When Reconnected:** `connectivitySlice` displays the `"Back online. Fresh ideas are ready."` banner and dispatches a single silent `loadDiscoverRecipes({ silent: true })` refresh without interrupting active Cooking Mode progress.

---

## Installation and Setup

### Prerequisites
- Node.js (LTS recommended) and npm
- Expo Go app on an Android device or an Android Emulator

### Commands

```bash
# 1. Clone the repository
git clone https://github.com/sewmini12/rasa-recipe-discovery.git
cd rasa-recipe-discovery/rasa-recipe-discovery

# 2. Install dependencies
npm install

# 3. Start the Expo development server
npm start

# 4. Launch directly on Android
npm run android
```

### Quality & Verification Scripts

```bash
# Run automated Jest test suite
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage

# Run ESLint across the project
npm run lint

# Run strict TypeScript typecheck
npm run typecheck
```

---

## API Integration

### TheMealDB (`https://www.themealdb.com/api/json/v1/1`)
- `GET /search.php?s=` — Initial Discover feed (populates summaries and warms offline detail cache).
- `GET /search.php?s={query}` — Keyword recipe search.
- `GET /filter.php?c={category}` — Category filtering.
- `GET /filter.php?a={area}` — Cuisine/area filtering.
- `GET /lookup.php?i={id}` — Independent full recipe lookup by ID.
- `GET /list.php?c=list` & `GET /list.php?a=list` — Category and cuisine lists.

### DummyJSON (`https://dummyjson.com`)
- `POST /auth/login` — Authenticates using a DummyJSON `username` and `password`, returning `accessToken` and `refreshToken`.
- `GET /auth/me` — Validates the active Bearer token and returns the user profile.
- `POST /auth/refresh` — Refreshes expired tokens.
- `POST /users/add` — **Simulated registration only.** Per DummyJSON's documented behaviour, `POST /users/add` returns a simulated created user object without persisting credentials on the server; newly registered accounts cannot subsequently log in via `POST /auth/login`.

**Obtaining Test Credentials:** No credentials are committed to this repository. To test live login, retrieve any active sample user (`username` and `password`) from the public DummyJSON documentation at <https://dummyjson.com/users>.

---

## Testing

Rasa includes **4 Jest test suites** with **31 passing tests** (zero live external network calls):

| Test Suite | Focus |
| --- | --- |
| `src/__tests__/authSchemas.test.ts` | Login, registration, password confirmation, and reset-password Zod validation |
| `src/__tests__/recipes.mapper.test.ts` | TheMealDB DTO mapping, optional/malformed fields, ingredient extraction, metadata formatting, step parsing |
| `src/__tests__/storage.offline.test.ts` | AsyncStorage caching, corrupted JSON resilience, favourite persistence, SecureStore-only token boundary |
| `src/__tests__/redux.store.test.ts` | Redux store integration across auth, favourites, connectivity, and offline recipe cache preservation |

### Verified Coverage (`npm run test:coverage`)
- **Targeted Business Logic:** `authSchemas.ts` (**100%**), `formatRecipeMeta.ts` & `storageKeys.ts` (**100%**), `mealDbMapper.ts` (**97.82%** statements), `services/storage/` (**62.65%** statements).
- **Overall Project Coverage (all `src/` files):** **26.27%** statements, **10.49%** branches, **19.73%** functions (React Native UI screens, components, navigation, `httpClient.ts`, and `networkMonitor.ts` are currently untested by automated UI tests).

---

## Known Limitations

1. **DummyJSON Simulated Registration:** `POST /users/add` does not persist accounts for login; authentication requires valid DummyJSON sample user credentials.
2. **Demonstration Password Recovery:** DummyJSON has no password-reset email endpoint, so `ResetPasswordScreen` → `CheckEmailScreen` operates as an honest UI demonstration without sending emails.
3. **TheMealDB Metadata & Filtering:** TheMealDB's free API does not provide prep/cook time, difficulty, servings, nutrition facts, or combined category+cuisine server-side intersection; the UI displays only real API fields and applies one filter dimension at a time.
4. **Automated UI Test Coverage:** Unit/integration tests cover validation, mappers, storage boundaries, and Redux state; interactive UI component tests are not yet implemented.

---

## Future Improvements

- Add React Native Testing Library (`@testing-library/react-native`) tests for screens and interactive components.
- Connect a persistent backend (e.g., Supabase or Firebase) to support real account registration, password-reset emails, and cloud-synced favourites.
- Add offline image file caching (`expo-file-system`) so food photography renders reliably even after OS image cache eviction.
- Switch `@expo-google-fonts/*` imports to per-weight subpath imports to reduce Android bundle size.

---

## Author and License

- **Repository:** <https://github.com/sewmini12/rasa-recipe-discovery>
- **Author:** *Add student name / ID here prior to final submission.*
- **License:** MIT License (see [LICENSE](./LICENSE), inherited from the Expo project template).
