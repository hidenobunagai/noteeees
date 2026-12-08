# Change Log

All notable changes to the "notes" extension will be documented in this file.

Check [Keep a Changelog](http://keepachangelog.com/) for recommendations on how to structure this file.

## [0.17.7] - 2026-12-08

### Fixed

- **Subfolder names**: A configured subfolder name is now also rejected when a segment is a Windows reserved device name (CON, PRN, AUX, NUL, COM1-COM9, LPT1-LPT9, including forms such as `CON.txt`) or ends with a dot or a space, which Windows strips. Such names passed validation before but could not name the same folder on Windows.

## [0.17.6] - 2026-12-03

### Fixed

- **Note filenames**: A leading date/datetime prefix is now stripped from a note title only when it names a real calendar date and, when a time part is present, a real time of day. Names such as `2026-02-30_Topic` or `2026-02-11_25-99_Topic` keep their full name in the sidebar and wiki-link titles instead of losing the bogus prefix.

## [0.17.5] - 2026-10-15

A bug-fix release for the Moments panel and note tags, plus a README demo.

### Fixed

- **Moments**: The empty error banner no longer shows as a red bar above the input, and the search clear button stays hidden until a query is typed. The webview CSP lists a style nonce, so browsers ignore inline `style="display:none"` attributes; both elements are now hidden from the stylesheet / script instead.
- **Tags**: Front matter tags written as a YAML block list (`tags:` followed by `- item` lines, as the default note template does) are now read as separate tags instead of a single `#- item` tag.

### Documentation

- Added a README demo GIF captured from the real Moments webview and Notes views, and switched the architecture diagram to a PNG export.

## [0.17.4] - 2026-10-03

A bug-fix and tooling release: four small correctness fixes in Moments and note
filenames, plus lint/format coverage extended to the webview and build scripts.

### Fixed

- **Moments pins**: `pinEntry` dates are validated with `isValidMomentDate` (and the index required to be an integer) before the pin is persisted, so a malformed webview date can no longer create unresolvable pins.
- **Moments line endings**: Appending a Moment now uses the file's own line endings, so a CRLF day file no longer gains an LF-only line on every append.
- **Moments locale**: The webview `<html lang>` attribute is retargeted on every `update` message, so switching `notes.locale` while the panel stays open no longer leaves screen readers announcing the previous language.
- **Note filenames**: `notes.defaultNoteTitle` tokens are substituted with a replacement function, so `$` sequences (`$&`, `$$`, `` $` ``, `$'`) in a note title stay literal instead of being reinterpreted.

### Changed

- **i18n**: The webview `dateLocale()` is now generated from the host `LOCALE_TAGS` table, removing the duplicated locale-to-BCP-47 mapping that could drift.
- **CI**: The publish workflow fails before uploading when the packaged VSIX lacks `extension/changelog.md`, `extension/readme.md` or `extension/dist/extension.js`.

### Internal

- ESLint now covers `webview/` (with browser and injected webview globals for `no-undef`) and the build scripts (`esbuild.js`, `scripts/`); Prettier now gates `webview/**/*.js` and `webview/**/*.css` (reformatted in place).
- Added the `test:headless` script (`xvfb-run -a bun run test`) for X-less hosts, and named the OS each test command is for in AGENTS.md.
- Documented in `.vscodeignore` why the untracked-file excludes stay (vsce stops consulting `.gitignore` once `.vscodeignore` exists).

## [0.17.3] - 2026-10-02

A stability release: deterministic note ordering, locale-aware date display,
pins that track their Moments entries, and a pinned publish toolchain.

### Fixed

- **Note ordering**: Note files are now sorted with a fixed-locale collator and a code point tie-break instead of the host-default `localeCompare`, so Japanese names order the same way on every machine and the Backlinks panel and duplicate-name wiki-link resolution no longer depend on `LANG` or `readdir` order.
- **Localization**: Tooltips, tag descriptions, quick-pick details and the Latest status now format dates in the `notes.locale` language instead of the OS locale.
- **Moments pins**: Pins are keyed by `date:index` (the entry body line). Editing an entry into a different number of lines, or deleting one, now shifts later pins on the same day with their entries and drops the pin of a deleted entry, so no pin silently points at a neighbour.

### Changed

- **CI**: The publish workflow pins `@vscode/vsce@4.0.0` and `ovsx@1.2.0` (the versions the last successful publish used) instead of fetching latest on every run.

### Internal

- Removed the unused `isAvailable` field (and the `ResolvedPinnedEntryData` type) from resolved pins — it mostly meant "outside the loaded feed window", not "gone", and nothing read it.
- Removed the unused code-review-graph scaffolding (generated configs, hooks, skills and instruction files); the `.gitignore` / `.vscodeignore` entries stay so a reinstall cannot leak the database into the VSIX.

## [0.17.2] - 2026-09-19

A consolidation release: two days of fixes and performance work on top of 0.17.1,
plus test coverage for the previously untested `shared/` helpers and a VSIX that
ships its changelog again.

### Fixed

- **Moments editing**: Front-matter stripping is now a single implementation (`parseNoteBody` in `shared/frontMatter.ts`) that normalizes BOM and CRLF while preserving line counts, so inline edits and deletions in a CRLF, BOM-prefixed or `--- `-delimited file now hit the intended entry instead of silently failing.
- **Moments dates**: Dates coming from the webview are validated before they reach the filesystem, so a malformed value such as `../../x` can no longer escape the notes directory through `fs.writeFile` / `fs.rm`.
- **Moments filters**: Clicking the "All moments" tab clears the active tag and the search query (its pressed state is derived from the filter state instead of always being true), and the pinned section no longer disappears while a search is active.
- **Moments webview**: Error messages get the `.error-banner` class they are styled by, the active tag chip announces "clear tag filter" instead of "Clear search", and the timeline honors `prefers-reduced-motion`.
- **Sidebar**: The pinned tree follows the order saved by `notes.movePinnedNoteUp` / `notes.movePinnedNoteDown` instead of mtime order.
- **Wiki links**: The note file cache is keyed by notes directory, so two folders whose files share relative paths and mtimes (a copied notes folder, a multi-root workspace) can no longer answer with each other's file list.
- **Note filenames**: `notes.defaultNoteTitle` and the `YYYY` / `MM` / `DD` / `HH` / `mm` / `ss` tokens now replace every occurrence instead of only the first.
- **Localization**: The remaining hardcoded UI strings — the Moments "today" heading, the sidebar Pinned / Recent / Tags labels, the backlink and wiki-link labels, the tag tooltip, the `{weekday}` daily-note token and the webview `<html lang>` — now follow `notes.locale`.
- **Settings**: `notes.momentsSubfolder` is validated through `shared/pathSafety`, which now also rejects backslashes and drive letters so one subfolder name means the same thing on Windows and POSIX.

### Changed

- **Performance**: Backlink scans build their basename index once per scan, the sidebar reuses one vault walk per refresh cycle, and the Moments feed reuses parsed entries while the file mtime is unchanged.
- **Build**: `CHANGELOG.md` is shipped in the VSIX again (the Marketplace "Changelog" tab was empty for 0.17.0 / 0.17.1), while `shared/*.ts`, `scripts/`, `webview/` and the agent config files stay out of it.
- **CI**: The publish workflow is gated on `v*` tags and fails when the tag does not match the `package.json` version.

### Internal

- Added `src/test/shared.test.ts`: front matter parsing (LF / CRLF / BOM / unclosed), path containment guards, note file collection, filename date-prefix tokens, and direct coverage for Moments file creation and archiving.
- Removed the dead `renderText` / `escapeHtml` string renderer from the Moments webview, leaving DOM construction as the only render path.
- Brought `shared/` and the build scripts under the lint and Prettier gates, and aligned README / AGENTS.md with the implemented feature set.

## [0.17.1] - 2026-09-18

### Fixed

- **Tags**: Notes now normalize tags to lowercase in addition to NFKC. Inline tags (`#AI`, `#ＴＯＤＯ`) and front-matter `tags:` entries are folded the same way as the Moments webview, so tags that differ only in case or width no longer appear as separate entries in the sidebar tag list.

### Internal

- Removed the unused `notes.dateFormat` setting together with its English and Japanese descriptions.
- Aligned the Bun version to 1.4.0 across `package.json` (`packageManager`) and the CI / Publish workflows.

## [0.17.0] - 2026-09-13

### Removed

- **Task feature**: The extension is now two pillars — Notes and Moments. Removed the Task Dashboard webview, the Moments task Inbox (`Noteeees Moments: Show Moments Inbox`), AI task extraction and enrichment (`notes.aiExtractTasks`, `notes.ai.autoEnrich`), the `Tasks` status bar item (`notes.statusBarTasks`), the `notes.momentsInboxFilter` setting, the `Cmd+Shift+T` dashboard shortcut, the dashboard walkthrough step, and the `notes.openDashboard` / `notes.aiExtractTasks` / `notes.showOpenTasksOverview` commands.

### Changed

- **Moments entries**: A Moment is now a plain `- HH:MM text` line. The `- [ ]` / `- [x]` done checkbox and the `@YYYY-MM-DD` due-date badge and highlighting are gone; existing checked or dated lines still render (the checkbox prefix is ignored).

## [0.16.2] - 2026-09-06

### Fixed

- **Moments webview**: Button hover backgrounds inside the top tab frame now use the same pill radius as the frame, so the square hover highlight no longer sticks out at the rounded frame ends.

## [0.16.1] - 2026-09-05

### Fixed

- **Moments webview**: Active tab highlight (e.g. "All moments") now uses the same pill radius as the surrounding tab frame, so the square highlight no longer sticks out of the rounded frame ends.

## [0.16.0] - 2026-08-30

### Security

- **Note creation**: Validates subfolder paths in `createNewNote` with `isPathInside` to prevent directory traversal via `../` in title input.
- **Daily note template**: Guards relative `dailyNoteTemplate` paths against vault escape.
- **Moments subfolder**: Sanitizes `notes.momentsSubfolder` setting to reject traversal and absolute paths.
- **Watcher**: Uses `isPathInside` for cross-platform moments directory detection instead of fragile string matching.
- **Moments webview**: Replaces `innerHTML` URL string concatenation with `createElement('a')` DOM construction to prevent XSS attribute breakout.

### Changed

- **Shared modules**: Extracted `shared/frontMatter.ts` to deduplicate front-matter stripping regexes across 3 files.
- **File collection**: Unified directory walks to use `shared/collectNoteFiles` (removed duplicate walkers in dashboard collectors).
- **Sidebar**: Deduplicated `buildTagSummary` → `buildSidebarTagGroups` delegation.
- **Constants**: Centralized magic numbers into `src/constants.ts`.

### Fixed

- **AI extraction**: Validates `category`/`priority`/`dueDate` against allowed unions; malformed LLM JSON is now filtered instead of silently passed through.
- **Large vaults**: Throttles concurrent note reads in `notesIndexCache` to avoid `EMFILE`.

### Internal

- Added `license` and `keywords` to `package.json` for marketplace discoverability.
- Enforces `eslint --max-warnings=0` and adds `no-console` guard.
- Replaces `npm-run-all` with `bun --parallel`.
- CI workflow pins `bun-version`.

## [0.15.0] - 2026-08-15

### Security

- **Dashboard**: `openFile` messages from the webview are now restricted to files inside the notes directory (previously only an existence check was performed), matching the guard already used by `notes.openNoteFile`.
- **Moments webview**: The Content-Security-Policy now uses a per-render nonce for `script-src` instead of `'unsafe-inline'`, aligning with the Task Dashboard.

### Fixed

- **Time zones**: Moments/notes extraction and dashboard default dates now use local calendar dates instead of UTC (`toISOString()`), so users in UTC+ regions no longer see off-by-one date ranges around midnight. `shiftDate` and the webview `getDefaultDate` were aligned with `formatDateString`.
- **Localization**: Hard-coded English strings in the Moments panel (empty text, edit/delete failures, delete confirmation, export notification) now use the `notes.locale` dictionary. The dashboard candidate summary no longer joins items with a Japanese ideographic comma (`、`) in English locale.

### Changed

- **Webview maintainability**: Dashboard and Moments webview scripts/styles moved out of giant template literals into real files under `webview/` (`dashboard-script.js`, `dashboard-style.css`, `moments-script.js`, `moments-style.css`), so they get syntax checking, linting, and formatting at authoring time. `scripts/embed-webview.mjs` inlines them into `src/webview/generated.ts` during `check-types`/`compile`/`watch`.
- **Command registration**: All `notes.*` command registrations moved from `extension.ts` into `src/commands.ts` (`registerNotesCommands`), keeping `activate()` focused on wiring services and views.
- **Deduplication**: `stripDatePrefix` is now shared via `shared/noteFilename.ts`; wiki-link file discovery reuses `shared/collectNoteFiles.ts` instead of a third private walker; backlink scans cache file contents by mtime so unchanged notes are not re-read on every editor change.
- **Dashboard startup**: `DashboardPanel.createOrShow` now returns a promise that resolves after the first render, so `notes.aiExtractTasks` no longer relies on a `setTimeout` race.

### Internal

- CI now runs the extension test suite (`xvfb-run bun run test`) in addition to type-checking and linting.
- Enabled `noUnusedLocals` and stricter ESLint rules (`no-unused-vars`, `no-explicit-any`, `consistent-type-imports`), which also removed some dead exports (e.g. `buildDashboardEmptyMessage`).

## [0.14.2] - 2026-08-12

### Fixed

- **Task Dashboard webview**: The i18n dictionary (`I18N`) was injected into the panel HTML as raw body text instead of inside a `<script>` tag, so the dashboard rendered the dictionary source in the page and its initialization failed with a `ReferenceError` on `currentLocale`. It is now wrapped in a nonce'd script block. (Introduced in 0.13.0 by the localization work.)

## [0.14.1] - 2026-08-11

### Changed

- **Packaging**: The published VSIX no longer bundles non-runtime files — the `.code-review-graph/` database (~6.4 MB) and AI agent configs (`CLAUDE.md`, `.cursorrules`, `.mcp.json`, `.claude/`, `.gemini/`, etc.). The extension package shrank from ~7.4 MB to ~1 MB.

## [0.14.0] - 2026-08-11

### Removed

- **notes-mcp**: Removed the bundled MCP server and all related build/test tooling (`compile:mcp`, `test:mcp`, the CI `mcp-tests` job, and the README "Supercharge with MCP" section). The server was designed for workplace AI-agent access to notes, but the workplace environment cannot run `bun` (required to build and launch it), so it was removed. The extension never depended on it at runtime — its features (Dashboard, Moments, search, Copilot task enrichment) are unaffected, and the `shared/` modules (`taskSyntax`, `taskTypes`, `collectNoteFiles`, `pathSafety`) remain in use by the extension.

## [0.13.0] - 2026-08-05

### Added

- **Localization**: New `notes.locale` setting (`auto` / `en` / `ja`) selects the UI language for webviews, notifications, quick picks, and the status bar. `auto` follows the VS Code display language. Command titles, view names, walkthrough steps, and setting descriptions are localized via `package.nls.json` / `package.nls.ja.json`.
- **Moments date jump**: Calendar button in the Moments topbar jumps the feed to any past date, with a "Back to today" chip to return.
- **Moments full-range search**: Searching in the Moments panel now scans every Moments file instead of only the loaded recent feed.
- **Status bar toggle**: New `notes.statusBarTasks` setting hides the Tasks status bar item.
- **Walkthrough**: Added a Task Dashboard step to the welcome walkthrough.

### Changed

- **Dashboard refresh**: The dashboard webview now updates in place via `postMessage` instead of reloading the full HTML, preserving scroll position and focus during task toggles and file saves.
- **Atomic appends**: Moments, task creation, and MCP `add_moment` / `add_task` / `append_to_note` use `fs.appendFile` (O_APPEND) instead of read-modify-write, preventing lost updates under concurrent writers.
- **Sidebar performance**: Note indexing is cached by mtime (`notesIndexCache`), so sidebar refreshes no longer re-read every markdown file.
- **Copilot model cache**: The model list is cached for 60 seconds instead of being re-queried on every dashboard refresh.
- **MCP configuration**: `MOMENTS_SUBFOLDER` environment variable keeps the MCP server in sync with `notes.momentsSubfolder`. The task cache database moved from the notes directory to the OS temp directory.

### Fixed

- **Moments inbox button**: The "Task inbox" button in the Moments topbar was not wired to any action; it now opens the Moments Inbox overview.
- **MCP `create_note`**: Resolves unique filenames so two notes created in the same second no longer overwrite each other.
- **MCP limits**: `search_notes`, `get_recent_notes`, `get_notes_by_date`, `list_notes`, and `get_tasks` clamp oversized `limit` values.
- **CSP**: The Moments panel now ships a Content-Security-Policy header.
- **Template picker**: Template selection no longer depends on English label text, so it works correctly in Japanese.

## [0.12.0] - 2026-06-30

### Changed

- **TypeScript strictness**: Enabled stricter TypeScript checks (`strict`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noUnusedParameters`) in both root and MCP configurations to catch potential bugs earlier.
- **Shared file collection**: Consolidated duplicate note file walking logic into `shared/collectNoteFiles.ts`, used by both the VS Code extension and MCP server.
- **WikiLink caching**: Added file signature-based caching to wiki link resolution to avoid redundant file system scans.
- **Task regex unification**: Aligned dashboard and MCP task parsing by importing `TASK_RE` from the shared `taskSyntax` module.
- **Parallel note indexing**: Refactored `buildIndexedNotes()` to use `Promise.all()` for concurrent file reads, improving performance on large note collections.

### Fixed

- **Extension activation**: Updated activation event from `onCommand:notes.runSetup` to `onStartupFinished` for more reliable extension initialization.

## [0.11.0] - 2026-06-11

### Added

- **Modern UI Icons in Webviews**: Replaced legacy, filled SVG icons and emojis (like 📌 or 🔍) in the Task Dashboard and Moments Panel with unified, crisp stroke-based SVG icons (Feather/Lucide style) for a cleaner, consistent visual style.
- **Premium Webview UX Design**: Added Glassmorphism styling with backdrop blurring to panels and sticky headers, interactive transitions to KPI chips and action buttons, a visual timeline path with hover-highlight dots in Moments, and smooth checkbox toggle animations in the dashboard.

## [0.10.0] - 2026-05-27

### Added

- **AI Task Auto-Enrichment on Save**: Implemented automatic AI task categorization, prioritization, and time estimation on file save when `notes.ai.autoEnrich` is enabled. Hand-written markdown tasks (`- [ ]`) are processed in the background using GitHub Copilot Chat models, and metadata is cached to avoid duplicate API calls.
- **Task Dashboard Integration**: Hand-written tasks enriched with metadata are now rendered with modern color-coded badges for category, priority, and estimated time directly on the Task Dashboard.

## [0.9.9] - 2026-05-27

### Added

- **WikiLink alias support**: Added full support for the pipe syntax (`[[Target|Alias]]`) in markdown WikiLinks, enabling custom link display names in markdown text.
- **Improved WikiLink navigation**: Hardened definition provider (F12) and document link resolvers to correctly extract and jump to the target file when aliases are present.
- **Enhanced backlinks detection**: Updated backlink parsing to correctly identify and include alias-based WikiLinks under the Target note's Backlinks view.

## [0.9.8] - 2026-05-02

### Changed

- **Moments topbar redesign**: Refined the Moments header with a date label, live moment count badge, grouped SVG action buttons, and a search field with clearer affordances.
- **Moments visual consistency**: Unified the Moments webview header and filter styling around shared accent, muted, border, and surface design tokens for a more cohesive look across themes.

### Fixed

- **Dashboard candidate-add failure coverage**: Updated the dashboard add-extracted-task failure ACK test to match the extracted message handler architecture, keeping release validation green after the refactor.

## [0.9.7] - 2026-05-02

### Changed

- **DashboardPanel internals further split**: Extracted message handler into `dashboardMessageHandler.ts`, webview CSS into `dashboardWebviewCss.ts`, and webview JS into `dashboardWebviewScript.ts`, shrinking the monolithic `dashboardPanelHtml.ts` from ~2390 to ~90 lines.
- **Shared task type**: Introduced `shared/taskTypes.d.ts` with a common `BaseTask` interface, now extended by both `DashTask` (dashboard) and `TaskRow` (MCP server) to keep task shapes consistent.

### Added

- **Test coverage for extraction status messages**: Added pure-function tests for `buildExtractedTaskStatusMessage` and `buildExtractedTaskFailureMessage` covering all filter-result combinations and failure reasons.

## [0.9.6] - 2026-04-17

### Changed

- **Shared task and due-date parser**: Centralized task and due-date syntax into a single shared module used by both the VS Code extension and the notes-mcp server, aligning the Dashboard and Moments webviews with the same parsing rules.
- **Dashboard internals split**: Extracted task persistence, candidate extraction, and dismissed-task storage into dedicated modules (`dashboardTaskPersistence.ts`, `dashboardExtraction.ts`, `dashboardDismissedTasks.ts`) to keep `DashboardPanel` a thin coordinator.
- **Test suite decomposition**: Moved Dashboard, Moments, and task-syntax tests into dedicated suites and stabilized the asynchronous candidate-add ACK test.
- **Docs and scripts alignment**: Clarified `notes.notesDirectory` / `notes.workspaceNotesDirectory` behavior in the README and aligned packaging scripts with Bun usage.

### Fixed

- **Extension packaging**: Excluded local `.playwright-mcp/` artifacts from the published VSIX so marketplace releases no longer ship Playwright MCP session files.

## [0.9.4] - 2026-04-15

### Fixed

- **Moments AI extraction parsing**: Fixed `From Moments` failing with "AI抽出に失敗しました。少し待ってからもう一度お試しください。" when GitHub Copilot returned a valid JSON array wrapped in explanatory text or a fenced `json` block.

## [0.9.3] - 2026-04-12

### Changed

- **Dashboard action icons**: Saved task rows in the Task Dashboard now use compact icon buttons for `Edit`, `Open`, and `Delete`, matching the existing Moments action style while keeping the narrow `More` menu text-based.

## [0.9.2] - 2026-04-09

### Fixed

- **Candidate Add/Dismiss buttons unresponsive**: Fixed a bug where clicking "Add" or "Dismiss" on AI-extracted candidate tasks had no effect because the candidate block's click listener only handled error dismissals. The handler now also delegates `add-candidate` and `dismiss-candidate` actions.
- **Task edit "Task text cannot be empty" error**: Fixed a bug where clicking Save on an edited task always showed "Task text cannot be empty" because `closest("[data-task-id]")` returned the Save button itself instead of the parent `<article>`, causing the textarea lookup to fail.

## [0.9.1] - 2026-04-09

### Fixed

- **Task edit "Task text cannot be empty" error**: Fixed a bug where clicking Save on an edited task always showed "Task text cannot be empty" because `closest("[data-task-id]")` returned the Save button itself instead of the parent `<article>`, causing the textarea lookup to fail.

## [0.9.0] - 2026-04-08

### Added

- **CI/CD pipeline**: GitHub Actions workflow for automated typecheck, lint, format, and MCP tests on every push/PR.
- **Prettier code formatting**: Integrated Prettier with ESLint-Prettier config; all files formatted with `format`/`format:check` scripts.
- **Security tests**: 14 new tests for webview message validation and MCP path traversal protection.
- **MCP server tests**: Expanded from 22 to 36 tests covering tag extraction, search ranking, and edge cases.

### Changed

- **Async I/O migration**: Converted all synchronous `fs` operations to async `fs/promises` across both the MCP server and VS Code extension, preventing extension host thread blocking during file reads/writes.
- **Dashboard panel modularization**: Split the 4000+ line `dashboardPanel.ts` monolith into 7 focused modules (`dashboardTaskCollector`, `dashboardTaskUtils`, `dashboardExtractLayout`, etc.).
- **Shared utilities consolidated**: Deduplicated `escAttr` function across dashboard and moments panels; unified MCP `TAG_RE` regex with CJK character range support.
- **MCP path traversal protection**: Added `isPathInside()` and `resolveSafeFilePath()` validation to all MCP tool handlers; SQL LIMIT clauses parameterized; deprecated `is_task` parameter removed from `add_moment`.
- **Webview message validation**: Replaced unsafe `as` type casts with `typeof` runtime checks across all webview message handlers; `openNoteFile` restricted to notes directory paths.

### Fixed

- **MCP tag regex**: CJK character range (`\u3040-\u9FFF`) was missing from the tag extraction regex, causing Japanese hashtags to not be matched correctly in some edge cases.

## [0.8.5] - 2026-04-08

### Fixed

- **Delete button not working**: Fixed an issue where the Delete button on tasks was unresponsive due to `window.confirm()` being blocked in VS Code's sandboxed webview. Removed the confirmation dialog; tasks are now deleted immediately when the Delete button is clicked.

## [0.8.4] - 2026-04-08

### Fixed

- **Moments extraction range**: Fixed "From Moments" to properly extract from all dates in the selected range (default 7 days) instead of only checking the first date.

## [0.8.3] - 2026-04-08

### Fixed

- **Extract button regression**: Fixed v0.8.2 regression where "From Moments" and "From Notes" buttons were unresponsive due to browser script referencing a removed DOM element.

## [0.8.2] - 2026-04-06

### Changed

- **Task Dashboard polished design**: VS Code-native dark theme styling with improved buttons, inputs, and transitions.
- **Extract default range**: Changed from single-day to past 7 days by default, with advanced panel for custom ranges.
- **AI Model selection**: Added dropdown to select from available GitHub Copilot models (auto-select by default).

## [0.8.1] - 2026-04-06

### Fixed

- **Task Dashboard initialization**: Fixed a JavaScript error where `syncHeaderDate()` was called but the function no longer existed, preventing the task list from rendering on initial load.

## [0.8.0] - 2026-04-05

### Changed

- **Task Dashboard minimal redesign**: Ultra-compact action-first UI. Single-line task input with Enter-to-add. Compact inline extract controls (`From Moments`, `From Notes`). Removed analytics strip, date labels, and heavy card layouts for maximum clarity. All saved tasks visible immediately with simplified filter bar.

## [0.7.0] - 2026-04-05

### Changed

- **Task Dashboard simplified redesign**: Rebuilt the dashboard into a calmer, action-first workspace. Filters reduced from 9 to 4 (`All`, `Today`, `Planned`, `Done`). Extracted candidates now appear inline directly below `Extract` instead of inside the main task list. Header KPI chips are now non-interactive summary displays. Added candidate persistence with re-extract ordering, block-level candidate failure display with dismiss button, and narrow-width `More` menu for saved-task rows at ≤720px.

## [0.6.3] - 2026-04-04

### Fixed

- **Task Dashboard actions**: Fixed a webview inline-script syntax error that prevented the dashboard from finishing initialization, which could make `Add Task`, `Extract`, `Refresh`, and other click actions appear completely inert.
- **Dashboard regression coverage**: Added a parseability test for the generated dashboard webview script so future template changes cannot silently ship another initialization-breaking script error.

## [0.6.2] - 2026-04-04

### Fixed

- **Task Dashboard extract feedback**: When `From Moments` cannot use GitHub Copilot Chat or the extraction request fails, the dashboard now shows an explicit status message instead of silently ending with no visible candidates.
- **Candidate empty-state clarity**: The `Candidate` view now explains that saved tasks remain available in other filters, which reduces the confusion when `OPEN` counts remain non-zero while no extracted candidates are visible.

## [0.6.1] - 2026-04-04

### Fixed

- **Task Dashboard extract stability**: Hardened candidate-state migration and extract-result filtering so malformed persisted or extracted candidate data no longer breaks the dashboard webview or makes `From Moments` extraction appear inert.
- **Legacy candidate migration**: Preserved legacy Notes candidate source metadata from both `sourceLabel` and `sourceNote` while keeping malformed candidate entries safely ignored during migration.

## [0.6.0] - 2026-04-03

### Changed

- **Task Dashboard listboard redesign**: Rebuilt the dashboard into a denser list-first workspace with `All` as the default view, a dedicated top `Candidates` section, compact KPI chips, and a thin analytics strip so the full task landscape is visible immediately.
- **Task Dashboard capture flow**: Moved `Quick Add` and AI extraction into a shared top action bar, tightened saved-task and candidate rows into a denser two-line rhythm, and kept duplicate candidates dismissible while clearly disabling duplicate adds.

### Fixed

- **Task Dashboard empty states**: Added clearer empty-state guidance for `All`, `Attention`, and `Candidate`, preserved legacy `focus` compatibility during the filter transition, and kept zero-value analytics visuals visible instead of collapsing away.

## [0.5.1] - 2026-04-03

### Fixed

- **Extension packaging**: Excluded local `.worktrees/` directories from the published VSIX so marketplace releases no longer ship temporary development worktrees or their extra weight.

## [0.5.0] - 2026-04-03

### Changed

- **Task Dashboard redesign**: Rebuilt the dashboard as a denser command-center workspace with a compact header, KPI strip, unified task/candidate list, and analytics moved into a supporting lower band for faster scanning.
- **AI candidate intake**: Moments and Notes candidates now live directly in the main list with a dedicated `Candidate` filter, shared duplicate handling, and rollback-safe add behavior when saving fails.

## [0.4.13] - 2026-04-02

### Changed

- **Extension packaging**: Trimmed the published VSIX by excluding `.opencode/`, `AGENTS.md`, and source maps from marketplace builds so installs stay cleaner and lighter.

### Fixed

- **Build quality**: Removed the remaining ESLint curly-brace warnings so the extension now packages with a clean lint pass.

## [0.4.12] - 2026-04-02

### Fixed

- **Task Dashboard UI**: Reworked the AI Extract inputs so each `Extract` button now sits on its own row below the date field(s). This avoids the cramped side-by-side layout in the Composer sidebar and keeps clear spacing even in narrow panel widths.

## [0.4.11] - 2026-04-02

### Fixed

- **Task Dashboard UI**: Fixed flexbox spacing issues where "Extract" buttons and calendar inputs touched each other without a margin. Used native `gap` and `flex-shrink: 0` to ensure buttons remain correctly sized without squishing in narrow panels.

## [0.4.10] - 2026-04-02

### Fixed

- **Task Dashboard UI**: Fixed spacing and alignment issues for date input fields and "Extract" buttons in the "From Moments" and "From Notes" sections within the Composer card. The input boxes and buttons no longer touch each other, and layout components behave as expected without flexbox spacing squish issues.

## [0.4.9] - 2026-04-01

### Fixed

- **Task Dashboard UI**: Fixed layout issues in the AI Extracted Tasks results. Titles, metadata, and badges are now stacked vertically, and action buttons cleanly align to the bottom right. Input fields in the "From Notes" section now scale correctly without horizontal squishing or unwanted wrapping.

## [0.4.8] - 2026-04-01

### Changed

- **Task Dashboard UI**: Merged the "Extract from Moments" and "Extract from Notes" cards into the main Composer section. The unified interface is cleaner and makes it easier to add new tasks or pull candidates via AI without jumping between separate cards.

## [0.4.7] - 2026-04-01

### Fixed

- **Task Dashboard layout**: Extracted the Analytics section (Next 7 days & Category balance) out of the right side-column. It now spans horizontally below the top summary metrics to balance the page weight. The layout is significantly cleaner and more structured, preventing all cards from stacking awkwardly in a single column when the main task workspace is short.

## [0.4.6] - 2026-04-01

### Fixed

- **Task Dashboard layout**: Fixed "Next 7 days" card spacing and alignment. The right sidebar width is now correctly constrained, and the graph layout expands naturally without artificial gaps. Unused spacing variables for zero-value tasks in charts were also refined for a cleaner look.

## [0.4.5] - 2026-04-01

### Fixed

- **Task Dashboard card spacing**: Removed duplicate spacing caused by `.card + .card` margin-top conflicting with flex `gap` in `.analytics-grid`. Removed extra `margin-top` inline style from "Notes Intake" card for consistent 16px spacing throughout.
- **Composer card spacing**: Introduced `.composer-body` flex wrapper with uniform `gap: 12px`, eliminating inconsistent spacing from mixed `margin-bottom` and inline `margin-top` styles.
- **Task add bug**: After clicking "Add Task", the textarea is now immediately cleared. The filter automatically switches to `backlog` (date-less tasks) or `all` (dated tasks) so the newly created task is always visible instead of being hidden by the default Attention filter.

## [0.4.4] - 2026-03-30

### Fixed

- **Task Dashboard spacing**: Added `margin-top` to `.analytics-grid` for proper spacing above "Next 7 days" card. Unified `.inline-fields` margin-bottom to 12px for consistent button spacing.

## [0.4.3] - 2026-03-30

### Fixed

- **Task Dashboard spacing**: Added `margin-bottom: 12px` to `.field-compact` and `margin-bottom: 16px` to `.inline-fields` CSS classes to ensure proper spacing between input fields and buttons.

## [0.4.1] - 2026-03-30

### Fixed

- **Task Dashboard spacing**: Increased margin-top for "Extract Tasks" and "Extract from Notes" buttons from 16px to 24px for better visual separation from input fields.

## [0.4.0] - 2026-03-29

### Added

- **Extract from Notes**: New AI feature to extract tasks from regular notes (not just Moments) with date range filtering. The Task Dashboard now includes a "Notes Intake" section alongside "Moments Intake" for extracting actionable items from your note archives.
- Cross-source deduplication: Tasks extracted from notes are automatically checked against existing tasks to prevent duplicates, using the same filtering logic as Moments extraction.

### Changed

- AI Extract functionality now supports both Moments and regular notes as sources, using the same UI patterns and extraction logic for consistency.

## [0.3.1] - 2026-03-29

### Fixed

- **Task Dashboard layout**: Added proper spacing between the "Moments Source Date" field and the "Extract Tasks" button for better visual separation.

## [0.3.0] - 2026-03-28

### Changed

- **Task Dashboard simplification**: Removed the `Plan My Day` workflow and refocused the dashboard on manual task management, workload visibility, and task extraction from Moments.
- **Task dashboard naming**: The main dashboard entry points now use `Task Dashboard` / `Tasks` labels for a simpler mental model in the command palette, status bar, and Moments shortcut.

## [0.2.4] - 2026-03-28

### Changed

- **Upcoming load chart**: The dashboard's weekly analytics card now shows the next 7 days of scheduled task load instead of the previous 7 days, using each task's due date when present so forward planning is more actionable.

## [0.2.3] - 2026-03-27

### Fixed

- **Moments inline due date highlighting**: `@YYYY-MM-DD` mentions in Moments now render with the same inline highlight treatment that was intended for due dates inside the feed cards.

## [0.2.2] - 2026-03-27

### Changed

- **AI Extract de-duplication**: Extracted task candidates now suppress items that already exist in your task files, so older posts do not keep resurfacing as the same suggestion.
- **Candidate snoozing**: AI Extract now lets you hide a suggestion for now, and the dashboard remembers that choice per notes vault for 30 days.

### Fixed

- **Workspace noise**: Removed the tracked `excalidraw.log` file from the repository and added it to `.gitignore`, because it is an external Excalidraw MCP runtime log rather than an extension asset.

## [0.2.1] - 2026-03-27

### Changed

- **Extension icon refresh**: Replaced the previous rounded-square app tile with a transparent layered-notes icon so the marketplace listing reads more like a native extension icon.

## [0.2.0] - 2026-03-27

### Added

- **AI Task Composer**: Create new tasks directly from the dashboard into `tasks/inbox.md` or any `tasks/YYYY-MM-DD.md` file, so task capture is no longer limited to the current day.
- **Dashboard task triage**: Tasks are now grouped into Overdue, Today, Upcoming, Scheduled, Backlog, and Done sections with search and one-tap filters for faster review.
- **Dashboard editing workflow**: Existing tasks can now be edited inline, including text and due date updates, then opened at the source line when deeper editing is needed.

### Changed

- **AI Task Dashboard rebuilt**: The dashboard is now a full task cockpit instead of a passive summary panel, with clearer hierarchy, compact analytics, and dedicated creation / AI assist areas.
- **Plan My Day**: Planning now prioritizes overdue, current, upcoming, and backlog work instead of only tasks tied to today's note.
- **AI Extract**: You can now choose which day's Moments file to analyze and add extracted tasks into the current dashboard save target.

### Fixed

- **Task management bottlenecks**: Resolved the practical blockers where tasks could only be added for the current day, could not be edited from the dashboard, and were hard to scan in larger lists.

## [0.1.21] - 2026-03-27

### Fixed

- **Moments due date highlighting**: `@YYYY-MM-DD` due dates in Moments entries are now displayed with an inline orange pill badge, matching the style of `#tag` highlighting.

## [0.1.17] - 2026-03-26

### Added

- **Due date syntax in Moments**: Write `@2026-03-31` anywhere in a Moments entry (or existing `📅YYYY-MM-DD` / `due:YYYY-MM-DD`) to set a due date. The date is shown as a badge in the AI Task Dashboard and is preserved when adding extracted tasks to `tasks/YYYY-MM-DD.md`.
- AI Extract now returns a `dueDate` field for each task and includes the date in the AI prompt context.

## [0.1.16] - 2026-03-26

### Fixed

- **AI Task Dashboard buttons**: Refresh, Plan My Day, AI Extract, and Add task buttons were silently blocked by Content Security Policy. Replaced all inline `onclick`/`onchange` event handlers with `addEventListener` and event delegation to comply with the webview CSP.

## [0.1.15] - 2026-03-26

### Added

- **AI Task Dashboard** (`Cmd+Shift+T`): New editor panel showing today's tasks, a 7-day weekly overview bar chart, and category breakdown from all your Notes files. Powered by GitHub Copilot — no separate API key required.
- **Plan My Day**: Button inside the dashboard that asks Copilot to generate a time-blocked schedule from today's open tasks.
- **AI Extract**: Button inside the dashboard that scans today's Moments for hidden action items and adds them to `tasks/YYYY-MM-DD.md`.
- **AI status bar item**: Shows `AI Tasks` in the VS Code status bar; updates to a spinner while AI is processing. Click to open the dashboard.
- **Auto-refresh**: Dashboard automatically refreshes whenever a `.md` file changes in your notes directory.
- **MCP task tools**: Five new MCP tools — `get_tasks`, `get_task_stats`, `update_task_status`, `add_task`, `get_reminders` — let AI agents read and mutate your task list over the Model Context Protocol.
- **AI settings**: `notes.ai.autoEnrich` and `notes.ai.autoPlanDay` configuration properties added.
- New commands: `Noteeees: AI - Plan My Day` and `Noteeees: AI - Extract Tasks from Today's Moments`.

### Changed

- **Moments**: Posts are now plain timeline entries (`- HH:MM text`) with no checkboxes. Task management moves entirely to the AI Task Dashboard. Existing `- [ ]` / `- [x]` entries remain readable but are no longer created by the composer.

## [0.1.14] - 2026-03-25

### Changed

- **Moments composer**: The quick-capture input now stays pinned directly below the topbar, so posting feels more like a social feed while the timeline scrolls underneath it.

## [0.1.13] - 2026-03-21

### Changed

- **Moments cards**: Task checkboxes now align with the header metadata instead of sitting in a separate left gutter, which improves scanability in the narrow panel.
- **Moments polish**: The active hashtag filter now appears as a chip beside search, and the time / due / action header treatments are more compact and consistent in the narrow webview.

### Fixed

- **Moments setup edge cases**: Infinite scroll no longer gets stuck, and task toggles now surface a setup error instead of appearing to succeed when the notes directory has not been configured yet.

## [0.1.12] - 2026-03-19

### Fixed

- **Moments feed performance**: Lazy loading no longer reads every older Moments file on each refresh, which keeps the feed responsive on larger histories.

## [0.1.11] - 2026-03-19

### Changed

- **Moments feed**: Older days load automatically as you scroll downward, so the recent feed is no longer capped to a fixed day window.

## [0.1.10] - 2026-03-19

### Changed

- **Moments**: Multiline posts now preserve internal line breaks in the feed, editor, and inbox instead of losing everything after the first line.
- **Moments header**: The All, Open, and Inbox controls now use compact icon buttons so hashtag filters have more room.

### Fixed

- **Moments parsing**: Entry parsing and mutation now treat a post as a block, so editing and deleting multiline entries keeps the full text intact.

## [0.1.9] - 2026-03-18

### Fixed

- **Extension packaging**: The published VSIX now excludes local-only `.github/` and `.superset/` folders, so marketplace packages no longer ship machine-specific tooling metadata.

## [0.1.8] - 2026-03-18

### Changed

- **Moments card actions**: Regular posts now show `Edit`, `Pin`, and `Delete` in a steadier order, and the Pin action stays subtly visible at rest so the header no longer leaves a dead gap on the far right.
- **Pinned Moments**: The active Pin button keeps its accent treatment while sharing the same tighter header rhythm as regular posts.

## [0.1.7] - 2026-03-18

### Changed

- **Moments cards**: Edit, Delete, and Pin controls now sit in the card header beside the time metadata, keeping actions in the top-right while preserving the left checkbox column.
- **Pinned Moments**: Pinned cards follow the same header action placement as regular Moments cards for a more consistent layout.

## [0.1.6] - 2026-03-18

### Fixed

- **Pinned Moments**: Pinned posts now keep the same checkbox column and left alignment as regular Moments entries, so pinning no longer makes checkability disappear or shifts content left.
- **Pinned state sync**: Pinned posts now resolve their latest text, time, and open/done state from the live Moments feed, keeping the pinned section visually consistent with the source entry.

## [0.1.5] - 2026-03-18

### Changed

- **Moments**: Every Moment is now treated as a checkable post, so the feed keeps a consistent left edge and any item can be marked open or done inline.
- **Moments Inbox**: The `Open` view and Inbox now work from post completion state instead of a separate task-only entry type.

### Fixed

- **Moments compatibility**: Legacy `- HH:mm text` lines are still read as unchecked posts, but new writes and edits normalize to checkbox-based lines so the format stays consistent over time.
- **MCP write path**: `add_moment` now writes the unified checkbox-based Moments format instead of reintroducing legacy non-checkbox lines.

## [0.1.4] - 2026-03-14

### Changed

- **Moments**: Pinned entries are now hidden from the regular timeline. They appear only in the Pinned section at the top. Day sections where all entries are pinned are omitted entirely.

## [0.1.3] - 2026-03-14

### Changed

- **Moments**: Each entry is now displayed as a card with a border and rounded corners, matching the input area style. Cards have horizontal margins and gap between them for clearer visual separation.

## [0.1.2] - 2026-03-14

### Fixed

- **Moments**: Pinned entries now show a uniform blue highlight on all 4 sides. Previously `border-left: 2px` caused an L-shaped artifact (left + bottom corner appeared blue; top and right had nothing) and slightly reduced inner content width. Replaced with `box-shadow: inset` which is layout-neutral.

## [0.1.1] - 2026-03-14

### Fixed

- **Moments**: Clicking Send no longer fails to post. A missing `if (editingEntryKey)` guard in the render loop caused a JavaScript ReferenceError on every panel update, preventing entries from appearing after sending.

## [0.1.0] - 2026-03-14

### Added

- **Wiki-style links**: `[[Note Title]]` syntax with click navigation, Cmd+Click definition provider, `[[` autocomplete, and a Backlinks sidebar panel showing all notes that link to the current file (#2)
- **Full-text search in Moments**: Real-time search box in the Moments panel header; works alongside hashtag filters with AND logic (#3)
- **Moments → Note export**: Select mode with per-entry checkboxes; "Export as Note" creates a grouped markdown note and opens it in the editor (#5)
- **Daily Note**: `notes.openDailyNote` command (`Cmd+Shift+D` / `Ctrl+Shift+D`) opens today's note or creates it from a configurable template; supports `{date}`, `{weekday}`, `{time}` tokens (#4)
- **Moments entry pinning**: 📌 pin button per entry; pinned entries appear in a dedicated section at the top of the feed; persisted via extension globalState (#9)
- **Task due dates**: `📅YYYY-MM-DD` or `due:YYYY-MM-DD` syntax in tasks; overdue tasks highlighted in red, today's tasks in orange; new "Overdue" inbox filter (#10)
- **MCP write tools**: `create_note`, `append_to_note`, `add_moment` tools for AI agents to write notes and moments (#1)
- **MCP SQLite index**: Search index persisted in `.noteeees-index.db`; only changed files are re-read on each query (#12)
- **MCP file watcher**: Automatic cache invalidation when `.md` files change in the notes directory (#6)
- **Workspace notes directory**: `notes.workspaceNotesDirectory` setting (resource scope) overrides the global notes directory per workspace (#8)
- **Moments archiving**: `notes.archiveMoments` command moves Moments files older than `notes.momentsArchiveAfterDays` (default 90) to `moments/archive/YYYY-MM/` (#13)

### Changed

- **`momentsPanel.ts` refactored**: Split 1800-line file into `src/moments/types.ts`, `config.ts`, `fileIo.ts`, `taskOverview.ts`, `dueDates.ts`, and `panel.ts`; `momentsPanel.ts` is now a re-export barrel (#7)
- **Timestamp collision prevention**: Note filenames now include seconds (`HH-mm-ss`); a `-2`, `-3`… suffix is appended if a collision still occurs (#14)
- **Inbox filter cycle extended**: "All → Open → Done → Overdue → All"

### Fixed

- Increased unit test coverage for pure functions in `noteCommands.ts`, `moments/fileIo.ts`, `moments/config.ts`, and `moments/dueDates.ts` (#11)

## [0.0.47] - 2026-03-13

### Fixed

- **Moments UI**: Fixed an alignment issue where the task checkbox got pinned to the top instead of remaining vertically centered with the text.

## [0.0.46] - 2026-03-13

### Changed

- **Moments UX**: Unified the Enter-key behavior: Editing a moment now follows your configured "Send on Enter" setting (matching the new message input area).
- **Moments UI**: Removed redundant hints about shortcut keys to clean up vertical space.

## [0.0.45] - 2026-03-13

### Changed

- **Moments UI**: Aligned non-task moments text with tasks for a cleaner feed and replaced inline action text buttons ("Edit", "Delete", "Make Task") with sleek SVG icons corresponding to native VS Code Codicons.

## [0.0.44] - 2026-03-13

### Changed

- **Moments UI**: Redesigned the Moments input area to a modern, unified container, mimicking the GitHub Copilot Chat layout. Features a clean outline focus state, an embedded "Add as task" checkbox, and a send icon button.

## [0.0.43] - 2026-03-13

### Added

- **Walkthrough Guide**: Added a welcoming step-by-step walkthrough to help new users configure settings and start taking notes quickly.
- **Improved Empty States**: Moments panel now displays better empty states and clearer instructional hints.
- **Search and Create Flow**: You can now seamlessly create a new note directly from the Quick Pick search if no matching note exists.
- **Rich Sidebar Tooltips**: Extension sidebar now uses Markdown to preview file paths, tags, recent updates, and excerpts neatly while hovering.

### Improved

- Webview UI Toolkit was integrated into the Moments UI for better native VS Code feeling.
- Various icons across the sidebar (Pinned/Recent/Tags) have been updated to represent content types correctly.
- Action icons correctly display inline and hover correctly for standard Context Menus.

## [0.0.42] - 2026-03-13

### Improved: Moments task card polish and Japanese hashtags

- Task checkboxes in Moments cards are now vertically centered against the full card content for a cleaner scan line.
- Moments, inline note tags, and notes-mcp search now support Japanese hashtags.
- Full-width and compatibility hyphens in hashtags are normalized, so visually similar tag variants resolve to the same tag.

## [0.0.41] - 2026-03-12

### Improved: Moments note-task toggle

- Task entries now expose `Make Note`, so Moments can move both directions between regular notes and tasks without retyping.

## [0.0.40] - 2026-03-11

### Improved: Moments can become tasks later

- Regular Moments now expose a `Make Task` action in the feed, so you can promote an existing thought into an open task without retyping it.

## [0.0.39] - 2026-03-11

### Improved: Moments hashtag feed filters

- Hashtags inside Moments entries are now clickable, so you can jump into a tag-specific recent feed directly from the post body.
- Active hashtag filters are shown in the header and can be cleared without leaving the Moments view.

## [0.0.38] - 2026-03-10

### Fix: Notes directory stays local per machine again

- `Run Setup` now stores the selected notes folder in extension-local machine storage again, instead of relying on the synced settings path as the primary source.
- Older `notes.notesDirectory` values are migrated into local storage and then cleared so Mac and Windows setups stop overriding each other.

### Changed: Moments continuous feed

- The Moments panel no longer uses left-right day navigation and now behaves like a continuous recent feed from today backward.
- The top bar now keeps only feed-level actions, and the editor shortcut opens today's raw Moments file.

## [0.0.37] - 2026-03-10

### Improved: Moments multi-day feed layout

- The Moments panel now shows a stacked multi-day feed instead of a single-day-only timeline, so recent days are easier to scan in one pass.
- Header actions such as `Inbox`, `Open`, and `Today` are now centered for a more balanced layout in narrow sidebar widths.
- Day labels now stay sticky while scrolling, and the feed window can be adjusted with the new `notes.momentsFeedDays` setting.
- Task creation and completion now use simpler checkbox-style controls in both the composer and the feed, reducing the need for separate Task / Mark Done button labels.

### Improved: notes-mcp search strategy and ranking

- `structure_search_notes` now supports `search_strategy` with `auto`, `classic`, and `hybrid_bm25` modes.
- Hybrid ranking now uses BM25-style body scoring while keeping tag, filename, title, and recency signals from the classic strategy.
- notes-mcp now reuses an in-process search index cache so repeated MCP searches avoid re-reading every Markdown file on each request.
- `structure_search_notes` now supports `explain` and `bm25` options for controlling explanation verbosity and BM25 tuning.
- Added notes-mcp dedicated search tests so MCP ranking changes are verified independently from the VS Code extension test suite.
- Root scripts now include `compile:mcp` and `test:mcp`, and the main compile / pretest flow also validates notes-mcp.

## [0.0.36] - 2026-03-09

### Fix: Moments narrow-width header and delete action

- The Moments header now wraps into a tighter two-row layout so the date and actions fit narrow sidebar widths more cleanly.
- Non-today dates are shown as plain dates, without the extra Yesterday label.
- Deleting a Moment entry now uses a host-side confirmation dialog so the action works reliably from the panel.

## [0.0.35] - 2026-03-08

### Improved: Moments feed interactions and editing

- Moments entries now render in a cleaner feed-style layout that makes each post easier to scan.
- You can edit a Moment inline without leaving the panel and save or cancel directly in place.
- You can delete a Moment from the panel with confirmation, and task rows now share a more consistent active-state treatment.

## [0.0.34] - 2026-03-07

### Fix: Moments Task button label no longer reverts to a checkbox-style state

- The input-area Task button now keeps the label fixed as `Task` and no longer switches to `✓ Task`, which also prevents the button width from growing when task mode is enabled.

## [0.0.33] - 2026-03-07

### Improved: Faster note discovery and Moments triage

- Search results now show query-aware excerpts so matching terms are easier to spot before opening a note.
- The sidebar is richer and more actionable, with pinned-note ordering shortcuts, recent-note limits, and tag context that highlights activity and matching note excerpts.
- The Moments Inbox now supports all/open/done filters, inline task toggles, exact line jumps, and remembers the selected filter between launches.

## [0.0.31] - 2026-03-03

## [0.0.32] - 2026-03-06

### Fix: Moments task rows no longer shift on toggle

Task items in the Moments timeline no longer render with a checkbox control. Instead,
the task text itself acts as the toggle target and the done state is shown with subtle
blue text/background treatment only. This keeps the row height and alignment stable
when toggling a task while preserving the underlying Markdown storage format.

## [0.0.31] - 2026-03-03

### Fix: Task toggle (checkmark) had no effect

Root cause: `ensureMomentsFile` creates files with a blank line after the front matter
(`---\n\n`). `readMoments` called `.trim()` on the body, removing that blank line, so
`entry.index = 0` pointed to the first task line. But `toggleTask` computed
`fileLineIdx = bodyStart + 0` which landed on the blank line — not the task line —
so no `[ ]` → `[x]` replacement ever happened.

Fix: remove `.trim()` from body parsing in `readMoments`. Blank lines are already
skipped in the parse loop, so `entry.index` now correctly reflects the raw body
line position, which matches what `toggleTask` computes.

## [0.0.30] - 2026-03-02

### Fix: Task toggle button checkmark

The `□` in "□ Task" button was static HTML (`&#9744;`) and never changed on click.
Only the button color changed (blue `.active` class). Fixed by:

- Removing the static `□` from the HTML
- Updating `textContent` in the click handler: inactive = `Task`, active = `✓ Task`

## [0.0.29] - 2026-03-02

### Fix: Task checkbox SVG rendering

Previous Unicode character approach (`☑`/`☐`) was unreliable because VS Code WebView's
default font does not include these characters (rendered as tofu □). Replaced with inline SVG
drawn via `createElementNS` — completely font-independent:

- Undone: hollow rounded square outline
- Done: filled rounded square with white polyline checkmark

## [0.0.28] - 2026-03-02

### Fix: Task checkbox and folder sync

- **Task checkbox**: Replaced CSS pseudo-element/color approach with Unicode characters
  (`☐` = undone, `☑` = done). Completely CSS-independent, works reliably in any VS Code theme.
- **Notes directory no longer syncs**: Folder selected via "Run Setup" is now stored in
  `context.globalState` (VS Code extension storage, 100% machine-local, never touched by
  Settings Sync). Previously used VS Code configuration which could sync between machines.
  Old config values are automatically migrated on first use.

## [0.0.27] - 2026-03-02

### Fix: Moments task checkbox checkmark not appearing

Replaced CSS `::after` pseudo-element approach (unreliable in VS Code WebView) with
JS-injected `✓` text inside a `.checked` class span. The checkmark now appears correctly
when a task is marked done.

## [0.0.26] - 2026-03-01

### Fix: Moments panel bug fixes

- **Checkbox**: Task checkboxes in the timeline now display correctly and toggle properly. Replaced native `<input>` custom styling (which doesn't support `::after` in WebView) with `<label>` + hidden `<input>` + `<span>` pattern.
- **Japanese IME**: Pressing Enter to confirm CJK input (IME composition) no longer accidentally submits the Moment. Uses `compositionstart`/`compositionend` events to guard the send handler.
- **Layout**: Input area redesigned to vertical stack — textarea full-width on top, Task toggle + Send button in a row below. Looks correct at any sidebar width.

## [0.0.25] - 2026-03-01

### New feature: Moments

A quick-capture timeline panel inspired by stream-of-consciousness note-taking tools.

- **Activity Bar entry**: A dedicated lightning-bolt icon opens the Moments panel from any context.
- **Timeline view**: Timestamped entries displayed in chronological order (chat-style, newest at bottom).
- **Quick input**: Type a thought and press Enter (or Cmd+Enter) to save instantly.
- **Task support**: Toggle task mode to prefix entries with `[ ]`; click checkboxes in the timeline to mark as done.
- **Date navigation**: Browse previous/next days with `◀ ▶` buttons or jump back to Today.
- **Tag highlighting**: `#tag` tokens are rendered as color badges.
- **Open in editor**: `↗` button opens the raw daily Markdown file for editing.
- **Storage**: One file per day at `{NOTES_DIRECTORY}/moments/YYYY-MM-DD.md` (plain Markdown list).
- **MCP-friendly**: Moments files are plain `.md` — the existing `search_notes` / `structure_search_notes` tools already find them.
- **Configurable**: `notes.momentsSubfolder` and `notes.momentsSendOnEnter` settings added.
- **Keybinding**: `Cmd+Shift+M` / `Ctrl+Shift+M` focuses the Moments panel.
- Moments subfolder is excluded from the regular Notes sidebar and `listNotes` quick-pick.

## [0.0.24] - 2026-03-01

### MCP server improvements (notes-mcp v3.0.0)

- **Fix**: Tag extraction now merges front matter tags AND inline `#tags` (previously mutually exclusive).
- **New**: `createdAt` field extracted from filename pattern `YYYY-MM-DD_HH-mm_title.md`; added to all note metadata.
- **New**: Match `snippet` (~200 chars around first match) included in `search_notes`, `get_notes_by_tag`, and `structure_search_notes` results — no need to call `get_note_content` just to see context.
- **New tool**: `get_notes_by_date` — filter notes by date range using `from`/`to` (YYYY-MM-DD).
- **New tool**: `list_notes` — lightweight metadata-only listing (filename, title, tags, createdAt, mtime); ideal for getting an overview.
- **Improved**: `list_tags` now returns tag usage counts sorted by frequency.
- **Improved**: `structure_search_notes` now supports `synonyms` parameter for custom synonym rules (in addition to built-in Japanese synonyms: 経費, 会議, タスク, etc.).
- **Improved**: Content scoring is frequency-aware (occurrence count, capped at 4×) instead of binary.

## [0.0.23] - 2026-02-28

- Update README: remove memory feature references, add MCP tools table and tag documentation.

## [0.0.22] - 2026-02-28

- Remove memory feature (memory.md single-file accumulation) entirely.
- Simplify sidebar to individual note file list only (Tags/Structure views removed).
- Update MCP server to scan all .md files in the notes directory for search (no longer depends on memory.md). Added `get_note_content` tool.

## [0.0.19] - 2026-02-11

- Fix: Snippet name prefix mismatch (notes* → noteeees*) causing template insertion to silently fail.
- Always show template picker (Default / Empty / custom) when creating new notes.
- Update default bundled snippet template with frontmatter (tags/title/date).

## [0.0.18] - 2026-02-11

- Fix: Snippet template not inserted when creating new notes (added contributes.snippets and fallback mechanism).

## [0.0.17] - 2026-02-11

- Sidebar: Strip date prefix from note filenames for better readability (date shown in description).
- Sidebar: Add search icon to Structure Search button in view header.

## [0.0.12] - 2026-02-01

- Renamed UI elements to "Noteeees" for consistency.
