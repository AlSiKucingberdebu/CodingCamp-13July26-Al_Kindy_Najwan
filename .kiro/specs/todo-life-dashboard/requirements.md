# Requirements Document

## Introduction

The To-Do Life Dashboard is a client-side daily productivity web application built with HTML, CSS, and Vanilla JavaScript. It gives users a unified view of their day through four main widgets: a greeting display with current time and date, a configurable focus/Pomodoro timer, a persistent to-do list, and a quick-links panel. All data is stored in the browser's LocalStorage — no backend or server is required. The app can be opened as a standalone web page or used as a browser homepage.

The file structure is strictly one `index.html` at the root, one `css/style.css` for all styling, and one `js/app.js` for all logic. No inline `<style>` or `<script>` blocks are permitted in `index.html`.

---

## Glossary

- **Dashboard**: The single-page web application delivered by `index.html`.
- **App**: The Dashboard application as a whole.
- **Greeting_Widget**: The UI section that displays the current time, date, and a personalized greeting.
- **Timer**: The focus/Pomodoro countdown timer widget.
- **Todo_List**: The widget that manages the user's task items.
- **Task**: A single to-do item stored in the Todo_List.
- **Quick_Links**: The widget that displays user-defined shortcut buttons to external websites.
- **Link**: A single quick-link entry containing a label and a URL.
- **LocalStorage**: The browser's `localStorage` Web API, used as the sole persistence layer.
- **Theme**: The visual color scheme of the Dashboard, either `light` or `dark`.
- **Username**: The user's display name, entered by the user and shown in the greeting.
- **Pomodoro_Duration**: The countdown duration (in minutes) configured by the user for the Timer.

---

## Requirements

### Requirement 1: Project Structure and Code Organisation

**User Story:** As a developer, I want a clean single-file-per-concern structure, so that the codebase is easy to read and maintain.

#### Acceptance Criteria

1. THE App SHALL deliver all HTML markup through a single `index.html` file at the project root.
2. THE App SHALL deliver all CSS styles through a single file at `css/style.css`.
3. THE App SHALL deliver all JavaScript logic through a single file at `js/app.js`.
4. THE `index.html` SHALL link `css/style.css` via a `<link>` element and `js/app.js` via a `<script>` element, with no inline `<style>` or `<script>` blocks present in `index.html`.
5. THE App SHALL function without a backend server, relying solely on static files opened in a browser.

---

### Requirement 2: Greeting Widget — Time and Date Display

**User Story:** As a user, I want to see the current time and date at a glance, so that I always know when I am.

#### Acceptance Criteria

1. THE Greeting_Widget SHALL display the current local time in HH:MM:SS format.
2. WHEN one second elapses, THE Greeting_Widget SHALL update the displayed time without a page reload.
3. THE Greeting_Widget SHALL display the current local date in a human-readable format that includes the full weekday name, day, month name, and year (e.g., "Monday, 14 July 2025").

---

### Requirement 3: Greeting Widget — Time-Based Greeting

**User Story:** As a user, I want to see a greeting that matches the time of day, so that the dashboard feels personal and contextual.

#### Acceptance Criteria

1. WHEN the local hour is between 05:00 and 11:59 inclusive, THE Greeting_Widget SHALL display the greeting "Good Morning".
2. WHEN the local hour is between 12:00 and 17:59 inclusive, THE Greeting_Widget SHALL display the greeting "Good Afternoon".
3. WHEN the local hour is between 18:00 and 23:59 inclusive, THE Greeting_Widget SHALL display the greeting "Good Evening".
4. WHEN the local hour is between 00:00 and 04:59 inclusive, THE Greeting_Widget SHALL display the greeting "Good Night".
5. WHEN the local time crosses a greeting boundary, THE Greeting_Widget SHALL update the greeting text without a page reload.

---

### Requirement 4: Greeting Widget — Custom Username

**User Story:** As a user, I want to enter my name so that the greeting addresses me personally.

#### Acceptance Criteria

1. THE Greeting_Widget SHALL display an input field or prompt that allows the user to enter a Username.
2. WHEN the user submits a non-empty Username, THE Greeting_Widget SHALL append the Username to the greeting (e.g., "Good Morning, Alex").
3. WHEN the user submits a non-empty Username, THE App SHALL persist the Username in LocalStorage under a defined key.
4. WHEN the App loads and a stored Username is present in LocalStorage, THE Greeting_Widget SHALL display the stored Username in the greeting without prompting the user again.
5. IF the user clears the Username field and submits an empty value, THEN THE Greeting_Widget SHALL display the greeting without a name suffix.

---

### Requirement 5: Focus Timer — Countdown

**User Story:** As a user, I want a countdown timer so that I can track focused work sessions.

#### Acceptance Criteria

1. THE Timer SHALL display the remaining time in MM:SS format.
2. WHEN the App loads and no Pomodoro_Duration is stored in LocalStorage, THE Timer SHALL initialise the countdown to 25 minutes (25:00).
3. WHEN the user presses the Start button and the Timer is not already running, THE Timer SHALL begin counting down one second per second.
4. WHEN the user presses the Stop button and the Timer is running, THE Timer SHALL pause the countdown at the current remaining time.
5. WHEN the user presses the Reset button, THE Timer SHALL stop any active countdown and restore the display to the configured Pomodoro_Duration.
6. WHEN the countdown reaches 00:00, THE Timer SHALL stop automatically and notify the user that the session has ended (e.g., via a browser alert or an on-screen message).

---

### Requirement 6: Focus Timer — Configurable Duration

**User Story:** As a user, I want to set a custom timer duration so that I can adapt the timer to my preferred work session length.

#### Acceptance Criteria

1. THE Timer SHALL provide an input control that allows the user to specify the Pomodoro_Duration in whole minutes.
2. WHEN the user sets a Pomodoro_Duration of 1 minute or greater and confirms the value, THE Timer SHALL update the countdown display to the new duration and stop any active countdown.
3. IF the user enters a Pomodoro_Duration of less than 1 minute or a non-numeric value, THEN THE Timer SHALL reject the input and retain the previous Pomodoro_Duration.
4. WHEN the user confirms a valid Pomodoro_Duration, THE App SHALL persist the Pomodoro_Duration value in LocalStorage under a defined key.
5. WHEN the App loads and a Pomodoro_Duration is stored in LocalStorage, THE Timer SHALL initialise the countdown to the stored duration.

---

### Requirement 7: To-Do List — Add Tasks

**User Story:** As a user, I want to add tasks to my to-do list so that I can track what I need to do today.

#### Acceptance Criteria

1. THE Todo_List SHALL provide a text input field and a submit control for adding a new Task.
2. WHEN the user submits a non-empty task description, THE Todo_List SHALL add the new Task to the list and display it immediately.
3. WHEN the user submits a new Task, THE Todo_List SHALL clear the text input field after the Task is added.
4. IF the user submits an empty or whitespace-only task description, THEN THE Todo_List SHALL not add the Task and SHALL retain focus on the input field.
5. WHEN a Task is added, THE App SHALL persist the updated task list in LocalStorage under a defined key.

---

### Requirement 8: To-Do List — Edit Tasks

**User Story:** As a user, I want to edit existing tasks so that I can correct or update task descriptions.

#### Acceptance Criteria

1. THE Todo_List SHALL provide an edit control for each Task.
2. WHEN the user activates the edit control for a Task, THE Todo_List SHALL replace the task description text with an editable input field pre-populated with the current description.
3. WHEN the user confirms the edit with a non-empty description, THE Todo_List SHALL update the Task's displayed description and exit edit mode.
4. IF the user confirms the edit with an empty or whitespace-only description, THEN THE Todo_List SHALL retain the original description and exit edit mode.
5. WHEN a Task description is updated, THE App SHALL persist the updated task list in LocalStorage.

---

### Requirement 9: To-Do List — Mark Tasks as Done

**User Story:** As a user, I want to mark tasks as done so that I can visually track my progress.

#### Acceptance Criteria

1. THE Todo_List SHALL provide a checkbox or toggle control for each Task to mark it as done or undone.
2. WHEN the user marks a Task as done, THE Todo_List SHALL apply a visual strikethrough style to the task description.
3. WHEN the user marks a done Task as undone, THE Todo_List SHALL remove the strikethrough style from the task description.
4. WHEN a Task's done state changes, THE App SHALL persist the updated task list in LocalStorage.

---

### Requirement 10: To-Do List — Delete Tasks

**User Story:** As a user, I want to delete tasks so that I can remove items that are no longer relevant.

#### Acceptance Criteria

1. THE Todo_List SHALL provide a delete control for each Task.
2. WHEN the user activates the delete control for a Task, THE Todo_List SHALL remove that Task from the list immediately.
3. WHEN a Task is deleted, THE App SHALL persist the updated task list in LocalStorage.

---

### Requirement 11: To-Do List — Persistence on Load

**User Story:** As a user, I want my tasks to be restored when I reopen the dashboard so that I do not lose my list between sessions.

#### Acceptance Criteria

1. WHEN the App loads and a task list is stored in LocalStorage, THE Todo_List SHALL restore and display all stored Tasks with their descriptions and done states.
2. WHEN the App loads and no task list is stored in LocalStorage, THE Todo_List SHALL display an empty list.

---

### Requirement 12: Quick Links — Add and Display Links

**User Story:** As a user, I want to add shortcut buttons to my favourite websites so that I can navigate quickly without typing URLs.

#### Acceptance Criteria

1. THE Quick_Links SHALL provide input fields for a Link label and a Link URL, and a submit control for adding a new Link.
2. WHEN the user submits a Link with a non-empty label and a non-empty URL, THE Quick_Links SHALL display a clickable button labelled with the provided label.
3. WHEN the user clicks a Link button, THE App SHALL open the associated URL in a new browser tab.
4. IF the user submits a Link with an empty label or an empty URL, THEN THE Quick_Links SHALL not add the Link.
5. WHEN a Link is added, THE App SHALL persist the updated link list in LocalStorage under a defined key.

---

### Requirement 13: Quick Links — Delete Links

**User Story:** As a user, I want to remove quick links I no longer need so that the panel stays tidy.

#### Acceptance Criteria

1. THE Quick_Links SHALL provide a delete control for each Link button.
2. WHEN the user activates the delete control for a Link, THE Quick_Links SHALL remove that Link from the panel immediately.
3. WHEN a Link is deleted, THE App SHALL persist the updated link list in LocalStorage.

---

### Requirement 14: Quick Links — Persistence on Load

**User Story:** As a user, I want my quick links to be restored when I reopen the dashboard so that my shortcuts are always available.

#### Acceptance Criteria

1. WHEN the App loads and a link list is stored in LocalStorage, THE Quick_Links SHALL restore and display all stored Links as clickable buttons.
2. WHEN the App loads and no link list is stored in LocalStorage, THE Quick_Links SHALL display an empty panel.

---

### Requirement 15: Light/Dark Mode Toggle

**User Story:** As a user, I want to switch between light and dark themes so that I can choose a comfortable visual style.

#### Acceptance Criteria

1. THE App SHALL provide a toggle control that switches the Theme between `light` and `dark`.
2. WHEN the user activates the Theme toggle, THE App SHALL apply the selected Theme to the entire Dashboard immediately without a page reload.
3. WHEN the Theme is changed, THE App SHALL persist the selected Theme value in LocalStorage under a defined key.
4. WHEN the App loads and a Theme value is stored in LocalStorage, THE App SHALL apply the stored Theme before the Dashboard becomes visible to the user.
5. WHEN the App loads and no Theme value is stored in LocalStorage, THE App SHALL default to the `light` Theme.

---

### Requirement 16: Browser Compatibility

**User Story:** As a user, I want the dashboard to work reliably across modern browsers so that I can use it regardless of my browser choice.

#### Acceptance Criteria

1. THE App SHALL render and function correctly in the current stable versions of Google Chrome, Mozilla Firefox, Microsoft Edge, and Apple Safari.
2. THE App SHALL use only standard HTML5, CSS3, and ECMAScript 2017 or later APIs that are supported across all four browsers listed above.
3. THE App SHALL not rely on any browser-specific prefixes or non-standard APIs as the sole implementation of any feature.

---

### Requirement 17: Performance and Responsiveness

**User Story:** As a user, I want the dashboard to load quickly and respond without noticeable lag so that it does not slow down my workflow.

#### Acceptance Criteria

1. THE App SHALL complete its initial render and display all widgets within 2 seconds on a standard desktop machine loading the files from the local filesystem.
2. WHEN the user interacts with any widget control (add, edit, delete, toggle, timer button), THE App SHALL reflect the change in the UI within 100 milliseconds.
3. THE App SHALL maintain smooth timer countdown updates with no visible skipping or freezing during normal operation.

---

### Requirement 18: Accessible and Readable Visual Design

**User Story:** As a user, I want a clean, readable interface so that I can use the dashboard comfortably without visual strain.

#### Acceptance Criteria

1. THE App SHALL use a font size of at least 14px for all body text and task descriptions.
2. THE App SHALL maintain a minimum contrast ratio of 4.5:1 between text and its background colour in both the `light` and `dark` Themes, in accordance with WCAG 2.1 AA guidelines.
3. THE App SHALL apply consistent visual grouping to each widget (e.g., via cards, borders, or background panels) so that the four main sections are clearly distinguishable.
4. THE App SHALL be usable on viewport widths from 320px to 1920px without horizontal scrolling or content overflow.
