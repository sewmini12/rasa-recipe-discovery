# Rasa – Recipe Discovery App

**Rasa** is an offline-first mobile recipe discovery application built with React Native, Expo SDK 58, TypeScript, Redux Toolkit, and React Navigation. It combines a warm editorial design system using Lora and DM Sans typography with live recipe discovery from **TheMealDB**, authentication through **DummyJSON**, and reliable local caching so previously loaded recipes and saved favourites remain accessible without an internet connection.

## Features

### Authentication & Session Persistence
- Welcome onboarding, login, and registration screens.
- Username and password authentication using DummyJSON (`POST /auth/login`).
- Form validation using React Hook Form and Zod.
- Secure JWT storage using Expo SecureStore. Authentication tokens are never stored in AsyncStorage.
- Automatic session restoration when the application starts.
- Protected navigation based on Redux authentication state.
- Simulated registration through DummyJSON (`POST /users/add`).
- Demonstration password-recovery flow.

### Recipe Discovery
- Discover featured recipes and recommended recipes using TheMealDB.
- Recipe cards with images, descriptions, and category information.
- Quick category selection and pull-to-refresh.
- Favourite toggling directly from recipe cards.
- Loading, error, empty, offline, and back-online states.

### Explore, Search & Filtering
- Browse available recipe categories and cuisines.
- Search recipes using keywords.
- Filter recipes by category or cuisine.
- Empty state when no matching recipes are available.
- Dedicated search results and filtering screens.

### Recipe Details & Cooking Mode
- Recipe details are loaded independently using the recipe ID.
- Displays recipe images, cuisine, category, ingredients, measurements, and cooking instructions.
- Step-by-step Cooking Mode with progress tracking.
- Previous and Next controls.
- Completion state when all cooking steps are finished.

### Saved Favourites
- Add and remove favourite recipes.
- Favourite state is synchronized across the application.
- Full favourite recipe information is persisted locally.
- Favourites remain accessible without an internet connection.
- Supports local category filtering and undo after removal.

### Offline-First Experience – Assigned Twist
Rasa is designed to remain useful even when the device loses internet connectivity.

- Previously loaded recipe lists are cached locally and restored when the application starts.
- Saved favourites are persisted independently of the recipe feed.
- Previously opened recipe details are cached, allowing users to revisit them offline.
- An offline banner appears when the device loses connectivity.
- Cached recipes and saved favourites remain accessible without an internet connection.
- When connectivity is restored, the application automatically refreshes the Discover feed.
- The reconnection process does not interrupt an active Cooking Mode session.

### Reanimated Interaction – Bonus Feature
- Implemented a smooth animated favourite button using React Native Reanimated.
- Uses spring-based scaling, colour transitions, and a visual halo effect.
- Redux remains the single source of truth for favourite state.
- The animation enhances interaction without changing the underlying state-management logic.

### Profile & Logout
- Displays authenticated user information.
- Shows saved favourite and cached recipe counts.
- Logout securely clears authentication tokens and the cached user profile.
- Saved favourites and cached recipes remain stored locally.

---

## Screenshots

The following screenshots were captured from the application running on an iPhone using Expo Go.

### Login

![Login Screen](./screenshots/login.jpeg)

### Home – Recipe Discovery

![Home Screen](./screenshots/home.jpeg)

### Recipe Details

![Recipe Details](./screenshots/recipe-details.jpeg)

### Favourites

![Favourites Screen](./screenshots/favourites.jpeg)

### My Twist – Offline-First Experience

The application displays an offline banner while keeping previously loaded recipes accessible without an internet connection.

![Offline-First Experience](./screenshots/offline-first.jpeg)

---

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Framework | React Native 0.88.1 + Expo SDK 58.1.1 | Cross-platform mobile development |
| Language | TypeScript | Static typing and maintainable code |
| State Management | Redux Toolkit + React Redux | Centralized application state |
| Navigation | React Navigation v7 | Authentication flow, bottom tabs, and stack navigation |
| Forms | React Hook Form | Form handling |
| Validation | Zod | Input and API response validation |
| Authentication | DummyJSON | User authentication |
| Secure Storage | Expo SecureStore | Secure JWT token persistence |
| Local Storage | AsyncStorage | Recipe caching and favourite persistence |
| Connectivity | NetInfo | Network status monitoring |
| API | TheMealDB | Recipe discovery and details |
| Animation | React Native Reanimated | Animated favourite interaction |
| Typography | Lora + DM Sans | Application typography |
| Icons | Expo Vector Icons (Feather) | Consistent application icons |
| Testing | Jest + jest-expo | Unit and integration testing |
| Code Quality | ESLint + TypeScript | Static analysis and code quality |

---

## Architecture

Rasa follows a feature-based modular architecture that separates UI components, application state, API communication, and device storage.

```text
rasa-recipe-discovery/
├── App.tsx
├── app.json
├── package.json
├── jest.config.js
├── eslint.config.js
├── src/
│   ├── __tests__/
│   │   ├── authSchemas.test.ts
│   │   ├── recipes.mapper.test.ts
│   │   ├── storage.offline.test.ts
│   │   └── redux.store.test.ts
│   │
│   ├── api/
│   │   ├── client/
│   │   ├── auth/
│   │   └── recipes/
│   │
│   ├── components/
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── recipes/
│   │   ├── favourites/
│   │   └── connectivity/
│   │
│   ├── hooks/
│   ├── navigation/
│   ├── screens/
│   │   ├── auth/
│   │   ├── discover/
│   │   ├── explore/
│   │   ├── recipe-details/
│   │   ├── saved/
│   │   └── profile/
│   │
│   ├── services/
│   │   ├── storage/
│   │   └── network/
│   │
│   ├── store/
│   ├── theme/
│   ├── types/
│   └── utils/
│
├── assets/
├── screenshots/
├── README.md
└── AI_USAGE.md
```

### Architecture Responsibilities

- **API Layer:** Handles HTTP communication with DummyJSON and TheMealDB.
- **Features:** Contains Redux slices, asynchronous thunks, selectors, and domain-specific logic.
- **Components:** Provides reusable UI components.
- **Screens:** Contains application screens organized by feature.
- **Services:** Handles secure storage, local caching, and network monitoring.
- **Navigation:** Manages authentication navigation, bottom tabs, and recipe detail navigation.
- **Theme:** Centralizes colours, typography, spacing, border radius, and shadows.
- **Tests:** Contains automated unit and integration tests.

---

## State Management & Key Decisions

Rasa uses **Redux Toolkit** with `createAsyncThunk` for asynchronous operations. The application uses a centralized typed Redux store with four feature slices: `auth`, `recipes`, `favourites`, and `connectivity`.

### Why Redux Toolkit?

Redux Toolkit was selected because multiple screens need access to shared application state. For example, when a user saves a recipe from the Details screen, the updated favourite information must also be reflected in Discover, Search Results, Saved, and Profile.

Keeping this state centralized makes updates predictable, reduces prop drilling, and separates application logic from UI components.

### Why createAsyncThunk?

The application communicates with two different APIs: DummyJSON for authentication and TheMealDB for recipe information.

`createAsyncThunk` was selected because the application requires custom asynchronous workflows, including secure token handling, offline cache recovery, error handling, and automatic refresh after network reconnection.

It also provides `pending`, `fulfilled`, and `rejected` action states, making asynchronous state management easier to organize.

### Main Redux Slices

| Slice | Responsibility |
|---|---|
| `auth` | Authentication, user information, session restoration, and logout |
| `recipes` | Discover feed, recipe details, search, categories, and filters |
| `favourites` | Saving, removing, and restoring favourite recipes |
| `connectivity` | Network status, offline detection, and reconnection handling |

### Key Decisions

1. **Secure authentication storage:** Authentication tokens are stored using Expo SecureStore instead of AsyncStorage because tokens are sensitive information.
2. **Separate recipe and favourite persistence:** Cached recipe data and saved favourites use separate storage keys so refreshing the recipe feed does not remove saved items.
3. **Offline-first architecture:** Previously loaded recipes and favourites are persisted locally so users can continue using important application features without internet access.
4. **Centralized state management:** Redux Toolkit keeps authentication, recipe, favourite, and connectivity state consistent across multiple screens.
5. **Feature-based structure:** Screens, state management, API logic, and reusable components are separated to improve maintainability and testing.

---

## Offline-First Design

Offline functionality is a central part of Rasa and implements the application's assigned twist.

| Data | Storage | Behaviour |
|---|---|---|
| Access and refresh tokens | Expo SecureStore | Securely persisted and cleared during logout |
| User profile | AsyncStorage | Supports offline profile continuity |
| Last loaded Discover feed | AsyncStorage | Restored on startup and preserved when refresh fails |
| Recipe details | AsyncStorage | LRU cache containing up to 30 full recipes |
| Saved favourites | AsyncStorage | Independently persisted full favourite records |

### Offline Behaviour

1. NetInfo monitors the device's network connectivity.
2. When the device goes offline, the application updates its connectivity state.
3. The OfflineBanner appears across the main application screens.
4. Previously cached recipes and saved favourites remain available.
5. Previously opened recipe details can be accessed from the local cache.
6. When connectivity returns, the application displays a back-online message and automatically refreshes the Discover feed.

The application also handles unavailable uncached recipe details with an appropriate fallback state rather than pretending that all online content is available offline.

---

## Installation and Setup

### Prerequisites

- Node.js (LTS recommended)
- npm
- Expo Go on an iOS or Android device, or an appropriate emulator

### Clone the Repository

```bash
git clone https://github.com/sewmini12/rasa-recipe-discovery.git

cd rasa-recipe-discovery
```

### Install Dependencies

```bash
npm ci
```

### Start the Development Server

```bash
npm start
```

Scan the displayed QR code using Expo Go to open the application on your device.

You can also launch the application using the available platform commands:

```bash
npm run android
```

```bash
npm run ios
```

---

## API Integration

### TheMealDB

Base URL: `https://www.themealdb.com/api/json/v1/1`

| Endpoint | Purpose |
|---|---|
| `GET /search.php?s=` | Load Discover recipes |
| `GET /search.php?s={query}` | Search recipes |
| `GET /filter.php?c={category}` | Filter by category |
| `GET /filter.php?a={area}` | Filter by cuisine |
| `GET /lookup.php?i={id}` | Load full recipe details |
| `GET /list.php?c=list` | Retrieve recipe categories |
| `GET /list.php?a=list` | Retrieve available cuisines |

### DummyJSON

Base URL: `https://dummyjson.com`

| Endpoint | Purpose |
|---|---|
| `POST /auth/login` | Authenticate an existing user |
| `GET /auth/me` | Validate the active session |
| `POST /auth/refresh` | Refresh authentication tokens |
| `POST /users/add` | Simulated user registration |

**Registration limitation:** DummyJSON simulates the registration response but does not permanently save newly created users. Therefore, a newly registered account cannot subsequently be used for normal login through DummyJSON.

---

## Testing

Rasa includes **4 Jest test suites with 31 passing tests**. Tests use mocked dependencies and do not require live external API requests.

| Test Suite | Coverage |
|---|---|
| `authSchemas.test.ts` | Login, registration, password confirmation, and reset-password validation |
| `recipes.mapper.test.ts` | API response mapping, ingredient extraction, metadata formatting, and instruction parsing |
| `storage.offline.test.ts` | Local storage, favourite persistence, corrupted JSON handling, and secure token storage boundaries |
| `redux.store.test.ts` | Authentication, favourites, connectivity, and offline recipe-cache behaviour |

### Verification Commands

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate test coverage
npm run test:coverage

# Run ESLint
npm run lint

# Run TypeScript type checking
npm run typecheck
```

### Test Coverage

The project has achieved the following verified results:

- 31 passing tests.
- 4 passing test suites.
- ESLint: 0 errors and 0 warnings.
- TypeScript: 0 errors.
- Overall statement coverage: 26.27%.

The overall coverage percentage includes UI screens, navigation, and other application files that are not yet covered by automated tests.

---

## Known Limitations

1. **Simulated Registration:** DummyJSON does not permanently persist newly registered users.
2. **Demonstration Password Recovery:** Password recovery is a UI demonstration and does not send actual reset emails.
3. **TheMealDB Metadata:** The free API does not provide all recipe information, such as nutrition facts, preparation time, and difficulty.
4. **Offline Images:** Recipe information is cached locally, but image files are not independently downloaded into a persistent offline image cache.
5. **Automated UI Testing:** Current tests focus on validation, data mapping, storage, and Redux logic. Dedicated interactive component tests are future improvements.

---

## Future Improvements

- Add React Native Testing Library component tests.
- Introduce a persistent backend for real user registration and password recovery.
- Add persistent offline image caching.
- Introduce cloud synchronization for user favourites.
- Expand automated end-to-end testing.

---

## AI Usage

AI tools supported the planning, implementation, debugging, and documentation process. The developer reviewed, modified, tested, and approved the final implementation.

Further details, including the AI tools used and examples of developer corrections, are documented in [AI_USAGE.md](./AI_USAGE.md).

---

## Author and License

- **Author:** Sewmini kavindya
- **Repository:** [Rasa – Recipe Discovery App](https://github.com/sewmini12/rasa-recipe-discovery)
- **License:** MIT License ([LICENSE](./LICENSE))