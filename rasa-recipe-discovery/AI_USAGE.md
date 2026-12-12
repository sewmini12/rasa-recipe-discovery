# AI Usage Disclosure — Rasa Recipe Discovery App

This document transparently discloses how AI tools were used during the development of the **Rasa – Recipe Discovery App**.

---

## 1. AI Tools Used

- **ChatGPT:** Assignment planning, architecture discussions, breaking work into structured phases, preparing prompts for Antigravity, code review, debugging discussions, and QA planning.
- **Antigravity (Google DeepMind coding assistant):** Code implementation, project analysis, debugging, automated test creation, static verification, and documentation assistance.
- **Figma MCP Server:** Inspecting the project's Figma design file (`LZF0mEySBplLVojF1sBLJq`), extracting exact design tokens, and referencing UI components and screen layouts.

---

## 2. How AI Assisted Across Development Phases

### Planning & Architecture (Phases 1, 2, 3A)
- Inspected the Figma Foundations board (`2:90`) and 36 mobile screens via the Figma MCP Server to extract exact colour variables, typography styles, spacing, border radii, icon specifications, and component dimensions into a structured design-system report.
- Drafted the Phase 2 reusable component architecture plan and the Phase 3A application architecture plan (feature-based Redux Toolkit layout, React Navigation hierarchy, SecureStore vs. AsyncStorage boundaries, and offline-first caching strategy) for developer review and approval before implementation.

### UI Implementation & Reusable Components (Phases 1–2, 4A–5D, 6E)
- Generated modular theme token files under `src/theme/` and reusable UI components under `src/components/` (`AppButton`, `AppInput`, `SearchBar`, `CategoryChip`, `RecipeCard`, `FeaturedRecipeCard`, `FavouriteButton`, `OfflineBanner`, `AppTabBar`, `AppIcon`, `resolveTextStyle`).
- Implemented the authentication screens (`WelcomeScreen`, `LoginScreen`, `RegisterScreen`, `ResetPasswordScreen`, `CheckEmailScreen`) and main application screens (`DiscoverScreen`, `ExploreScreen`, `SearchResultsScreen`, `FilterRecipesScreen`, `RecipeDetailsScreen`, `CookingModeScreen`, `SavedScreen`, `ProfileScreen`) aligned with the inspected Figma frames and real TheMealDB / DummyJSON APIs.
- Added a React Native Reanimated spring-and-halo interaction to `FavouriteButton` (`src/components/buttons/FavouriteButton.tsx`) while keeping Redux as the single source of truth for favourite state.

### Debugging, Quality Assurance & Post-Testing Fixes (Phase 6A & iPhone QA)
- Configured Expo SDK 58–compatible ESLint (`eslint` + `eslint-config-expo/flat`) and resolved `react-hooks/set-state-in-effect` warnings by refactoring to derived state rather than suppressing rules.
- Audited storage boundaries to verify authentication tokens are persisted exclusively in Expo SecureStore and never in AsyncStorage.
- Fixed edge-case bugs identified during code review and manual iPhone Expo Go testing, including preventing background connectivity refreshes from resetting active Cooking Mode step progress, deduplicating repeated TheMealDB area names, cleaning up cooking instruction numbering and parsing, memoizing derived Redux selectors, clearing stale filter route parameters on reset, guarding empty image URIs, and removing unused temporary placeholder files.

### Automated Testing & Documentation (Phases 6B–6C & Regression Suites)
- Configured `jest` and `jest-expo` and authored four deterministic test suites (`authSchemas.test.ts`, `recipes.mapper.test.ts`, `storage.offline.test.ts`, `redux.store.test.ts`) totalling **31 passing tests** covering validation schemas, TheMealDB mappers, instruction parsing, offline storage/security boundaries, Redux store integration, selector memoization, and empty-cache Discover error/retry recovery.
- Drafted and updated `README.md` and this disclosure document based on direct inspection of the repository.

---

## 3. Examples of AI-Assisted Work Reviewed and Corrected by the Developer

The following concrete corrections resulted from the developer reviewing generated code and testing the application on a physical iPhone with Expo Go:

### 1. Cooking Instruction Formatting and Step Parsing
- **Initial implementation:** `RecipeDetailsScreen` and `CookingModeScreen` rendered a leading zero-padded ordinal alongside the step title (for example, `01 Step 1`, `02 Step 2`). In addition, `parseInstructionsToSteps` in `src/utils/formatRecipeMeta.ts` split TheMealDB's numbered paragraphs in a way that turned standalone list numbers (`"1"`, `"2"`) into separate cooking steps.
- **What the developer identified:** During manual iPhone testing, the developer inspected screenshots of Recipe Details and Cooking Mode and noticed both the redundant numbering (`01 Step 1`) and meaningless number-only steps (`Step 1` showing `1`, `Step 4` showing `2`).
- **What was changed:** The redundant leading ordinal was removed so steps display cleanly as `Step 1`, `Step 2`, and so on across Recipe Details and Cooking Mode. `parseInstructionsToSteps` was updated to strip standalone numeric list markers and leading step-number prefixes while preserving original API instruction wording without rewriting recipes, and regression tests were added to `src/__tests__/recipes.mapper.test.ts`.
- **Why it was necessary:** Meaningless number-only steps broke step counts, Cooking Mode progress bars, and readability on real TheMealDB recipes.

### 2. Redux Selector Stability (`selectWeeknightRecipes`)
- **Initial implementation:** `selectWeeknightRecipes` in `src/features/recipes/recipesSelectors.ts` returned `state.recipes.discoverItems.slice(1)` directly without memoization.
- **What the developer identified:** While testing on an iPhone through Expo Go, the developer encountered React Redux's warning: `Selector selectWeeknightRecipes returned a different result when called with the same parameters` (pointing to `DiscoverScreen.tsx`).
- **What was changed:** `selectWeeknightRecipes` was updated to use Redux Toolkit's `createSelector([selectDiscoverRecipes], ...)`, all other feature selectors were audited for similar issues, and a referential-equality regression test was added to `src/__tests__/redux.store.test.ts`.
- **Why it was necessary:** Calling `.slice(1)` on every selector invocation allocated a new array reference each time, causing unnecessary re-renders and violating React Redux selector stability guarantees.

### 3. Duplicate API Area Names (`Dominican`)
- **Initial implementation:** `mapAreaDtos` in `src/api/recipes/mealDbMapper.ts` mapped TheMealDB's area list directly without deduplication, and cuisine chips/lists used the area name as the React key.
- **What the developer identified:** During iPhone Expo Go testing, React Native logged a console error: `Encountered two children with the same key, 'Dominican'` because TheMealDB's API returned `"Dominican"` more than once.
- **What was changed:** A case-insensitive `deduplicateByName` helper was added in `src/api/recipes/mealDbMapper.ts` (applied to areas, categories, and tags) that removes duplicate entries while preserving the original display labels and stable React keys, accompanied by unit tests in `src/__tests__/recipes.mapper.test.ts`.
- **Why it was necessary:** Duplicate keys cause undefined React reconciliation behaviour (duplicated or omitted UI items), and switching to array-index keys or suppressing the warning would have masked the underlying data defect.

---

## 4. Developer Review, Testing & Verification

- **Phase-Gated Review & Direction:** Every architectural and implementation phase was reviewed and explicitly approved by the developer before proceeding, including key design decisions (such as simulated DummyJSON registration handling, feature-based Redux structure, offline-first caching boundaries, and Figma fidelity).
- **Automated & Static Verification:** The project was verified with `npm test -- --runInBand` (4 suites, 31 passing tests), `npm run lint` (0 errors, 0 warnings), `npm run typecheck` / `npx tsc --noEmit` (0 errors), `npx expo install --check`, `npx expo export --platform ios`, and `npx expo export --platform android`.
- **Manual Device Testing:** Interactive and visual testing was performed by the developer on a physical **iPhone using Expo Go**, which surfaced live device issues (including the duplicate key, instruction formatting, and selector memoization warnings documented above) and guided targeted fixes.

---

## 5. Academic Integrity & Responsibility Statement

AI tools were used as development assistants to support planning, design-system extraction, code generation, debugging, testing, and documentation — not as an autonomous replacement for engineering judgment. The developer reviewed, tested, corrected, and approved all changes and takes full responsibility for understanding, validating, and defending the submitted work.
