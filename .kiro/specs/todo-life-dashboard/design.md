# Design Document — To-Do Life Dashboard

## Overview

The To-Do Life Dashboard is a self-contained, client-side single-page application delivered by three files: `index.html`, `css/style.css`, and `js/app.js`. There is no build step, no module bundler, no external runtime dependency, and no backend. The app is opened directly in a browser (file:// or a static server) and all state is persisted to the browser's `localStorage`.

The application is composed of four interactive widgets that are always visible simultaneously:

1. **Greeting Widget** — live clock (HH:MM:SS), date, time-based greeting, custom username
2. **Focus Timer** — configurable Pomodoro countdown with Start / Stop / Reset
3. **To-Do List** — add / edit / done-toggle / delete tasks with persistence
4. **Quick Links** — add / delete shortcut buttons that open URLs in a new tab

A light/dark theme toggle applies a `data-theme` attribute to `<html>`, driving CSS custom property overrides across the entire page.

### Design Goals

- **Zero dependencies** — no frameworks, CDN scripts, or npm packages
- **Progressive enhancement** — semantic HTML first; CSS and JS layer on top
- **Self-contained controllers** — each widget is an object literal with an `init()` method; no global variable soup
- **Deterministic startup** — a single `DOMContentLoaded` handler calls each controller's `init()` in a defined order
- **Flat file structure** — exactly `index.html`, `css/style.css`, `js/app.js`

---

## Architecture

### File Relationship

```
index.html
  ├── <link rel="stylesheet" href="css/style.css">   (all visual styles)
  └── <script src="js/app.js" defer>                (all behaviour)
```

`index.html` provides semantic HTML structure only — no `<style>` blocks, no `<script>` blocks, no inline `style=` on elements (except where JavaScript writes `style.display` programmatically for show/hide).

### JavaScript Layered Architecture

```
js/app.js
│
├── Layer 1 — Pure Helpers (no DOM, no side effects)
│     Storage        — get/set/remove localStorage wrappers
│     TimeHelpers    — hour→greeting, zero-pad, format date/time
│     Validator      — isNonEmpty, isValidUrl, isValidDuration
│
├── Layer 2 — Widget Controllers (DOM + state)
│     GreetingController   — clock, date, greeting, username
│     TimerController      — countdown, duration config, notifications
│     TodoController       — CRUD for tasks, edit mode, done toggle
│     LinksController      — CRUD for quick links
│     ThemeController      — toggle, persist, restore
│
└── Layer 3 — Bootstrap
      DOMContentLoaded listener → calls each controller's init()
```

Controllers follow the object-literal pattern (no ES modules, no classes — plain `var ControllerName = { … };`) so the file works without a module system. Each controller exposes only `init()` to the bootstrap layer; internal methods are properties of the same object.

### Mermaid Architecture Diagram

```mermaid
graph TD
    HTML[index.html\nSemantic markup] -->|loads| CSS[css/style.css\nCustom properties + layout]
    HTML -->|loads defer| JS[js/app.js]

    subgraph JS Layer 1 - Pure Helpers
        Storage[Storage helpers]
        TimeHelpers[Time helpers]
        Validator[Validator]
    end

    subgraph JS Layer 2 - Controllers
        GC[GreetingController]
        TC[TimerController]
        ToDo[TodoController]
        LC[LinksController]
        Theme[ThemeController]
    end

    subgraph JS Layer 3 - Bootstrap
        Boot[DOMContentLoaded\ninit sequence]
    end

    JS --> Storage
    JS --> TimeHelpers
    JS --> Validator
    JS --> GC
    JS --> TC
    JS --> ToDo
    JS --> LC
    JS --> Theme
    Boot --> GC
    Boot --> TC
    Boot --> ToDo
    Boot --> LC
    Boot --> Theme
```

---

## Components and Interfaces

### 1. Storage Helper

Centralises all `localStorage` access; keeps controllers decoupled from the Web API directly.

```
Storage.get(key)           → parsed JSON value, or null
Storage.set(key, value)    → JSON.stringify and store
Storage.remove(key)        → localStorage.removeItem
```

**LocalStorage keys** (see also Data Models):

| Key                    | Controller     |
|------------------------|----------------|
| `tld_username`         | Greeting       |
| `tld_timer_duration`   | Timer          |
| `tld_tasks`            | Todo           |
| `tld_links`            | Links          |
| `tld_theme`            | Theme          |

All keys are prefixed `tld_` to avoid collisions with other apps on the same origin.

---

### 2. TimeHelpers

Pure functions, no side effects.

```
TimeHelpers.getGreeting(hour)   → "Good Morning" | "Good Afternoon" | "Good Evening" | "Good Night"
TimeHelpers.zeroPad(n)          → "05" for 5, "00" for 0
TimeHelpers.formatTime(date)    → "14:03:27"
TimeHelpers.formatDate(date)    → "Monday, 14 July 2025"
TimeHelpers.formatCountdown(s)  → "24:59" (total seconds → MM:SS)
```

`getGreeting` maps hour ranges:
- 0–4   → "Good Night"
- 5–11  → "Good Morning"
- 12–17 → "Good Afternoon"
- 18–23 → "Good Evening"

---

### 3. Validator

Pure functions returning `true`/`false`.

```
Validator.isNonEmpty(str)       → str.trim().length > 0
Validator.isValidUrl(str)       → starts with "http://" or "https://"
Validator.isValidDuration(n)    → integer, 1 ≤ n ≤ 99
Validator.maxLength(str, max)   → str.length ≤ max
```

---

### 4. GreetingController

**DOM elements it owns:**
- `#clock` — live time display
- `#date-display` — date string
- `#greeting-text` — greeting phrase + username suffix
- `#username-input` — text field
- `#username-submit` — button

**Internal state:**
- `_tickInterval` — `setInterval` handle (1000 ms)

**Key methods:**
- `init()` — restores username, starts tick, renders once
- `_tick()` — calls `_renderClock()`, `_renderDate()`, `_renderGreeting()`
- `_renderClock(date)` — writes `TimeHelpers.formatTime(date)` to `#clock`
- `_renderDate(date)` — writes `TimeHelpers.formatDate(date)` to `#date-display`
- `_renderGreeting(date)` — writes greeting + username to `#greeting-text`
- `_onUsernameSubmit()` — reads input, validates, saves, re-renders greeting

---

### 5. TimerController

**DOM elements it owns:**
- `#timer-display` — MM:SS display
- `#timer-start` — Start button
- `#timer-stop` — Stop button
- `#timer-reset` — Reset button
- `#duration-input` — minutes input
- `#duration-submit` — Set Duration button
- `#duration-error` — inline error message element
- `#timer-notification` — on-screen "Session complete!" message

**Internal state:**
- `_durationSeconds` — configured duration in seconds
- `_remainingSeconds` — countdown counter
- `_running` — boolean
- `_interval` — `setInterval` handle (1000 ms)

**Key methods:**
- `init()` — loads stored duration (or 25 min default), renders display, hides notification
- `_start()` — guard: not running, remaining > 0; sets `_running = true`, starts interval
- `_stop()` — clears interval, sets `_running = false`
- `_reset()` — calls `_stop()`, restores `_remainingSeconds = _durationSeconds`, hides notification, re-renders
- `_tick()` — decrements `_remainingSeconds`; if 0, calls `_stop()` then `_showNotification()`
- `_setDuration(minutes)` — validates, persists, resets countdown to new duration
- `_render()` — writes `TimeHelpers.formatCountdown(_remainingSeconds)` to `#timer-display`
- `_showNotification()` — makes `#timer-notification` visible
- `_hideNotification()` — called on Start or Reset

---

### 6. TodoController

**DOM elements it owns:**
- `#todo-input` — new task text field
- `#todo-submit` — Add button
- `#todo-list` — `<ul>` container; item HTML generated dynamically

**Internal state:**
- `_tasks` — array of `{id, text, done}` (see Data Models)
- `_editingId` — id of the task currently in edit mode, or `null`

**Key methods:**
- `init()` — loads tasks from storage, renders list
- `_addTask(text)` — creates task object, pushes to `_tasks`, persists, re-renders
- `_deleteTask(id)` — filters `_tasks`, persists, re-renders
- `_toggleDone(id)` — flips `.done`, persists, re-renders
- `_startEdit(id)` — sets `_editingId`, re-renders (shows inline input)
- `_confirmEdit(id, newText)` — updates text if non-empty, clears `_editingId`, persists, re-renders
- `_cancelEdit()` — clears `_editingId`, re-renders
- `_persist()` — `Storage.set('tld_tasks', _tasks)`
- `_render()` — clears `#todo-list`, creates one `<li>` per task via `_buildTaskEl(task)`
- `_buildTaskEl(task)` — returns `<li>` with checkbox, text/input, edit button, delete button

**Edit mode rules:**
- Only one task can be in edit mode at a time; activating edit on another task implicitly cancels the current one
- Confirming with empty/whitespace restores original text (no change)
- Escape key cancels; Enter key confirms

---

### 7. LinksController

**DOM elements it owns:**
- `#link-label-input` — label text field
- `#link-url-input` — URL text field
- `#link-submit` — Add Link button
- `#link-label-error` — inline error for label
- `#link-url-error` — inline error for URL
- `#links-list` — container for rendered link buttons

**Internal state:**
- `_links` — array of `{id, label, url}` (see Data Models)

**Key methods:**
- `init()` — loads links from storage, renders list
- `_addLink(label, url)` — validates, checks duplicate URL, creates object, persists, re-renders
- `_deleteLink(id)` — filters `_links`, persists, re-renders
- `_persist()` — `Storage.set('tld_links', _links)`
- `_render()` — clears `#links-list`, creates one link button element per entry via `_buildLinkEl(link)`
- `_buildLinkEl(link)` — returns a wrapper `<div>` with an `<a>` (or `<button>`) and a delete button

---

### 8. ThemeController

**DOM elements it owns:**
- `#theme-toggle` — button/checkbox

**Key methods:**
- `init()` — reads stored theme (default `"light"`), applies `_applyTheme()`
- `_toggle()` — flips current theme, persists, applies
- `_applyTheme(theme)` — sets `document.documentElement.setAttribute('data-theme', theme)`; updates toggle label/icon

---

## Data Models

All data is stored in `localStorage` as JSON strings. On read, values are `JSON.parse`-d; on write, `JSON.stringify`-d.

### `tld_username` — String

```
"Alex"
```

Plain string (or absent). Empty string is treated the same as absent.

---

### `tld_timer_duration` — Number

```
25
```

Whole number of minutes (1–99). Default: `25` when absent.

---

### `tld_tasks` — Array of Task objects

```json
[
  { "id": "t_1720000000000_4521", "text": "Review pull request", "done": false },
  { "id": "t_1720000001000_1234", "text": "Write unit tests",    "done": true  }
]
```

| Field  | Type    | Constraints                      |
|--------|---------|----------------------------------|
| `id`   | string  | `"t_" + Date.now() + "_" + rand4` — unique, stable across renders |
| `text` | string  | Non-empty, max 500 chars          |
| `done` | boolean | `false` on creation              |

---

### `tld_links` — Array of Link objects

```json
[
  { "id": "l_1720000100000_8832", "label": "GitHub",  "url": "https://github.com" },
  { "id": "l_1720000200000_5541", "label": "MDN Docs", "url": "https://developer.mozilla.org" }
]
```

| Field   | Type   | Constraints                                    |
|---------|--------|------------------------------------------------|
| `id`    | string | `"l_" + Date.now() + "_" + rand4`              |
| `label` | string | Non-empty, max 100 chars                       |
| `url`   | string | Starts with `http://` or `https://`; no duplicates |

---

### `tld_theme` — String

```
"light"  |  "dark"
```

Default: `"light"` when absent.

---

## HTML Structure

`index.html` uses semantic HTML5. The page structure is:

```html
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>To-Do Life Dashboard</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>

  <!-- ── Header: branding + theme toggle ─────────────────────── -->
  <header class="app-header">
    <span class="app-title">Dashboard</span>
    <button id="theme-toggle" aria-label="Toggle dark mode">🌙</button>
  </header>

  <!-- ── Main: 2×2 widget grid ───────────────────────────────── -->
  <main class="widget-grid">

    <!-- Widget 1: Greeting -->
    <section class="widget" id="widget-greeting" aria-label="Greeting">
      <div id="clock">00:00:00</div>
      <div id="date-display"></div>
      <div id="greeting-text"></div>
      <div class="username-row">
        <input type="text" id="username-input" maxlength="50"
               placeholder="Enter your name…" aria-label="Your name">
        <button id="username-submit">Set Name</button>
      </div>
    </section>

    <!-- Widget 2: Focus Timer -->
    <section class="widget" id="widget-timer" aria-label="Focus Timer">
      <div id="timer-display">25:00</div>
      <div class="timer-controls">
        <button id="timer-start">Start</button>
        <button id="timer-stop">Stop</button>
        <button id="timer-reset">Reset</button>
      </div>
      <div class="duration-row">
        <input type="number" id="duration-input" min="1" max="99"
               placeholder="Minutes" aria-label="Timer duration in minutes">
        <button id="duration-submit">Set</button>
        <span id="duration-error" class="error-msg" aria-live="polite"></span>
      </div>
      <div id="timer-notification" class="notification hidden" aria-live="assertive">
        🎉 Session complete! Take a break.
      </div>
    </section>

    <!-- Widget 3: To-Do List -->
    <section class="widget" id="widget-todo" aria-label="To-Do List">
      <div class="todo-add-row">
        <input type="text" id="todo-input" maxlength="500"
               placeholder="Add a task…" aria-label="New task description">
        <button id="todo-submit">Add</button>
      </div>
      <ul id="todo-list" aria-label="Task list"></ul>
    </section>

    <!-- Widget 4: Quick Links -->
    <section class="widget" id="widget-links" aria-label="Quick Links">
      <div class="links-add-form">
        <input type="text" id="link-label-input" maxlength="100"
               placeholder="Label" aria-label="Link label">
        <span id="link-label-error" class="error-msg" aria-live="polite"></span>
        <input type="url" id="link-url-input"
               placeholder="https://…" aria-label="Link URL">
        <span id="link-url-error" class="error-msg" aria-live="polite"></span>
        <button id="link-submit">Add Link</button>
      </div>
      <div id="links-list" aria-label="Quick links"></div>
    </section>

  </main>

  <script src="js/app.js" defer></script>
</body>
</html>
```

---

## CSS Approach

### Custom Properties (Theme System)

All colours, shadows, and surface backgrounds are defined as CSS custom properties on `:root` for the light theme, and overridden on `[data-theme="dark"]`:

```css
:root {
  --color-bg:          #f5f5f5;
  --color-surface:     #ffffff;
  --color-text:        #1a1a1a;
  --color-text-muted:  #555555;
  --color-accent:      #2563eb;
  --color-border:      #d1d5db;
  --color-error:       #dc2626;
  --color-done-text:   #6b7280;
  --shadow-card:       0 2px 8px rgba(0,0,0,0.08);
}

[data-theme="dark"] {
  --color-bg:          #111827;
  --color-surface:     #1f2937;
  --color-text:        #f9fafb;
  --color-text-muted:  #9ca3af;
  --color-accent:      #60a5fa;
  --color-border:      #374151;
  --color-error:       #f87171;
  --color-done-text:   #6b7280;
  --shadow-card:       0 2px 8px rgba(0,0,0,0.4);
}
```

Contrast ratios are designed to meet WCAG 2.1 AA (≥ 4.5:1) for `--color-text` on `--color-surface` in both themes.

### Responsive Grid Layout

The `.widget-grid` uses CSS Grid with `auto-fit` and `minmax` so the four widgets flow from a 2-column layout on wider screens down to a 1-column stack on narrow viewports:

```css
.widget-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.25rem;
  padding: 1.25rem;
}
```

This handles the 320 px – 1920 px range without horizontal scroll (R18.4).

### Widget Cards

```css
.widget {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: var(--shadow-card);
}
```

### Typography

```css
body {
  font-size: 16px;         /* ≥ 14px per R18.1 */
  font-family: system-ui, -apple-system, sans-serif;
  color: var(--color-text);
  background: var(--color-bg);
}
```

All text within widgets inherits `var(--color-text)` unless overridden (e.g., done tasks use `var(--color-done-text)` with `text-decoration: line-through`).

### Key Utility Classes

| Class            | Purpose                                           |
|------------------|---------------------------------------------------|
| `.hidden`        | `display: none`                                   |
| `.error-msg`     | Red inline error text (`var(--color-error)`)      |
| `.task-done`     | `text-decoration: line-through; color: var(--color-done-text)` |
| `.notification`  | Highlighted banner for timer completion           |
| `.btn`           | Shared button reset + accent colour               |

---

## Theme System

The theme is driven entirely by a `data-theme` attribute on `<html>`:

```
document.documentElement.setAttribute('data-theme', 'dark');
```

1. `ThemeController.init()` reads `tld_theme` from localStorage (default `"light"`).
2. It immediately calls `_applyTheme()` **before** any widget renders, so there is no flash of wrong theme.
3. The `#theme-toggle` button click calls `_toggle()` which flips the stored theme and re-applies.
4. No JavaScript writes individual colour values — CSS handles all visual changes via custom properties cascading from `[data-theme]`.

The toggle button updates its `aria-label` and inner text/icon to reflect the current state (`"Switch to dark mode"` / `"Switch to light mode"`).

---

## Startup Sequence

```javascript
document.addEventListener('DOMContentLoaded', function () {
  ThemeController.init();     // 1. Apply theme first (prevents FOUC)
  GreetingController.init();  // 2. Start clock, restore username
  TimerController.init();     // 3. Load stored duration, render display
  TodoController.init();      // 4. Load tasks, render list
  LinksController.init();     // 5. Load links, render panel
});
```

Order matters for ThemeController (must run first to avoid flash of wrong theme); the remaining four are order-independent among themselves.

---

