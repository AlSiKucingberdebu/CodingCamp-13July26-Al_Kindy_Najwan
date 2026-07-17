# Implementation Plan: To-Do Life Dashboard

## Overview

Implement a client-side daily productivity dashboard using plain HTML, CSS, and Vanilla JavaScript — three files only (`index.html`, `css/style.css`, `js/app.js`). The build follows the layered architecture defined in the design: pure helpers first, then widget controllers, then bootstrap wiring. All state is persisted to `localStorage`. No frameworks, no build tools, no external dependencies.

---

## Tasks

- [x] 1. Create the HTML skeleton (`index.html`)
  - [x] 1.1 Write the full `index.html` file with semantic HTML5 structure
    - Include `<!DOCTYPE html>`, `<html lang="en" data-theme="light">`, `<head>` with charset/viewport/title
    - Add `<link rel="stylesheet" href="css/style.css">` in `<head>`
    - Add `<script src="js/app.js" defer></script>` just before `</body>`
    - Add `<header class="app-header">` with `#theme-toggle` button
    - Add `<main class="widget-grid">` with four `<section class="widget">` elements:
      - `#widget-greeting`: `#clock`, `#date-display`, `#greeting-text`, `#username-input`, `#username-submit`
      - `#widget-timer`: `#timer-display`, `#timer-start`, `#timer-stop`, `#timer-reset`, `#duration-input`, `#duration-submit`, `#duration-error`, `#timer-notification`
      - `#widget-todo`: `#todo-input`, `#todo-submit`, `#todo-list`
      - `#widget-links`: `#link-label-input`, `#link-url-input`, `#link-label-error`, `#link-url-error`, `#link-submit`, `#links-list`
    - No inline `<style>` or `<script>` blocks anywhere in the file
    - All interactive elements must have `aria-label` attributes as specified in the design
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [x] 2. Write the CSS stylesheet (`css/style.css`)
  - [x] 2.1 Define CSS custom properties and theme system
    - Write `:root` block with all `--color-*` and `--shadow-card` variables for the light theme
    - Write `[data-theme="dark"]` override block with dark-theme variable values
    - Ensure `--color-text` on `--color-surface` meets WCAG 2.1 AA contrast (≥ 4.5:1) in both themes
    - _Requirements: 15.1, 15.2, 18.2_

  - [x] 2.2 Write layout and typography styles
    - Style `body`: `font-size: 16px`, `font-family: system-ui`, `background: var(--color-bg)`, `color: var(--color-text)`
    - Style `.app-header`: flex row, space-between, padding, background surface
    - Style `.widget-grid`: CSS Grid with `repeat(auto-fit, minmax(300px, 1fr))`, `gap: 1.25rem`, `padding: 1.25rem`
    - Style `.widget` card: `background: var(--color-surface)`, `border-radius: 12px`, `padding: 1.5rem`, `box-shadow: var(--shadow-card)`, `border: 1px solid var(--color-border)`
    - _Requirements: 18.1, 18.3, 18.4_

  - [x] 2.3 Write utility classes and widget-specific styles
    - `.hidden`: `display: none`
    - `.error-msg`: `color: var(--color-error)`, small font, inline
    - `.task-done`: `text-decoration: line-through; color: var(--color-done-text)`
    - `.notification`: highlighted banner style (accent border, padding, rounded)
    - Button base styles: cursor, padding, border-radius, accent background
    - `#clock`: large font size (e.g. 2.5rem), monospace
    - `#timer-display`: large font size (e.g. 3rem), monospace, centered
    - Todo list `<li>` layout: flex row with checkbox, text, edit/delete buttons
    - Quick links wrapper: flex wrap for link buttons + delete pairs
    - _Requirements: 2.1, 5.1, 9.2, 18.1, 18.3_

- [ ] 3. Checkpoint — Verify HTML and CSS before JavaScript
  - Open `index.html` in a browser and confirm all four widget sections are visible and styled correctly in both light and dark themes (set `data-theme="dark"` manually to check). Ensure no horizontal overflow at 320 px viewport width.

- [x] 4. Write Layer 1 pure helpers in `js/app.js`
  - [x] 4.1 Implement the `Storage` helper
    - Write `var Storage = { get(key), set(key, value), remove(key) }` using `localStorage.getItem/setItem/removeItem` with `JSON.parse`/`JSON.stringify`
    - `get` must return `null` (not throw) when key is absent or JSON is malformed
    - Define all five `tld_*` key constants at the top of the file: `tld_username`, `tld_timer_duration`, `tld_tasks`, `tld_links`, `tld_theme`
    - _Requirements: 4.3, 4.4, 5.2, 6.4, 6.5, 7.5, 8.5, 9.4, 10.3, 11.1, 12.5, 13.3, 14.1, 15.3, 15.4_

  - [x] 4.2 Implement the `TimeHelpers` helper
    - Write `var TimeHelpers = { getGreeting(hour), zeroPad(n), formatTime(date), formatDate(date), formatCountdown(seconds) }`
    - `getGreeting`: 0–4 → "Good Night", 5–11 → "Good Morning", 12–17 → "Good Afternoon", 18–23 → "Good Evening"
    - `zeroPad`: pads a single-digit number with a leading zero
    - `formatTime`: returns "HH:MM:SS"
    - `formatDate`: returns "Weekday, DD Month YYYY" (e.g. "Monday, 14 July 2025")
    - `formatCountdown`: converts total seconds to "MM:SS"
    - _Requirements: 2.1, 2.3, 3.1, 3.2, 3.3, 3.4, 5.1_

  - [x] 4.3 Implement the `Validator` helper
    - Write `var Validator = { isNonEmpty(str), isValidUrl(str), isValidDuration(n), maxLength(str, max) }`
    - `isNonEmpty`: `str.trim().length > 0`
    - `isValidUrl`: starts with `"http://"` or `"https://"`
    - `isValidDuration`: integer, 1 ≤ n ≤ 99
    - `maxLength`: `str.length ≤ max`
    - _Requirements: 4.2, 4.5, 6.2, 6.3, 7.4, 8.4, 12.4_

- [-] 5. Implement `ThemeController`
  - [-] 5.1 Write `ThemeController` object in `js/app.js`
    - Implement `init()`: reads `tld_theme` from Storage (default `"light"`), calls `_applyTheme()`
    - Implement `_applyTheme(theme)`: sets `document.documentElement.setAttribute('data-theme', theme)`, updates `#theme-toggle` `aria-label` and inner text/icon
    - Implement `_toggle()`: flips current theme, persists via `Storage.set('tld_theme', …)`, calls `_applyTheme()`
    - Attach `_toggle` as click listener on `#theme-toggle` inside `init()`
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5_

  - [ ]* 5.2 Write unit tests for `ThemeController`
    - Test that `init()` applies stored theme on load
    - Test that `init()` defaults to `"light"` when no theme is stored
    - Test that `_toggle()` switches between `"light"` and `"dark"` and persists the value
    - _Requirements: 15.4, 15.5_

- [x] 6. Implement `GreetingController`
  - [x] 6.1 Write `GreetingController` object in `js/app.js`
    - Implement `init()`: restore username from `tld_username`, start 1000 ms `setInterval` calling `_tick()`, call `_tick()` immediately
    - Implement `_tick()`: create `new Date()`, call `_renderClock`, `_renderDate`, `_renderGreeting`
    - Implement `_renderClock(date)`: writes `TimeHelpers.formatTime(date)` to `#clock`
    - Implement `_renderDate(date)`: writes `TimeHelpers.formatDate(date)` to `#date-display`
    - Implement `_renderGreeting(date)`: calls `TimeHelpers.getGreeting(date.getHours())`, appends `, <username>` if username is non-empty, writes to `#greeting-text`
    - Implement `_onUsernameSubmit()`: reads `#username-input` value, validates with `Validator.isNonEmpty`, saves to `tld_username`, calls `_renderGreeting`; if empty, clears stored username and re-renders without suffix
    - Attach `_onUsernameSubmit` to `#username-submit` click and `#username-input` keydown Enter
    - _Requirements: 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 4.2, 4.3, 4.4, 4.5_

  - [ ]* 6.2 Write unit tests for `GreetingController`
    - Test that stored username is restored and appended to greeting on init
    - Test that submitting an empty username removes the name suffix
    - Test that the greeting updates correctly when the hour changes
    - _Requirements: 4.2, 4.4, 4.5, 3.5_

- [~] 7. Implement `TimerController`
  - [~] 7.1 Write `TimerController` object in `js/app.js`
    - Declare internal state: `_durationSeconds`, `_remainingSeconds`, `_running = false`, `_interval = null`
    - Implement `init()`: load `tld_timer_duration` (default 25), set `_durationSeconds = value * 60`, `_remainingSeconds = _durationSeconds`, call `_render()`, hide `#timer-notification`
    - Implement `_start()`: guard if `_running` or `_remainingSeconds === 0`; set `_running = true`, call `_hideNotification()`, start `setInterval` calling `_tick()`
    - Implement `_stop()`: clear interval, set `_running = false`
    - Implement `_reset()`: call `_stop()`, set `_remainingSeconds = _durationSeconds`, call `_hideNotification()`, call `_render()`
    - Implement `_tick()`: decrement `_remainingSeconds`; if `_remainingSeconds === 0`, call `_stop()` then `_showNotification()`; call `_render()`
    - Implement `_setDuration(minutes)`: validate with `Validator.isValidDuration`, if invalid show error in `#duration-error` and return; else clear error, persist to `tld_timer_duration`, set `_durationSeconds = minutes * 60`, call `_reset()`
    - Implement `_render()`: writes `TimeHelpers.formatCountdown(_remainingSeconds)` to `#timer-display`
    - Implement `_showNotification()` / `_hideNotification()`: toggle `.hidden` on `#timer-notification`
    - Attach click listeners: `#timer-start` → `_start`, `#timer-stop` → `_stop`, `#timer-reset` → `_reset`, `#duration-submit` → `_setDuration`
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 6.1, 6.2, 6.3, 6.4, 6.5_

  - [ ]* 7.2 Write unit tests for `TimerController`
    - Test that `init()` defaults to 25:00 when no stored duration exists
    - Test that `init()` loads stored duration correctly
    - Test that `_setDuration` rejects values < 1 and non-numeric inputs, retaining the previous duration
    - Test that `_tick()` shows the notification and stops when `_remainingSeconds` reaches 0
    - Test that `_reset()` restores `_remainingSeconds` to `_durationSeconds`
    - _Requirements: 5.2, 5.5, 5.6, 6.3, 6.5_

- [ ] 8. Checkpoint — Verify Greeting and Timer widgets
  - Ensure the clock ticks every second, the greeting text updates across time boundaries, the username persists across page reloads, and the timer starts/stops/resets correctly. Confirm invalid duration inputs are rejected. Ask the user if questions arise.

- [x] 9. Implement `TodoController`
  - [x] 9.1 Write `TodoController` object in `js/app.js`
    - Declare internal state: `_tasks = []`, `_editingId = null`
    - Implement `init()`: load `tld_tasks` (default `[]`), call `_render()`
    - Implement `_addTask(text)`: validate `Validator.isNonEmpty` and `Validator.maxLength(text, 500)`; create `{ id: 't_' + Date.now() + '_' + rand4, text, done: false }`, push to `_tasks`, call `_persist()`, call `_render()`, clear `#todo-input`; if invalid, keep focus on `#todo-input`
    - Implement `_deleteTask(id)`: filter `_tasks`, call `_persist()`, call `_render()`
    - Implement `_toggleDone(id)`: flip `.done` on matching task, call `_persist()`, call `_render()`
    - Implement `_startEdit(id)`: set `_editingId = id`, call `_render()`
    - Implement `_confirmEdit(id, newText)`: if `Validator.isNonEmpty(newText)`, update `.text`; clear `_editingId`, call `_persist()`, call `_render()`
    - Implement `_cancelEdit()`: clear `_editingId`, call `_render()`
    - Implement `_persist()`: `Storage.set('tld_tasks', _tasks)`
    - Implement `_render()`: clear `#todo-list`, append `_buildTaskEl(task)` for each task
    - Implement `_buildTaskEl(task)`: return `<li>` with a checkbox (checked if `done`), a `<span>` or `<input>` for text (edit mode when `task.id === _editingId`), an edit `<button>`, and a delete `<button>`; add `.task-done` class when `task.done`; in edit mode wire Enter to confirm and Escape to cancel
    - Attach `#todo-submit` click and `#todo-input` keydown Enter to `_addTask`
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 8.1, 8.2, 8.3, 8.4, 8.5, 9.1, 9.2, 9.3, 9.4, 10.1, 10.2, 10.3, 11.1, 11.2_

  - [ ]* 9.2 Write unit tests for `TodoController`
    - Test that `_addTask` with whitespace-only input does not add a task
    - Test that `_toggleDone` correctly flips `done` and persists
    - Test that `_confirmEdit` with empty string retains the original text
    - Test that `_deleteTask` removes the correct task by id
    - Test that `init()` restores tasks (with `done` state) from localStorage
    - _Requirements: 7.4, 8.4, 9.3, 9.4, 11.1_

- [x] 10. Implement `LinksController`
  - [x] 10.1 Write `LinksController` object in `js/app.js`
    - Declare internal state: `_links = []`
    - Implement `init()`: load `tld_links` (default `[]`), call `_render()`
    - Implement `_addLink(label, url)`: validate `Validator.isNonEmpty(label)` and `Validator.isValidUrl(url)`; show/clear inline errors in `#link-label-error` and `#link-url-error`; if valid, create `{ id: 'l_' + Date.now() + '_' + rand4, label, url }`, push to `_links`, call `_persist()`, call `_render()`, clear inputs
    - Implement `_deleteLink(id)`: filter `_links`, call `_persist()`, call `_render()`
    - Implement `_persist()`: `Storage.set('tld_links', _links)`
    - Implement `_render()`: clear `#links-list`, append `_buildLinkEl(link)` for each link
    - Implement `_buildLinkEl(link)`: return a wrapper `<div>` containing an `<a href="url" target="_blank" rel="noopener noreferrer">` labelled with `link.label` and a delete `<button>`
    - Attach `#link-submit` click to `_addLink`
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 13.1, 13.2, 13.3, 14.1, 14.2_

  - [ ]* 10.2 Write unit tests for `LinksController`
    - Test that `_addLink` rejects empty label or empty URL and shows inline errors
    - Test that `_addLink` rejects URLs without `http://` or `https://` prefix
    - Test that `_deleteLink` removes the correct link by id
    - Test that `init()` restores links from localStorage as clickable elements
    - _Requirements: 12.4, 13.2, 14.1_

- [~] 11. Wire bootstrap sequence in `js/app.js`
  - [~] 11.1 Write the `DOMContentLoaded` bootstrap listener
    - Add at the very end of `js/app.js`:
      ```javascript
      document.addEventListener('DOMContentLoaded', function () {
        ThemeController.init();
        GreetingController.init();
        TimerController.init();
        TodoController.init();
        LinksController.init();
      });
      ```
    - Verify `ThemeController.init()` is first to prevent flash of wrong theme
    - _Requirements: 1.3, 1.4, 15.4_

  - [ ]* 11.2 Write integration smoke tests
    - Simulate a fresh `localStorage` (all keys absent) and verify:
      - Theme defaults to `light`
      - Timer shows `25:00`
      - Todo list renders empty
      - Quick links panel renders empty
      - Greeting shows a time-appropriate phrase with no username suffix
    - Simulate pre-populated `localStorage` and verify all widgets restore their state
    - _Requirements: 4.4, 5.2, 6.5, 11.2, 14.2, 15.5_

- [ ] 12. Final checkpoint — Full integration review
  - Open `index.html` in Chrome, Firefox, Edge, and Safari (or the available subset). Verify:
    - All four widgets render and function correctly
    - LocalStorage persists all state across page reload
    - Light/dark toggle works with no flash on load
    - Timer countdown reaches 00:00 and shows the session-complete notification
    - Todo add/edit/done/delete all work and persist
    - Quick links open in a new tab; delete removes them
    - Layout is correct at 320 px and 1920 px viewport widths
  - Ensure all tests pass. Ask the user if questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- `ThemeController.init()` must always run before all other controllers to avoid a flash of the wrong theme
- The `rand4` used in task/link IDs is a 4-digit random integer: `Math.floor(Math.random() * 9000) + 1000`
- Each controller is a plain object literal (`var ControllerName = { … }`) — no ES modules, no classes
- All `localStorage` access goes through the `Storage` helper; controllers never call `localStorage` directly
- `rel="noopener noreferrer"` is required on all `target="_blank"` links for security

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1", "2.2", "4.1", "4.2", "4.3"] },
    { "id": 2, "tasks": ["2.3", "4.4", "5.1"] },
    { "id": 3, "tasks": ["5.2", "6.1", "7.1"] },
    { "id": 4, "tasks": ["6.2", "7.2", "9.1", "10.1"] },
    { "id": 5, "tasks": ["9.2", "10.2", "11.1"] },
    { "id": 6, "tasks": ["11.2"] }
  ]
}
```
