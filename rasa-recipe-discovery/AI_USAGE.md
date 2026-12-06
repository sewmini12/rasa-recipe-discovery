# AI Usage Disclosure — Rasa Recipe Discovery App

This document transparently discloses how AI tools were used during the development of the **Rasa – Recipe Discovery App**.

---

## 1. AI Tools Used

- **Antigravity (Google DeepMind coding assistant)** integrated with the **Figma MCP Server** for inspecting the project's Figma design file (`LZF0mEySBplLVojF1sBLJq`), generating modular TypeScript code, running static checks, and drafting documentation.

---

## 2. How AI Assisted Across Development Phases

### Planning & Architecture (Phases 1, 2, 3A)
- Inspected the Figma Foundations board (`2:90`) and 36 mobile screens via the Figma MCP server to extract exact colour variables, typography styles, spacing, border radii, icon specifications, and component dimensions into a structured design-system report.
- Drafted the Phase 2 reusable component architecture plan and the Phase 3A application architecture plan (feature-based Redux Toolkit layout, React Navigation hierarchy, SecureStore vs. AsyncStorage boundaries, and offline-first caching strategy) for developer review and approval before implementation.

### UI Implementation & Reusable Components (Phases 1–2, 4A–5D)
- Generated modular theme token files under `src/theme/` and reusable UI components under `src/components/` (`AppButton`, `AppInput`, `SearchBar`, `CategoryChip`, `RecipeCard`, `FeaturedRecipeCard`, `FavouriteButton`, `OfflineBanner`, `AppTabBar`, `AppIcon`, `resolveTextStyle`).
- Implemented the authentication screens (`WelcomeScreen`, `LoginScreen`, `RegisterScreen`, `ResetPasswordScreen`, `CheckEmailScreen`) and main application screens (`DiscoverScreen`, `ExploreScreen`, `SearchResultsScreen`, `FilterRecipesScreen`, `RecipeDetailsScreen`, `CookingModeScreen`, `SavedScreen`, `ProfileScreen`) aligned with the inspected Figma frames and real TheMealDB / DummyJSON APIs.

### Debugging, Quality Assurance & Code Review (Phase 6A)
- Configured Expo SDK 58–compatible ESLint (`eslint` + `eslint-config-expo/flat`) and resolved `react-hooks/set-state-in-effect` warnings by refactoring to derived state rather than suppressing rules.
- Audited storage boundaries to verify authentication tokens are persisted exclusively in Expo SecureStore and never in AsyncStorage.
- Identified and fixed edge-case bugs during QA, including preventing background connectivity refreshes from resetting active Cooking Mode step progress, clearing stale filter route parameters on reset, guarding empty image URIs, and removing unused temporary placeholder files.

### Automated Testing & Documentation (Phases 6B–6C)
- Configured `jest` and `jest-expo` and authored four deterministic test suites (`authSchemas.test.ts`, `recipes.mapper.test.ts`, `storage.offline.test.ts`, `redux.store.test.ts`) covering validation schemas, TheMealDB mappers, offline storage/security boundaries, and Redux store integration.
- Drafted `README.md` and this disclosure document based on direct inspection of the repository.

---

## 3. Developer Review, Decisions & Verification

- **Phase-Gated Approval:** Every architectural and implementation phase was reviewed and explicitly approved by the developer before proceeding (including key decisions such as simulated DummyJSON registration handling, feature-based Redux structure, explicit navigation peer dependencies, and Figma scope).
- **Verification:** Generated code was checked using `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run test:coverage`, `npx expo install --check`, and `npx expo export --platform android`.
- **Manual Testing:** Device/emulator visual and interactive verification on Android remains the responsibility of the developer using the Phase 6A QA checklist.

---

## 4. Academic Integrity & Responsibility Statement

AI tools were used as a development assistant to accelerate design-system extraction, boilerplate generation, debugging, testing, and documentation. The developer has reviewed the architecture and generated code and takes full responsibility for understanding, validating, and defending all submitted work.
