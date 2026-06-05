# Inkbound — Build Plan

> **Decisions locked in:** App name is **Inkbound** · Version `0.1.0` · Electron desktop app · **Windows only** · Local storage via `electron-store` · Versioned schema with automatic migration · Migration failure rolls back to backup and shows StoreErrorPage · Rolling backup + restore for corruption recovery · Auto-backup on launch (if overdue) and always on close · Manual export all data + auto periodic backup · No auth in V1 · Placeholder framework content · User-configurable re-entry threshold · Custom framework starts from a chosen template · Archive-only project removal · Confirmation dialog sufficient for archive · V2 LLM supports Anthropic API, Ollama, and LM Studio · Local LLM errors shown inline · Optional title field at setup · Auto-title format is `[Name]'s [Genre]` · No filename sanitisation — try/catch safety net · Project rename via edit screen · Mid-project edits warn but are allowed · First launch shows welcome screen (copy confirmed final) · Motivational empty Quest Board state · Fog of War reveal is dramatic full-screen · All check-in answers required · Soft project cap at 50 · Journey Record filename is `[title] - [completion date].md` · Keyboard shortcut `Ctrl+,` for Settings (Windows) · Duration in Celebration Scene always shown positively · Dormant badge colour only · Custom milestone names shown primary with template name as subtitle · Past rewards accessible in Story Codex · Light & Dark theme toggle · Bold accent colours · Serif typography

---

## Table of Contents

1. [Tech Stack](#1-tech-stack)
2. [Visual Design Foundations](#2-visual-design-foundations)
3. [Project Structure](#3-project-structure)
4. [Data Models](#4-data-models)
5. [Feature Modules](#5-feature-modules)
   - 5.0 [First Launch Experience](#50-first-launch-experience)
   - 5.1 [Onboarding & Setup](#51-onboarding--setup)
   - 5.2 [Quest Board](#52-quest-board)
   - 5.3 [Active Quest View](#53-active-quest-view)
   - 5.4 [Completion Check-In](#54-completion-check-in)
   - 5.5 [Story Codex](#55-story-codex)
   - 5.6 [Reward System](#56-reward-system)
   - 5.7 [Re-Entry Flow](#57-re-entry-flow)
   - 5.8 [Celebration Scene](#58-celebration-scene)
   - 5.9 [Settings](#59-settings)
   - 5.10 [Archive](#510-archive)
   - 5.11 [Project Edit Screen](#511-project-edit-screen)
   - 5.12 [Store Error Screen](#512-store-error-screen)
6. [Framework & Milestone Data](#6-framework--milestone-data)
7. [State Management](#7-state-management)
8. [V1 Build Phases](#8-v1-build-phases)
9. [V2 LLM Integration](#9-v2-llm-integration)
10. [Key Design Principles for Code](#10-key-design-principles-for-code)

---

## 1. Tech Stack

### App Name

**Inkbound.** Used throughout: window title, installer name, app icon label, welcome screen, and all in-app references. The working title "Story Milestone Gamifier" is retired.

### Platform

**Windows only.** The app is built exclusively for Windows in V1. This simplifies:

- Keyboard accelerators — `Ctrl+,` for Settings throughout (no `CommandOrControl` abstraction needed)
- Export filename rules — Windows NTFS file system constraints apply
- Electron packaging — only Windows targets in `electron-builder` config
- No macOS notarisation or Linux packaging overhead

### Desktop (Electron)

- **Shell**: Electron — wraps the React app in a native desktop window
- **Persistence**: `electron-store` — stores all data as a JSON file on disk. Replaces `localStorage` entirely. More reliable than browser storage in an Electron context and survives app updates cleanly.
- **Schema versioning**: A `schemaVersion` integer stored at the root of the `electron-store`. On every launch, the app compares the stored version against the current expected version and runs any required migrations via `migration.ts` before the app renders.
- **Backup**: A rolling backup copy of the store file is written after every successful save. On launch, if the primary store is corrupted or missing, the app offers to restore from the backup. Writers can also manually export all data and configure automatic periodic backups to a folder of their choice — both managed via `backup.ts`.
- **IPC**: Electron's `ipcMain` / `ipcRenderer` for communication between the main process (file system, native dialogs) and the renderer process (React UI)
- **Native file dialogs**: Used for Journey Record export and backup export — triggers native Save/Open dialogs

### Frontend (Renderer Process)

- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS + CSS Modules for component-specific styles
- **Animations**: Framer Motion (milestone completions, Fog of War reveals, Celebration Scene, reward unlocks)
- **State Management**: Zustand — synced to `electron-store` via a custom persistence middleware
- **Routing**: React Router v6 (hash router, required for Electron)

### No Backend for V1

V1 is entirely local. No server, no network calls, no authentication. All data lives in the writer's `electron-store` JSON file on their machine.

### V2 Addition

- **LLM**: Anthropic Claude API for Story Codex querying and Tier 3 question generation
- **Backend required for V2**: A lightweight Node.js / Express server is needed to hold the API key securely. The Electron app calls this server; the server calls Anthropic. API key must never be bundled into the Electron app.

---

## 2. Visual Design Foundations

These decisions anchor all component work from Phase 1 onwards. UI primitives built in Phase 1 should reflect this direction so nothing needs to be rethought in later phases.

### Theme

**Light & Dark theme options.** Toggleable via settings, defaulting to Light mode. Custom CSS variables dynamically adjust backgrounds, text, and borders to guarantee high-contrast readability and premium transitions in either mode.

### Accent Colours

**Bold and energetic.** A strong primary accent (deep teal, cobalt blue, or vivid amber — choose one and commit) used for active states, progress indicators, milestone highlights, CTAs, and badge colours. Supporting accent for rewards and celebration moments. The palette should feel game-like without being garish.

Suggested starting palette (adjust to taste):

- Background: `#FAFAF8` (warm off-white)
- Primary accent: `#2563EB` (cobalt blue)
- Reward accent: `#D97706` (amber)
- Success / complete: `#16A34A` (green)
- Dormant badge: `#92400E` (muted amber-brown)
- Text primary: `#1C1917`
- Text secondary: `#78716C`

### Typography

**Serif for headings and milestone titles.** A literary serif (e.g. Playfair Display, Lora, or Libre Baskerville) for all heading levels, milestone titles, quest names, and celebration copy. This keeps one foot in the literary world the writer inhabits.

**Sans-serif for body and UI.** A clean, readable sans-serif (e.g. Inter, DM Sans, or Source Sans) for body text, labels, form fields, and navigation. Keeps the interface legible and functional.

### Motion

Framer Motion used selectively — not decorative everywhere, but meaningful at key moments:

- Fog of War reveal sequence
- Reward modal entrance
- Celebration Scene
- Milestone completion confirmation

Everyday UI (navigation, form submission, drawer open/close) uses subtle easing, not elaborate animation.

### Component Tone

Game-like without being childish. Quest terminology ("Your Quest", "Mark Complete", "Journey Record") throughout. No corporate language ("Dashboard", "Settings Panel", "User Preferences"). The app should feel like it was designed specifically for writers who want their draft to feel like an adventure.

---

## 3. Project Structure

```
/src
  /assets               # Icons, illustrations, Lottie animation files
  /components
    /ui                 # Reusable primitives: Button, Card, Modal, Badge, ProgressBar, Drawer
    /layout             # AppShell, Sidebar, PageWrapper
    /quest              # MilestoneCard, QuestLog, ActiveQuestPanel
    /checkin            # CheckInModal, QuestionBlock, TierIndicator
    /codex              # CodexDrawer, CodexEntry, CodexSummary, CodexQueryInput, LLMErrorBanner
    /reward             # RewardModal, ComplicationCard, UnlockAnimation
    /celebration        # CelebrationScene, JourneyRecap, ClosingPrompt
    /onboarding         # SetupForm, MapChoiceScreen, FrameworkPicker,
                        # CustomFrameworkEditor, GenreTiles, WelcomeScreen
    /board              # QuestBoard, ProjectCard, NewProjectButton, ArchivedSection,
                        # SoftCapWarningBanner, EmptyBoardState
    /settings           # SettingsScreen, ReEntryThresholdPicker, LLMProviderPicker,
                        # BackupPreferences
  /data
    /frameworks         # save-the-cat.ts, heros-journey.ts, mckee.ts
    /questions          # tier1.ts, tier2-by-framework.ts
    /rewards            # complication-cards.ts, character-prompts.ts, world-details.ts
  /hooks
    useProject.ts
    useCheckIn.ts
    useStoryState.ts
    useRewards.ts
    useCodex.ts
    useSettings.ts
    useReEntry.ts
  /store
    projectStore.ts     # All projects, active project, archive actions
    uiStore.ts          # Modal state, drawer state, active view
    settingsStore.ts    # User preferences including re-entry threshold and backup config
  /types
    index.ts            # All shared TypeScript types
  /utils
    storyState.ts       # Story State computation helpers
    questions.ts        # Question tier selection logic
    rewards.ts          # Reward selection logic
    export.ts           # Journey Record export via Electron native dialog
    templateEngine.ts   # {protagonist}, {genre}, {antagonist} substitution
    durationLabel.ts    # Converts ms duration to positive celebration copy
    autoTitle.ts        # Generates "[Name]'s [Genre]" title from project setup
    migration.ts        # Schema migration functions — one per version increment
    backup.ts           # Rolling backup write, restore from backup, manual export, auto-backup
    storeValidator.ts   # Detects corrupted or missing store on launch
  /pages
    WelcomeScreenPage.tsx             # Shown on first launch only
    QuestBoardPage.tsx
    ProjectSetupPage.tsx
    ProjectEditPage.tsx               # Rename + edit setup fields post-creation
    CustomFrameworkEditorPage.tsx
    ActiveQuestPage.tsx
    CodexPage.tsx
    SettingsPage.tsx
    StoreErrorPage.tsx                # Shown when store corruption is detected
  /electron
    main.ts             # Electron main process
    preload.ts          # Context bridge — exposes electron-store, dialog, and backup APIs
    store.ts            # electron-store configuration with schemaVersion
  App.tsx
  main.tsx
```

---

## 4. Data Models

### Project

```typescript
interface Project {
  id: string // UUID
  title: string // Writer-supplied or auto-named from premise
  titleIsAutoGenerated: boolean // True if title was derived from premise, not supplied by writer
  genre: Genre
  premise: string
  protagonist: { name: string; description: string }
  antagonizingForce: string
  framework: FrameworkId // 'save-the-cat' | 'heros-journey' | 'mckee' | 'custom'
  mapMode: 'full-map' | 'fog-of-war'
  milestones: Milestone[]
  storyState: StoryState
  status: 'active' | 'completed' | 'dormant' | 'archived'
  createdAt: string // ISO date string
  lastActiveAt: string
  completedAt?: string
  archivedAt?: string
  closingPromptAnswer?: string // Written at celebration scene
}
```

### Milestone

```typescript
interface Milestone {
  id: string
  order: number
  title: string
  whatItIs: string // Brief explanation of this beat
  whyItMatters: string // How it functions in the larger narrative
  promptTemplate: string // Raw template with {protagonist}, {antagonist} placeholders
  resolvedPrompt?: string // Prompt after template substitution (stored at project creation)
  status: 'locked' | 'active' | 'complete'
  completedAt?: string
  checkInAnswers?: CheckInAnswers
  rewardUnlocked?: Reward
  isCustom: boolean // True if writer-added or modified from template
  originalTemplateOrder?: number // Set if this milestone was reordered from its template position
}
```

### StoryState

```typescript
interface StoryState {
  protagonistTendency: 'active' | 'reactive' | 'mixed' | 'unknown'
  activeChoiceCount: number
  reactiveChoiceCount: number
  gainsList: string[] // Things protagonist has gained
  lossList: string[] // Things protagonist has lost
  decisionsList: string[] // Key decisions made
  antagonistEvolution: string[] // Notes on how the antagonist relationship has changed
  structureShifts: StructureShift[] // Log of any milestone reorders or additions
  uncertaintyFlags: string[] // Milestone IDs where writer flagged uncertainty
  thematicThreads: string[] // Recurring words/ideas from check-in answers
  warmUpNotes: string[] // Notes captured at re-entry warm-up screens
  lastUpdatedAt: string
}

interface StructureShift {
  type: 'reorder' | 'add' | 'rename'
  milestoneId: string
  description: string
  occurredAt: string
}
```

### CheckInAnswers

```typescript
interface CheckInAnswers {
  milestoneId: string
  answers: {
    questionId: string
    tier: 1 | 2 | 3
    question: string
    answer: string
  }[]
  submittedAt: string
}
```

### Reward

```typescript
interface Reward {
  id: string
  type: 'complication-card' | 'character-prompt' | 'world-detail' | 'journey-milestone'
  title: string
  content: string // May contain {protagonist}, {genre} substitutions
  milestoneId: string
  unlockedAt: string
}
```

### Settings

```typescript
interface Settings {
  reEntryThresholdHours: 24 | 48 | 168 | null // 24hr, 48hr, 1 week, or never
  hasLaunchedBefore: boolean // False on first launch; set to true after welcome screen dismissed
  softCapWarningDismissed: boolean // True once writer dismisses the 50-project warning
  autoBackupFolder: string | null // Absolute path to writer-chosen backup folder; null = not set
  autoBackupFrequency: 'daily' | 'weekly' | 'never' // Default: 'weekly'
  llmProvider: 'anthropic' | 'ollama' | 'lm-studio' | null
  anthropicApiKey?: string
  ollamaBaseUrl: string
  ollamaModel: string
  lmStudioBaseUrl: string
  lmStudioModel: string
}
```

### Framework Definition

```typescript
type FrameworkId = 'save-the-cat' | 'heros-journey' | 'mckee' | 'custom'

interface Framework {
  id: FrameworkId
  name: string
  description: string
  milestoneTemplates: MilestoneTemplate[]
}

interface MilestoneTemplate {
  order: number
  title: string
  whatItIs: string
  whyItMatters: string
  promptTemplate: string // Uses {protagonist}, {genre}, {antagonist}
  tier2Question: string // Framework-specific check-in question
}
```

### Store Root

```typescript
interface InkboundStore {
  schemaVersion: number // Current: 1. Incremented with each breaking schema change.
  projects: Project[]
  settings: Settings
}
```

Migration logic in `migration.ts` reads `schemaVersion` on launch and applies any pending migration functions in sequence before hydrating Zustand stores. Each migration is a pure function: `(store: OldStore) => NewStore`.

### 5.0 First Launch Experience

**Triggered**: `settings.hasLaunchedBefore === false` on app start. Shown exactly once, never again.

**Route**: `/welcome` — redirected to automatically on first launch before any other route resolves.

**Screen content**:

- App name and tagline
- Confirmed final pitch copy:
  > _"Your story deserves to be finished. Inkbound turns your first draft into a series of quests — guiding you beat by beat, celebrating every milestone, and keeping your story's details close at hand when you need them."_
- A single prominent button: **"Begin Your First Quest"**

**Design notes**:

- No slideshow, no multi-step tutorial, no feature list
- Tone matches the game metaphor — adventurous, not corporate
- Animation welcome (Framer Motion entrance)
- The button navigates to `/new` and sets `settings.hasLaunchedBefore = true`

**On dismiss**: `hasLaunchedBefore` is set to `true` in `settingsStore` and persisted to `electron-store`. The welcome screen route becomes inaccessible — navigating to `/welcome` redirects to `/` for all future sessions.

---

### 5.1 Onboarding & Setup

**Route**: `/new`

**Step sequence**:

1. **Genre selection** — visual tiles (Fantasy, Literary, Thriller, Romance, Sci-Fi, Other). Single select.
2. **Framework picker** — one card per framework with name, description, and beat count. Four options: Save the Cat, Hero's Journey, McKee Story, Custom.
3. **Custom framework editor** (only if Custom selected) — see Section 4.1a below.
4. **Setup fields** — optional Title (auto-generated from premise if blank), Premise (free text), Protagonist name + one-line description, Antagonizing force (free text). Premise, Protagonist, and Antagonizing Force are required; Title is optional.
5. **Map Choice** — full-screen, two large option tiles with visual metaphors (🗺️ Full Map / 🌫️ Fog of War).

**On completion**:

- If Title left blank: auto-generate using `autoTitle.ts` — format is `[Protagonist name]'s [Genre]` (e.g. "Maya's Fantasy"); set `titleIsAutoGenerated: true`
- If Title provided: use as-is; set `titleIsAutoGenerated: false`
- Instantiate milestones from chosen framework template (or custom list)
- Run template substitution: replace `{protagonist}`, `{genre}`, `{antagonist}` in all `promptTemplate` strings → store result as `resolvedPrompt`
- Set first milestone to `active`, remainder to `locked` (Fog of War) or all to `active` (Full Map)
- Save project via `projectStore.createProject()`
- Check active project count — if ≥ 50 and `settings.softCapWarningDismissed === false`, show soft cap warning banner on Quest Board after navigation
- Navigate to Active Quest view

---

#### 5.1a Custom Framework Editor

**Route**: `/new/custom-framework`

**Flow**:

1. Writer picks which existing framework to use as the starting template (Save the Cat, Hero's Journey, or McKee)
2. App loads that framework's milestone list into an editable UI
3. Writer can:
   - Rename any milestone title (inline edit)
   - Reorder milestones (drag and drop)
   - Add a new milestone (append to list, requires title only — whatItIs / whyItMatters / promptTemplate get generic placeholder values)
   - Remove a milestone (with a soft confirmation: "Remove this beat from your quest?")
4. Writer confirms the custom list → proceeds to Setup fields (step 4 above)

**Data note**: Custom milestones set `isCustom: true`. All milestones modified from their template also set `isCustom: true` and record `originalTemplateOrder` for Codex reference.

---

### 5.2 Quest Board

**Route**: `/`

**Layout**: Card grid, sorted by most recently active first.

**Sections**:

- Active projects (default visible)
- Completed projects (at the bottom, visually distinct but not hidden)
- Archived projects (collapsed section at the bottom — "Archived Stories ▸")

**Each Project Card shows**:

- Project title + genre badge
- Framework name
- Current milestone title (or "Complete" if finished)
- Progress bar (milestones completed / total)
- Last active date (human-readable: "3 days ago", "2 weeks ago")
- Status badge: Active / Dormant / Completed / Archived

**Interactions**:

- Click card → open project (triggers re-entry check if dormant, see 4.7)
- Right-click or kebab menu on card → Archive option (with confirmation), Edit Project option
- Archived section → each card shows Restore option
- "New Story" button → `/new`
- Settings icon → `/settings`
- **Soft cap warning**: When the total non-archived project count reaches 50 and `softCapWarningDismissed === false`, display a dismissible banner at the top of the Quest Board:
  > _"You have a lot of stories in your Quest Board. Consider archiving completed or dormant projects to keep things tidy."_
  > Dismissing sets `softCapWarningDismissed: true`. The warning never reappears once dismissed. It does not block any action.

**Status badge colours**:

- Active — green
- Dormant — muted amber or slate (neutral, not warning-like — reads as "resting" not "neglected")
- Completed — blue or purple
- Archived — light grey

All project cards use the same layout and opacity regardless of status. Only the badge colour and label differ between Active and Dormant — no desaturation, no reduced opacity, no visual subordination.

**Empty state**: When there are no active or completed projects visible (either on first use after the welcome screen, or after all projects have been archived), the board shows the `EmptyBoardState` component:

- A brief motivational message: _"Every great story starts somewhere. Begin your first quest."_
- A large, prominent "New Story" button directly below
- A subtle decorative illustration fitting the Inkbound aesthetic
- No other UI clutter — the invitation is the whole screen

This state is distinct from the welcome screen — it can appear at any point in the app's life, not just on first launch.

**Dormant detection**: A project is considered dormant when `Date.now() - lastActiveAt > reEntryThresholdHours * 3600000`. This is evaluated at the moment the writer clicks the card, not on a timer.

---

### 5.3 Active Quest View

**Route**: `/project/:id`

**Full Map layout**:

- Left sidebar: full quest log (all milestones listed; completed ones marked with a checkmark; active one highlighted; future ones visible but visually muted)
- Milestone display in sidebar: custom name shown as primary title; if the milestone was renamed from its template, the original template name shown as a muted subtitle beneath it
- Main panel: active milestone coaching content
- Persistent "Codex" icon to open the Codex drawer
- Persistent edit icon to access `/project/:id/edit`

**Fog of War layout**:

- No sidebar
- Main panel only — current quest, no visibility into what comes next
- **Fog of War reveal sequence** plays when a new milestone unlocks (after the reward modal is dismissed):
  1. Screen fades to near-black (dark overlay, Framer Motion)
  2. The new quest title emerges from the darkness — large text, animated fade-up
  3. A brief hold (0.8–1s) on the title alone
  4. The three coaching layers (What / Why / Prompt) fade in sequentially below the title
  5. The Mark Complete button appears last
     The entire sequence takes 2–3 seconds. No skip button — it is short enough not to need one.
- Persistent "Codex" icon still available

**Active Milestone Panel content**:

```
[ Quest N of N ]         ← hidden in Fog of War
[ Milestone Title ]

WHAT IT IS
[whatItIs text]

WHY IT MATTERS
[whyItMatters text]

YOUR PROMPT
[resolvedPrompt — personalized with protagonist name etc.]

[ Mark Complete ]
```

**Mark Complete** → triggers Check-In modal (4.4)

---

### 5.4 Completion Check-In

**Component**: Modal overlay on the Active Quest view

**Question assembly** (`/utils/questions.ts`):

```typescript
function assembleCheckInQuestions(
  project: Project,
  milestone: Milestone,
  storyState: StoryState
): Question[] {
  const questions: Question[] = []

  // Tier 1: Always — 1–2 universal questions
  questions.push(...selectTier1Questions(milestone))

  // Tier 2: Framework-specific (skip if milestone isCustom)
  if (!milestone.isCustom) {
    questions.push(getTier2Question(project.framework, milestone.id))
  }

  // Tier 3: Story-specific — only if 2+ milestones already completed
  const completedCount = project.milestones.filter((m) => m.status === 'complete').length
  if (completedCount >= 2) {
    const tier3 = buildTier3Question(project, storyState)
    if (tier3) questions.push(tier3)
  }

  return questions
}
```

**Answer requirements**: All questions must be answered before the writer can submit. The Submit button remains disabled until every text area contains at least one character. Questions are designed to be answerable in one or two sentences — "required" should never feel like a burden. If a writer finds a question genuinely inapplicable, a short "N/A" or "not sure yet" is accepted; the app does not validate answer quality, only presence.

- If `storyState.protagonistTendency === 'reactive'` for 2+ consecutive milestones → ask about protagonist agency
- If `storyState.thematicThreads` has a recurring word → reference it
- If `storyState.warmUpNotes` has content → can draw from it
- Falls back to a generic story-specific question referencing protagonist name and antagonizing force if no pattern is detectable

**On submission**:

1. Save `CheckInAnswers` to `milestone.checkInAnswers`
2. Call `updateStoryState()` — extract signals from answers (active/reactive tendency, gains/losses, thematic words)
3. Mark milestone `status: 'complete'`, set `completedAt`
4. Unlock next milestone (`status: 'locked' → 'active'`)
5. Select reward via `selectReward()`
6. Store reward on milestone as `rewardUnlocked`
7. Update `project.lastActiveAt`
8. Close Check-In modal → open Reward modal (4.6)
9. If this was the final milestone → trigger Celebration Scene after reward dismiss (4.8)

---

### 5.5 Story Codex

**Component**: Drawer (slides in from right, available on any project view)

**V1 — Readable only**

Sections rendered in the drawer:

| Section              | Content                                                                                                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Protagonist Arc      | Active vs reactive tendency with counts; gains / losses / decisions lists                                                                                                                                                 |
| Antagonist Evolution | Chronological notes on how the relationship has developed                                                                                                                                                                 |
| Thematic Threads     | Recurring words and ideas surfaced from check-in answers                                                                                                                                                                  |
| Milestone Log        | Each completed milestone: title + one-line summary drawn from check-in answers. If a milestone was renamed, shows custom name with original template name as a subtitle (same pattern as the Full Map sidebar).           |
| Rewards              | All rewards unlocked so far, grouped by milestone. Each reward shows its type, content, and the milestone it was awarded on. Allows the writer to revisit complication cards or character prompts they found interesting. |
| Structure Notes      | Any reorders, additions, or renames logged as StructureShifts                                                                                                                                                             |
| Warm-Up Notes        | Any notes captured at re-entry screens                                                                                                                                                                                    |

**Codex is always additive** — entries are never removed or edited retroactively.

**V2 — Queryable Codex**: See Section 8. When an LLM provider is configured but unreachable at query time, the Codex query input shows an inline error message rather than a generic failure screen:

> _"Couldn't reach your local LLM. Make sure [Ollama / LM Studio] is running and try again."_

The writer's query is preserved in the input field so they don't have to retype it. The readable V1 Codex sections remain visible below the error — the writer can still consult their Story State while they resolve the connection issue.

---

### 5.6 Reward System

**Triggered**: After each Check-In submission, before the next milestone loads.

**Reward type rotation** (`/utils/rewards.ts`):

- Track the last 3 rewards given on the project
- Avoid giving the same `type` twice in a row
- Bias toward `complication-card` early in the project, `character-prompt` mid-project, `world-detail` later

**Template substitution**: Reward `content` strings may contain `{protagonist}` and `{genre}` — run through `templateEngine.ts` before display.

**Journey milestone rewards** (tracked separately from story rewards):

| Trigger                    | Reward                             |
| -------------------------- | ---------------------------------- |
| First milestone complete   | Badge + brief celebratory message  |
| 50% of milestones complete | More elaborate animation + message |
| Project complete           | Full Celebration Scene (4.8)       |

**UI**: Modal with Framer Motion animation. Writer can dismiss immediately — no timer, no forced wait.

**Data note**: The app stores which rewards were given but never checks whether the writer acted on them. Rewards have no downstream effect on coaching logic.

---

### 5.7 Re-Entry Flow

**Triggered**: Writer opens a project whose `lastActiveAt` is older than `settings.reEntryThresholdHours`.

If `reEntryThresholdHours === null` (threshold set to "Never"), skip re-entry entirely and go straight to the Active Quest view.

**Re-Entry Screen** — full-screen overlay before the project loads:

```
Welcome back to [Project Title].

Here's where you left off:
[2–3 sentence Codex summary: last completed milestone + current protagonist tendency]

Your current quest:
[Active milestone title]

────────────────────────────────────────
Before you continue — what's one thing
you've been thinking about this story?

[ text area — clearly skippable ]
────────────────────────────────────────

[ Continue the Journey ]
```

**If warm-up answer given**: Append to `storyState.warmUpNotes[]`. Available to Tier 3 question generation.

**What the re-entry screen never does**:

- Mentions how long the writer has been away
- Displays a broken streak or missed session count
- Uses language implying the writer has fallen behind
- Requires the warm-up answer before proceeding

---

### 5.8 Celebration Scene

**Triggered**: Final milestone Check-In submitted and Reward modal dismissed.

**Sequence**:

1. Full-screen animated takeover (Framer Motion)
2. Personalized recap rendered:
   - Project title, genre, framework used
   - Total milestones completed + duration label (see below)
   - Protagonist arc note drawn from StoryState (`protagonistTendency` + key decisions)
   - Most recurring thematic thread if one exists
3. Final Unlock reveal (new framework unlocked, special Quest Board badge, or permanent "Complete" marker)
4. Closing prompt:
   > _"What surprised you most about this story?"_
   - Free text input
   - Answer saved to `project.closingPromptAnswer`
   - Skippable
5. **Export Journey Record** button — triggers Electron native Save dialog

**Duration label** (`/utils/durationLabel.ts`):

Duration is always displayed and always framed as a positive achievement. The label scales to the length of the journey:

| Duration      | Label format                            |
| ------------- | --------------------------------------- |
| Under 30 days | "A focused sprint of [N] days"          |
| 1–6 months    | "A steady journey of [N] months"        |
| 6–12 months   | "A dedicated quest spanning [N] months" |
| Over 1 year   | "An epic journey spanning [N] years"    |

Duration is calculated from `project.createdAt` to `project.completedAt`. The label function never produces neutral or negative framing regardless of the input value.

**Journey Record export** (`/utils/export.ts`):

Generates a Markdown file. Default filename pre-filled in the native Save dialog:
`[Project title] - [completion date].md`
where completion date uses ISO format `YYYY-MM-DD` derived from `project.completedAt`.

Example: `Maya's Fantasy - 2026-05-20.md`

File contents:

- Project metadata (title, genre, framework, dates, duration label)
- Milestone-by-milestone log with check-in answers
- Full StoryState summary
- Reward history
- Warm-up notes
- Closing prompt answer

Uses Electron's `dialog.showSaveDialog()` via IPC — native file picker, writer chooses final save location. The default filename is pre-filled but the writer can rename it in the Save dialog before confirming.

**Special character handling**: No sanitisation is applied to the filename. The native Windows Save dialog handles most edge cases. Wrap the `showSaveDialog` call in a try/catch — if the filename causes an OS-level error, catch it gracefully and show a non-alarming inline message: _"Couldn't save the file. Try renaming it in the Save dialog."_

---

### 5.9 Settings

**Route**: `/settings`

**V1 settings:**

| Setting               | Options                                            |
| --------------------- | -------------------------------------------------- |
| Re-entry threshold    | 24 hours / 48 hours / 1 week / Never               |
| Auto-backup folder    | Writer-chosen folder path via native folder picker |
| Auto-backup frequency | Daily / Weekly / Never                             |

**Keyboard shortcut**: `Ctrl+,` (Windows) — registered as a global Electron menu accelerator in `main.ts`. Opens the Settings page from anywhere in the app.

**Data management actions** (buttons, not toggles):

- **Export All Data** — triggers native Save dialog; saves a full JSON snapshot of the `electron-store` to writer-chosen location. Filename: `Inkbound-backup-[YYYY-MM-DD].json`
- **Import / Restore** — triggers native Open dialog; loads a previously exported JSON backup, replaces current store after confirmation warning

Stored in `settingsStore`, persisted via `electron-store`.

Settings screen is accessible from the Quest Board and Active Quest view via a persistent icon, or via `Ctrl+,` from anywhere.

---

### 5.10 Archive

**Triggered**: Writer selects "Archive" from a project card's context menu on the Quest Board.

**Confirmation dialog**: "Archive [Project Title]? It will be hidden from your Quest Board but you can restore it any time."

**On confirm**:

- Set `project.status = 'archived'`
- Set `project.archivedAt = now`
- Project disappears from the main Quest Board grid
- Appears in the "Archived Stories" collapsed section at the bottom of the Quest Board

**Restore**: Writer clicks Restore on an archived card → `status` reverts to `active` (or `completed` if it was completed before archiving) → project returns to the main grid.

**No permanent deletion in V1.** All project data is preserved in `electron-store`.

### 5.11 Project Edit Screen

**Route**: `/project/:id/edit`

**Access**: Via "Edit Project" in the kebab/context menu on a Quest Board project card, or a persistent edit icon on the Active Quest view header.

**Editable fields in V1**:

- Title (pre-filled with current title; hint shown if `titleIsAutoGenerated: true`: _"This title was generated from your premise — feel free to change it"_)
- Premise
- Protagonist name and description
- Antagonizing force

**Not editable post-creation**: Genre, framework, map mode. These are structural decisions that affect milestone templates and coaching logic already in place.

**On save**:

- If any completed milestones exist and protagonist name or premise has changed, show a warning before saving:
  > _"Your completed check-in answers still reference [old name]. The Codex will reflect this change going forward."_
  > Single acknowledgment button — writer confirms and the save proceeds. The warning is informational only; it never blocks the edit.
- Update `project.title`, `project.premise`, `project.protagonist`, `project.antagonizingForce`
- Set `titleIsAutoGenerated: false` if the title field was changed
- Re-run template substitution (`templateEngine.ts`) on all **incomplete** milestone `resolvedPrompt` fields using the updated values — completed milestone prompts are left as-is to preserve historical accuracy
- Log a `StructureShift` entry of type `'rename'` to StoryState if the title changed (for Codex reference)
- Navigate back to Quest Board or Active Quest view (wherever the writer came from)

**Note**: This screen is a natural home for future expansion — additional editable fields (e.g. genre or map mode migration) can be added in later versions without architectural changes.

---

### 5.12 Store Error Screen

**Route**: `/store-error`

**Triggered**: `storeValidator.ts` detects a corrupted or missing `electron-store` file on app launch, or `migration.ts` throws an error mid-run (in which case the pre-migration backup is restored first, then this screen is shown).

**Screen content**:

Confirmed final copy:

> _"Something went wrong with your story data. We found a backup from your last session — restore it to pick up where you left off."_

Two buttons:

- **Restore from backup** — loads the rolling backup file, replaces the corrupted store, redirects to `/`
- **Start fresh** — resets the store to defaults, redirects to `/welcome`

**When no backup exists** (first launch edge case or backup file also missing):

> _"Something went wrong with your story data. No backup was found."_

Single button:

- **Start fresh** — resets the store to defaults, redirects to `/welcome`

**Design notes**:

- Calm, steady tone — no alarm, no technical jargon, no stack traces visible to the writer
- Full-screen, centred layout — no nav, no distractions
- "Start fresh" is visually subordinate to "Restore from backup" (smaller, less prominent) to discourage accidental data loss

---

## 6. Framework & Milestone Data

Each framework lives in `/data/frameworks/` as a TypeScript file. For V1, milestone coaching copy uses functional placeholder text — detailed, usable, but not final polished copy. Replace with refined content before any public release.

### Placeholder content standard

Every placeholder `whatItIs`, `whyItMatters`, and `promptTemplate` must be:

- Grammatically correct and clearly written
- Specific enough to guide a real writing session
- Free of "Lorem ipsum" or obviously fake text

### Example: Save the Cat (abbreviated)

```typescript
// /data/frameworks/save-the-cat.ts
export const saveTheCat: Framework = {
  id: 'save-the-cat',
  name: 'Save the Cat',
  description: "Blake Snyder's 15-beat structure. Prescriptive and powerful for genre fiction.",
  milestoneTemplates: [
    {
      order: 1,
      title: 'Opening Image',
      whatItIs:
        'A single image or moment that establishes the tone, mood, and world of your story before the plot begins.',
      whyItMatters:
        'It defines the "before" state — what the world looks and feels like before your protagonist changes it. The closing image will mirror and contrast this one.',
      promptTemplate:
        "What is the first image we see in {protagonist}'s world? What does it reveal about the emotional state of this story before anything has happened?",
      tier2Question:
        'Does this opening image contrast clearly with the final image you imagine for the end of your story?'
    },
    {
      order: 2,
      title: 'Theme Stated',
      whatItIs:
        'Someone — usually not the protagonist — states the theme of the story, often without realising it.',
      whyItMatters:
        "It plants the seed of what the story is really about. {protagonist} doesn't understand it yet. By the end, they will.",
      promptTemplate:
        "What is someone saying to {protagonist} early on that they aren't ready to hear? What truth are they not yet capable of accepting?",
      tier2Question:
        'Is this moment subtle enough that {protagonist} — and the reader — might not register its full significance on a first pass?'
    }
    // ... remaining 13 beats
  ]
}
```

### Custom framework behaviour

When `framework === 'custom'`:

- `Tier 2` questions are skipped entirely (no framework-specific beat to reference)
- `Tier 1` and `Tier 3` questions apply as normal
- The `whatItIs` / `whyItMatters` fields for writer-added milestones use generic placeholder values:
  - `whatItIs`: "A milestone you've defined for your story."
  - `whyItMatters`: "You know best why this moment matters. Use this space to write it."
  - `promptTemplate`: "What needs to happen in this part of {protagonist}'s story? What does this moment cost or reveal?"

---

## 7. State Management

### Storage: electron-store

Replace all `localStorage` references from the original plan with `electron-store`. Wire Zustand to electron-store via a custom middleware in the preload script.

```typescript
// /electron/preload.ts
import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronStore', {
  get: (key: string) => ipcRenderer.invoke('store:get', key),
  set: (key: string, value: unknown) => ipcRenderer.invoke('store:set', key, value)
})

contextBridge.exposeInMainWorld('electronDialog', {
  showSaveDialog: (options: object) => ipcRenderer.invoke('dialog:showSave', options)
})
```

### projectStore.ts

```typescript
interface ProjectStore {
  projects: Project[]
  activeProjectId: string | null

  // Actions
  createProject: (setup: ProjectSetup) => Project // Checks soft cap, warns if ≥ 50
  updateProject: (id: string, updates: Partial<Project>) => void
  editProject: (id: string, edits: ProjectEdits) => void // Title, premise, protagonist, antagonist — re-runs template substitution
  completeMilestone: (projectId: string, milestoneId: string, answers: CheckInAnswers) => void
  addMilestone: (projectId: string, milestone: Omit<Milestone, 'id'>) => void
  renameMilestone: (projectId: string, milestoneId: string, title: string) => void
  reorderMilestones: (projectId: string, newOrder: string[]) => void
  archiveProject: (id: string) => void
  restoreProject: (id: string) => void
  setActiveProject: (id: string | null) => void
  updateStoryState: (projectId: string, updates: Partial<StoryState>) => void
  saveClosingPrompt: (projectId: string, answer: string) => void
}

interface ProjectEdits {
  title?: string
  premise?: string
  protagonist?: { name: string; description: string }
  antagonizingForce?: string
}
```

### settingsStore.ts

```typescript
interface SettingsStore {
  settings: Settings
  updateSettings: (updates: Partial<Settings>) => void
  dismissSoftCapWarning: () => void
}

// Default settings
const defaultSettings: Settings = {
  reEntryThresholdHours: 48,
  hasLaunchedBefore: false,
  softCapWarningDismissed: false,
  autoBackupFolder: null,
  autoBackupFrequency: 'weekly',
  llmProvider: null,
  ollamaBaseUrl: 'http://localhost:11434',
  ollamaModel: '',
  lmStudioBaseUrl: 'http://localhost:1234',
  lmStudioModel: ''
}
```

### uiStore.ts

```typescript
interface UIStore {
  checkInOpen: boolean
  codexOpen: boolean
  rewardOpen: boolean
  celebrationOpen: boolean
  reEntryOpen: boolean
  activeReward: Reward | null

  openCheckIn: () => void
  closeCheckIn: () => void
  openCodex: () => void
  closeCodex: () => void
  showReward: (reward: Reward) => void
  dismissReward: () => void
  triggerCelebration: () => void
  triggerReEntry: () => void
  dismissReEntry: () => void
}
```

---

## 8. V1 Build Phases

### Phase 1 — Foundation (Week 1–2)

- [ ] Electron app scaffolded at version `0.1.0` — app name: Inkbound, Windows target only (`package.json`, `electron-builder` config)
- [ ] `electron-store` configured with `schemaVersion: 1` at store root (`/electron/store.ts`)
- [ ] `storeValidator.ts` — detects corrupted or missing store on launch; returns `{ valid: boolean, hasBackup: boolean }`
- [ ] `backup.ts` — rolling backup written after every successful store save; restore-from-backup function; auto-backup on close (always) and on launch (if overdue per frequency setting); manual export all data function
- [ ] `migration.ts` — launch sequence: (1) write backup, (2) run pending migrations in sequence, (3) on any throw: restore backup, redirect to `/store-error`; on success: hydrate stores and proceed
- [ ] `StoreErrorPage.tsx` — confirmed copy: _"Something went wrong with your story data. We found a backup from your last session — restore it to pick up where you left off."_ Buttons: [Restore from backup] [Start fresh]. Fallback copy when no backup: _"Something went wrong with your story data. No backup was found."_ Single [Start fresh] button.
- [ ] IPC bridge: `preload.ts` exposes store, dialog, and backup APIs to renderer
- [ ] Zustand stores hydrated from `electron-store` after migration runs successfully
- [ ] Hash router configured (required for Electron)
- [ ] All routes stubbed: `/store-error`, `/welcome`, `/`, `/new`, `/new/custom-framework`, `/project/:id`, `/project/:id/edit`, `/settings`
- [ ] Launch routing logic: store error detected → `/store-error`; `hasLaunchedBefore === false` → `/welcome`; otherwise → `/`
- [ ] TypeScript types defined (`/types/index.ts`) — all models from Section 4 including `InkboundStore` root type
- [ ] Visual design tokens established (colour palette, font imports, spacing scale)
- [ ] Basic UI primitives: Button, Card, Modal, Badge, ProgressBar, Drawer — built to Inkbound visual spec
- [ ] Keyboard shortcuts: `Escape` closes active modal; `Ctrl+,` opens Settings (Windows Electron menu accelerator)
- [ ] Settings page with re-entry threshold and backup preferences
- [ ] `settingsStore` wired to Settings page with all default values

### Phase 2 — Framework Data (Week 2)

- [ ] Save the Cat — all 15 milestone templates (placeholder copy)
- [ ] Hero's Journey — all milestone templates (placeholder copy)
- [ ] McKee Story — all milestone templates (placeholder copy)
- [ ] Tier 1 universal check-in questions (`/data/questions/tier1.ts`)
- [ ] Tier 2 framework-specific questions (`/data/questions/tier2-by-framework.ts`)
- [ ] Reward data: complication cards, character prompts, world details (`/data/rewards/`)
- [ ] `templateEngine.ts` utility (substitutes `{protagonist}`, `{genre}`, `{antagonist}`)
- [ ] `autoTitle.ts` utility — generates `[Protagonist name]'s [Genre]` string
- [ ] `durationLabel.ts` utility — converts ms duration to positive celebration copy

### Phase 3 — Onboarding Flow (Week 3)

- [ ] Welcome screen (`/welcome`) — app name, pitch copy, "Begin Your First Quest" button; styled to visual design spec
- [ ] Welcome screen sets `hasLaunchedBefore: true` on dismiss; subsequent visits redirect to `/`
- [ ] Genre tile selection screen
- [ ] Framework picker screen (4 options including Custom)
- [ ] Custom Framework Editor page (milestone list, drag-to-reorder, add/remove/rename)
- [ ] Setup fields form (optional Title, Premise, Protagonist, Antagonizing Force)
- [ ] Auto-title generation via `autoTitle.ts` when Title left blank; `titleIsAutoGenerated` flag set correctly
- [ ] Map Choice screen
- [ ] Project creation logic (milestone instantiation + template substitution + store save)
- [ ] Soft cap check on project creation — show warning banner if ≥ 50 non-archived projects

### Phase 4 — Core Quest Loop (Week 3–4)

- [ ] Quest Board page with project cards (Active + Completed sections)
- [ ] Empty board state (`EmptyBoardState` component) — motivational message + prominent New Story button + decorative illustration; shown when no active or completed projects exist
- [ ] Status badge colours: Active (green), Dormant (muted amber/slate), Completed (blue/purple), Archived (light grey)
- [ ] All project cards identical layout and opacity regardless of status — badge colour is the only differentiator
- [ ] Archive / restore actions on project cards — confirmation dialog only, no toast undo
- [ ] Edit Project option in project card context menu → `/project/:id/edit`
- [ ] Archived Stories collapsed section on Quest Board
- [ ] Soft cap warning banner (dismissible, sets `softCapWarningDismissed: true`)
- [ ] Project Edit Screen (`/project/:id/edit`) — Title, Premise, Protagonist, Antagonizing Force
- [ ] Mid-project edit warning when completed milestones exist and protagonist/premise changes
- [ ] `editProject()` store action — re-runs template substitution on incomplete milestones only; preserves completed milestone prompts
- [ ] Active Quest view — Full Map layout: sidebar shows custom milestone name as primary, original template name as muted subtitle
- [ ] Active Quest view — Fog of War layout (main panel only)
- [ ] Milestone coaching panel (three-layer display: What / Why / Prompt)
- [ ] Mark Complete button
- [ ] Check-In modal with tiered question assembly (`/utils/questions.ts`)
- [ ] All check-in answers required — Submit disabled until all fields non-empty
- [ ] StoryState update logic (`/utils/storyState.ts`)
- [ ] Milestone unlock logic (next milestone → `active`)
- [ ] `lastActiveAt` updated on every milestone completion

### Phase 5 — Rewards & Codex (Week 4–5)

- [ ] Reward selection logic (`/utils/rewards.ts`)
- [ ] Reward modal with Framer Motion animation
- [ ] Journey milestone detection (first complete, halfway, final)
- [ ] Story Codex drawer — V1 readable version
- [ ] All Codex sections rendered: Protagonist Arc, Antagonist Evolution, Thematic Threads, Milestone Log (with custom/template name display), Rewards, Structure Notes, Warm-Up Notes
- [ ] Rewards section in Codex — lists all unlocked rewards grouped by milestone with type and full content

### Phase 6 — Re-Entry & Completion (Week 5–6)

- [ ] Dormant detection logic (compare `lastActiveAt` to `reEntryThresholdHours`)
- [ ] Re-entry screen overlay with Codex summary and warm-up prompt
- [ ] Warm-up answer appended to `storyState.warmUpNotes`
- [ ] Re-entry bypass when threshold is set to "Never"
- [ ] Fog of War reveal sequence (full-screen dark overlay → title emerges → coaching layers fade in sequentially)
- [ ] Celebration Scene (full-screen Framer Motion sequence)
- [ ] Duration label rendered in Celebration Scene via `durationLabel.ts`
- [ ] Closing prompt field and save to project
- [ ] Journey Record export via Electron native Save dialog — default filename `[title] - [YYYY-MM-DD].md` using `project.completedAt`; try/catch around `showSaveDialog` with graceful inline error
- [ ] Final Unlock reveal in Celebration Scene

### Phase 7 — Polish (Week 6–7)

- [ ] Tier 3 question generation logic (requires 2+ completed milestones)
- [ ] Milestone reordering UI in Active Quest view (drag and drop, logs StructureShift)
- [ ] Add custom milestone to existing project mid-journey
- [ ] Rename milestone inline
- [ ] Settings — Export All Data button (JSON snapshot via native Save dialog, filename `Inkbound-backup-[YYYY-MM-DD].json`)
- [ ] Settings — Import / Restore button (native Open dialog, confirmation warning before overwrite)
- [ ] Settings — auto-backup folder picker and frequency selector; `backup.ts` scheduler wired up
- [ ] Accessibility pass: keyboard navigation, ARIA labels, focus management, Electron menu
- [ ] Error states and edge cases: single-milestone project, all milestones custom, keyboard shortcut bypass of required check-in fields
- [ ] Auto-generated title hint on Project Edit Screen when `titleIsAutoGenerated: true`
- [ ] App icon, window title ("Inkbound"), and Windows installer packaging (`electron-builder`) — version `0.1.0`

---

## 9. V2 LLM Integration

### Why V1 doesn't need it

The Story State built through every V1 check-in becomes the rich context that makes the V2 LLM genuinely useful. By the time V2 ships, every project will have a structured, detailed StoryState ready to be queried. The LLM doesn't start from a blank chat box — it starts from a real story record.

### Supported LLM Providers

V2 supports three LLM backends. The writer chooses one in Settings. All three receive the same system prompt and return the same response shape — the provider is an implementation detail, invisible to the rest of the app.

| Provider           | Type  | API key required      | Internet required |
| ------------------ | ----- | --------------------- | ----------------- |
| Anthropic (Claude) | Cloud | Yes — stored securely | Yes               |
| Ollama             | Local | No                    | No                |
| LM Studio          | Local | No                    | No                |

**Ollama and LM Studio both expose an OpenAI-compatible REST API**, so no separate SDK is needed for each. The backend uses a single configurable HTTP client that points at whichever endpoint the writer has set up.

### Architecture

The architecture differs slightly by provider:

**Cloud (Anthropic)**

```
Electron App  →  POST /api/codex/query  →  Express Server  →  Anthropic API
                                        ←  { answer }      ←
```

A backend server is required to hold the API key securely. The key must never be bundled into the Electron app.

**Local (Ollama or LM Studio)**

```
Electron App  →  POST /api/codex/query  →  Express Server  →  localhost:11434 (Ollama)
                                        ←  { answer }      ←  localhost:1234  (LM Studio)
```

The backend still proxies the request — this keeps the provider-switching logic in one place and avoids CORS issues with direct renderer-to-localhost calls.

### LLM Provider Settings

Add to the `Settings` data model:

```typescript
interface Settings {
  reEntryThresholdHours: 24 | 48 | 168 | null
  llmProvider: 'anthropic' | 'ollama' | 'lm-studio' | null // null = not configured
  anthropicApiKey?: string // Stored encrypted via electron-store
  ollamaBaseUrl: string // Default: 'http://localhost:11434'
  ollamaModel: string // e.g. 'llama3', 'mistral'
  lmStudioBaseUrl: string // Default: 'http://localhost:1234'
  lmStudioModel: string // e.g. 'local-model'
  softCapWarningDismissed: boolean // True once writer dismisses the 50-project warning
}
```

**API key security**: The Anthropic API key is stored via `electron-store` with encryption enabled. It is never logged, never sent to any endpoint other than the Express server, and never exposed in the renderer process.

### Backend Provider Abstraction

The Express server uses a single `llmClient` abstraction that routes to the correct provider:

```typescript
// /server/llmClient.ts

interface LLMClient {
  complete(systemPrompt: string, userMessage: string): Promise<string>
}

function createLLMClient(settings: LLMSettings): LLMClient {
  switch (settings.provider) {
    case 'anthropic':
      return new AnthropicClient(settings.apiKey)
    case 'ollama':
      return new OpenAICompatibleClient(settings.ollamaBaseUrl, settings.ollamaModel)
    case 'lm-studio':
      return new OpenAICompatibleClient(settings.lmStudioBaseUrl, settings.lmStudioModel)
  }
}

// OpenAI-compatible client covers both Ollama and LM Studio
class OpenAICompatibleClient implements LLMClient {
  constructor(
    private baseUrl: string,
    private model: string
  ) {}

  async complete(systemPrompt: string, userMessage: string): Promise<string> {
    const response = await fetch(`${this.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ]
      })
    })
    const data = await response.json()
    return data.choices[0].message.content
  }
}
```

### Story Codex Query Endpoint

The endpoint is provider-agnostic — the client sends the same request regardless of which LLM is configured:

```
POST /api/codex/query
Body: {
  storyState: StoryState,
  projectMeta: { protagonist, genre, premise, antagonizingForce },
  completedMilestones: Milestone[],
  query: string
}
Response: { answer: string }
```

**System prompt** (identical across all providers):

```
You are a story coach assistant with access to a writer's Story State —
a structured record of their story's progress. Answer their question using
only what is present in the Story State. Do not invent details not in the
data. Keep answers to 2–4 sentences. Never suggest the writer change their
story — only reflect back what they have already established.

Story State:
{serialized storyState}

Completed Milestones:
{milestone titles + check-in answer summaries}
```

**Note on local model quality**: Ollama and LM Studio responses vary significantly by model. The system prompt is written to work with smaller models (7B–13B parameter range), but writers should be advised that larger or more capable models will give better Codex answers. The Settings screen can surface a brief note about recommended models.

### Tier 3 Question Generation (V2 enhancement)

In V1, Tier 3 uses template logic. In V2, the LLM generates genuinely personalised questions. Works with any configured provider:

```
POST /api/checkin/tier3
Body: { project: Project, currentMilestone: Milestone, storyState: StoryState }
Response: { question: string }
```

### Settings Screen — V2 Additions

The Settings page gains an **LLM Provider** section:

```
LLM Provider (for Story Codex)
  ○ Not configured
  ○ Anthropic (Claude)    [ API Key: ____________ ] [ Test connection ]
  ○ Ollama                [ Base URL: http://localhost:11434 ]
                          [ Model: ____________ ]   [ Test connection ]
  ○ LM Studio             [ Base URL: http://localhost:1234  ]
                          [ Model: ____________ ]   [ Test connection ]
```

**Test connection** button: sends a minimal ping to the configured endpoint and reports success or failure inline. Helps the writer confirm their local server is running before they try to use the Codex.

If no provider is configured, the Codex drawer shows the V1 readable view with a non-intrusive prompt: _"Connect an LLM in Settings to ask questions about your story."_

### V2 Build Additions

- [ ] LLM settings added to `Settings` type and `settingsStore`
- [ ] Settings page — LLM Provider section with provider picker, fields, and Test Connection
- [ ] Express backend with provider abstraction (`llmClient.ts`)
- [ ] `AnthropicClient` implementation
- [ ] `OpenAICompatibleClient` implementation (covers Ollama + LM Studio)
- [ ] `/api/codex/query` endpoint — provider-agnostic, uses `llmClient`
- [ ] `/api/checkin/tier3` endpoint (optional enhancement)
- [ ] Codex query input UI in the Codex drawer (replaces static read-only view when provider configured)
- [ ] Inline LLM error state in Codex drawer — provider-specific message, query preserved, readable Codex remains visible
- [ ] Streaming response rendering in the drawer
- [ ] Graceful fallback to V1 readable Codex when no provider is configured
- [ ] Rate limiting per project (prevent excessive API calls per session)
- [ ] Anthropic API key encryption in `electron-store`
- [ ] Test connection IPC handler in Electron main process

---

## 10. Key Design Principles for Code

**Never punish absence**

- No time-based data decay of any kind
- No logic that changes a project negatively based on elapsed time
- The re-entry threshold exists to _help_ the writer reorient — it triggers a welcome screen, not a warning
- The threshold defaulting to 48 hours is a starting point, not a judgment

**StoryState is additive only**

- Never remove or overwrite StoryState entries; only append
- `updateStoryState()` merges new data in; it never replaces lists
- This ensures the Codex always reflects the full history of the journey

**electron-store is the single source of truth**

- Zustand is the in-memory cache; `electron-store` is the persistent record
- On app launch, hydrate all Zustand stores from `electron-store` before rendering
- Write to `electron-store` on every meaningful state change (milestone complete, check-in saved, settings updated)

**Rewards are suggestions, not requirements**

- The app never checks whether a writer acted on a reward
- Reward data is stored but has no downstream effect on coaching logic or StoryState

**Framework data is the source of truth for structure**

- Milestone templates live in static data files, not in the store
- A project stores milestone _instances_ (with user answers, resolved prompts, status)
- Coaching content (`whatItIs`, `whyItMatters`) is derived from the template at render time where possible — only override if the writer has customised it

**Fog of War is a display mode, not a data model**

- All milestones are instantiated at project creation regardless of `mapMode`
- `mapMode` controls which milestones are _visible_ in the UI only
- The underlying data is identical for both modes

**Custom milestones are first-class**

- `isCustom: true` milestones skip Tier 2 questions only
- They participate in StoryState updates, rewards, and the Codex identically to template milestones
- No visual or functional second-class treatment in any part of the UI

**Archive is not deletion**

- `status: 'archived'` is a display filter, not data removal
- Archived projects remain fully intact in `electron-store`
- Restore must be a single action with no data loss

**Schema migrations are always forwards-only**

- Launch sequence is strictly ordered: (1) write backup, (2) run migrations, (3) on any throw: restore backup and redirect to `/store-error`
- Each migration is a pure function: `(oldStore) => newStore` — no side effects, no network calls
- Migrations must never lose data; add fields with defaults, never remove fields in V1
- The backup is always written before migrations run — rollback is always possible

**The backup is the writer's insurance policy**

- Rolling backup written after every successful store save
- Auto-backup fires on app close (always) and on launch (if overdue per frequency setting)
- On corruption or migration failure, the restore path is always offered before the reset path
- Manual export and auto-backup give the writer full control over their data
- The app never silently loses a writer's work
