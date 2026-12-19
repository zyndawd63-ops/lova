# User-Selected Project Saving Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Keep new and edited projects session-only until the user explicitly chooses how to retain them.

**Architecture:** Remove all automatic IndexedDB writes from project creation and workspace editing. Add an accessible completion dialog that explicitly selects device-local save, file export, both, or continuing without saving; retain the existing quick-export control and read-only loading of previously saved projects.

**Tech Stack:** Existing vanilla JavaScript, HTML dialog semantics, IndexedDB adapter, Node built-in test runner.

**Spec:** docs/superpowers/specs/2026-12-19-user-selected-project-saving-design.md

## Global Constraints
- LOVA remains online-only.
- Project documents are never uploaded to LOVA servers.
- Keep the olive / beige / orange identity and existing export profiles.
- Do not change main directly; use this feature branch and a pull request.
- Previously saved projects remain available and are not overwritten without explicit choice.

## Review Focus
- New project creation must not persist a record before the user chooses.
- Editing a previously saved project must not overwrite it on blur, timer, specialty change, or program change.
- Integrated specialty editors must retain their current data in the in-memory project object and flush it before the user's explicit save/export choice.
- Show a dirty-state indicator and warn before navigating away from an unsaved draft.
- Export-only must not write IndexedDB.
- Combined save/export must not report total success if either operation fails.
- Dismissing or continuing without saving must preserve the live in-page draft without creating a stored copy.

---

### Task 1: Explicit project-retention choices

**Files:**
- Modify: create.js
- Modify: workspace.js
- Modify: workspace.html
- Modify: workspace.css
- Modify: specialty-tools.js
- Test: tests/local-first-storage.test.mjs
- Test: tests/workspace-contract.test.mjs
- Test: tests/workspace-layout.test.mjs
- Test: tests/cloud-storage-integration.test.mjs

**Interfaces:**
- Existing saveLocalProject(project) remains the only explicit IndexedDB write.
- Existing exportProjectFile({quiet}) remains the format-aware file export.
- Add a finishProject(choice) handler in workspace.js; choices are device, export, and both. continue closes the dialog without persistence.

- [ ] Step 1: Update regression tests to require no save on project creation or editing, and require explicit choice dialog/actions.
- [ ] Step 2: Run the tests and confirm they fail against current autosave behavior.
- [ ] Step 3: Remove creation-time and edit-time automatic writes; keep project state in memory until a selected action.
- [ ] Step 4: Add the completion dialog and implement device-only, export-only, combined, and continue actions with truthful per-action status.
- [ ] Step 5: Run all repository tests and project validation; review changed files and confirm no automatic write path remains.
- [ ] Step 6: Commit changes, open a PR against main, and merge only after required checks pass.
