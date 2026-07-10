# 75 Hard Challenge App Roadmap

## Phase 1: Project setup
- Create the base Next.js App Router project.
- Configure TypeScript, Tailwind CSS, ESLint, and import alias.
- Keep the starter app clean and minimal.

## Phase 2: Static UI foundation
- Define the visual direction from the uploaded reference image.
- Add reusable UI primitives and shared layout helpers.
- Use mock content only.

## Phase 3: App layout with mobile bottom nav and desktop sidebar
- Build the main authenticated app shell.
- Add mobile bottom navigation.
- Add desktop sidebar navigation.

## Phase 4: Dashboard page
- Create the dashboard route.
- Show daily challenge status with static/mock data.
- Add reusable dashboard sections.

## Phase 5: Calendar page
- Create the calendar route.
- Display challenge days and completion state with mock data.
- Prepare the UI for future backend state.

## Phase 6: Progress page
- Create the progress route.
- Show streak, completion, and photo placeholders with mock data.
- Keep progress display logic separate from page layout.

## Phase 7: Rules page
- Create the rules overview route.
- List all 75 Hard rules.
- Link to future rule detail pages.

## Phase 8: Rule detail pages
- Create dynamic rule detail routes.
- Show rule descriptions, guidance, and examples.
- Use mock content before backend content.

## Phase 9: Authentication
- Add authentication flow.
- Protect app routes.
- Keep auth logic separated from UI components.

## Phase 10: Database schema
- Design the database schema.
- Add tables/models for users, daily entries, rule completion, photos, and settings.
- Keep schema changes small and reviewable.

## Phase 11: Dashboard backend logic
- Connect dashboard UI to real user progress.
- Save and load daily challenge completion.
- Keep data access logic outside presentational components.

## Phase 12: Calendar and progress backend logic
- Connect calendar and progress pages to persisted data.
- Calculate streaks, completed days, and progress summaries.
- Handle loading and empty states.

## Phase 13: Progress photo upload
- Add progress photo upload.
- Store photo metadata and upload results.
- Show uploaded photos on the progress page.

## Phase 14: Settings page
- Create the settings route.
- Add profile and challenge preferences.
- Keep settings logic separated from UI.

## Phase 15: Polish and responsive cleanup
- Refine spacing, typography, and responsive behavior.
- Check mobile, tablet, and desktop layouts.
- Clean up unused code and improve consistency.
