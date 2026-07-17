/* ============================================================
   To-Do Life Dashboard — js/app.js
   All application logic lives in this single file.
   Architecture (top-to-bottom):
     Layer 1  — Pure helpers  (Storage, TimeHelpers, Validator)
     Layer 2  — Controllers   (Theme, Greeting, Timer, Todo, Links)
     Layer 3  — Bootstrap     (DOMContentLoaded init sequence)
   ============================================================ */

/* ------------------------------------------------------------
   LocalStorage key constants
   All prefixed "tld_" to avoid collisions with other apps.
   ------------------------------------------------------------ */
var tld_username       = 'tld_username';
var tld_timer_duration = 'tld_timer_duration';
var tld_tasks          = 'tld_tasks';
var tld_links          = 'tld_links';
var tld_theme          = 'tld_theme';

// Aliases kept for backward compatibility with existing code
var KEY_USERNAME       = tld_username;
var KEY_TIMER_DURATION = tld_timer_duration;
var KEY_TASKS          = tld_tasks;
var KEY_LINKS          = tld_links;
var KEY_THEME          = tld_theme;

/* ------------------------------------------------------------
   Layer 1 — Storage helper
   Centralises all localStorage access so controllers never
   call localStorage directly.
   ------------------------------------------------------------ */
var Storage = {
  /**
   * Retrieve and JSON-parse a value from localStorage.
   * Returns null — never throws — when the key is absent or
   * the stored string is not valid JSON.
   *
   * @param  {string} key
   * @returns {*|null}
   */
  get: function (key) {
    try {
      var raw = localStorage.getItem(key);
      if (raw === null) { return null; }
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  },

  /**
   * JSON-stringify a value and store it in localStorage.
   *
   * @param {string} key
   * @param {*}      value
   */
  set: function (key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  /**
   * Remove a key from localStorage.
   *
   * @param {string} key
   */
  remove: function (key) {
    localStorage.removeItem(key);
  }
};

/* ------------------------------------------------------------
   Additional helpers and controllers will be added below
   in subsequent tasks (TimeHelpers, Validator, controllers,
   and the DOMContentLoaded bootstrap sequence).
   ------------------------------------------------------------ */

// ─── TimeHelpers ──────────────────────────────────────────────────────────────
// Pure functions for time formatting. No DOM access, no side effects.
var TimeHelpers = {
  // Maps an hour (0–23) to a greeting string.
  // 0–4   → "Good Night"
  // 5–11  → "Good Morning"
  // 12–17 → "Good Afternoon"
  // 18–23 → "Good Evening"
  getGreeting: function(hour) {
    if (hour >= 0 && hour <= 4)  return 'Good Night';
    if (hour >= 5 && hour <= 11) return 'Good Morning';
    if (hour >= 12 && hour <= 17) return 'Good Afternoon';
    return 'Good Evening';
  },

  // Pads a single-digit number with a leading zero.
  // e.g. 5 → "05", 0 → "00", 12 → "12"
  zeroPad: function(n) {
    return n < 10 ? '0' + n : '' + n;
  },

  // Returns the time portion of a Date as "HH:MM:SS".
  formatTime: function(date) {
    return (
      TimeHelpers.zeroPad(date.getHours()) + ':' +
      TimeHelpers.zeroPad(date.getMinutes()) + ':' +
      TimeHelpers.zeroPad(date.getSeconds())
    );
  },

  // Returns the date portion of a Date as "Weekday, DD Month YYYY".
  // e.g. "Monday, 14 July 2025"
  formatDate: function(date) {
    var days   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    var months = ['January','February','March','April','May','June',
                  'July','August','September','October','November','December'];
    return (
      days[date.getDay()] + ', ' +
      TimeHelpers.zeroPad(date.getDate()) + ' ' +
      months[date.getMonth()] + ' ' +
      date.getFullYear()
    );
  },

  // Converts a total number of seconds to "MM:SS".
  // e.g. 1500 → "25:00", 90 → "01:30"
  formatCountdown: function(seconds) {
    var mins = Math.floor(seconds / 60);
    var secs = seconds % 60;
    return TimeHelpers.zeroPad(mins) + ':' + TimeHelpers.zeroPad(secs);
  }
};

// ─── Validator ────────────────────────────────────────────────────────────────
// Pure functions returning true/false. No DOM access, no side effects.
var Validator = {
  // Returns true if str contains at least one non-whitespace character.
  isNonEmpty: function(str) {
    return str.trim().length > 0;
  },

  // Returns true if str starts with "http://" or "https://".
  isValidUrl: function(str) {
    return str.startsWith('http://') || str.startsWith('https://');
  },

  // Returns true if n is an integer in the range [1, 99].
  // Callers must convert string input to a number (e.g. parseInt(value, 10))
  // before passing here.
  isValidDuration: function(n) {
    return Number.isInteger(n) && n >= 1 && n <= 99;
  },

  // Returns true if str.length does not exceed max.
  maxLength: function(str, max) {
    return str.length <= max;
  }
};

// ─── ThemeController ──────────────────────────────────────────────────────────
// Manages light/dark theme: reads from Storage, applies to <html>, persists
// changes, and wires the #theme-toggle button.
var ThemeController = {
  // Tracks the currently active theme string ("light" or "dark").
  _currentTheme: 'light',

  /**
   * Read the stored theme (default "light"), apply it, and attach the
   * toggle listener.  Must be called FIRST in the bootstrap sequence to
   * prevent a flash of the wrong theme.
   */
  init: function () {
    var stored = Storage.get(tld_theme);
    ThemeController._currentTheme = (stored === 'dark') ? 'dark' : 'light';
    ThemeController._applyTheme(ThemeController._currentTheme);

    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', ThemeController._toggle);
    }
  },

  /**
   * Set the data-theme attribute on <html> and update the toggle button's
   * aria-label and icon to match the active theme.
   *
   * @param {string} theme  "light" or "dark"
   */
  _applyTheme: function (theme) {
    document.documentElement.setAttribute('data-theme', theme);

    var btn = document.getElementById('theme-toggle');
    if (btn) {
      if (theme === 'dark') {
        btn.textContent   = '☀️';
        btn.setAttribute('aria-label', 'Switch to light mode');
      } else {
        btn.textContent   = '🌙';
        btn.setAttribute('aria-label', 'Switch to dark mode');
      }
    }
  },

  /**
   * Flip the current theme, persist the new value, and re-apply.
   */
  _toggle: function () {
    var next = (ThemeController._currentTheme === 'dark') ? 'light' : 'dark';
    ThemeController._currentTheme = next;
    Storage.set(tld_theme, next);
    ThemeController._applyTheme(next);
  }
};

// ─── GreetingController ───────────────────────────────────────────────────────
// Manages the greeting widget: live clock, date display, time-aware greeting,
// and username personalisation with localStorage persistence.
var GreetingController = {
  // The currently stored username (empty string means no name set).
  _username: '',

  /**
   * Restore the saved username, start the 1-second interval, and fire the
   * first tick immediately so the widget is populated before the first second
   * elapses.
   */
  init: function () {
    var stored = Storage.get(tld_username);
    GreetingController._username = (typeof stored === 'string' && stored.length > 0)
      ? stored
      : '';

    // Populate the input field with the stored name so the user can see it.
    var input = document.getElementById('username-input');
    if (input && GreetingController._username) {
      input.value = GreetingController._username;
    }

    // Start the clock — tick once immediately, then every second.
    setInterval(GreetingController._tick, 1000);
    GreetingController._tick();

    // Wire up the "Set Name" button and Enter key on the input.
    var btn = document.getElementById('username-submit');
    if (btn) {
      btn.addEventListener('click', GreetingController._onUsernameSubmit);
    }
    if (input) {
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          GreetingController._onUsernameSubmit();
        }
      });
    }
  },

  /**
   * Called once per second by setInterval.
   * Captures the current time and delegates rendering to the three helpers.
   */
  _tick: function () {
    var now = new Date();
    GreetingController._renderClock(now);
    GreetingController._renderDate(now);
    GreetingController._renderGreeting(now);
  },

  /**
   * Write the current time as "HH:MM:SS" to #clock.
   *
   * @param {Date} date
   */
  _renderClock: function (date) {
    var el = document.getElementById('clock');
    if (el) {
      el.textContent = TimeHelpers.formatTime(date);
    }
  },

  /**
   * Write the current date as "Weekday, DD Month YYYY" to #date-display.
   *
   * @param {Date} date
   */
  _renderDate: function (date) {
    var el = document.getElementById('date-display');
    if (el) {
      el.textContent = TimeHelpers.formatDate(date);
    }
  },

  /**
   * Build and write the greeting string to #greeting-text.
   * Format: "<Time greeting>[, <username>]"
   *
   * @param {Date} date
   */
  _renderGreeting: function (date) {
    var el = document.getElementById('greeting-text');
    if (!el) { return; }

    var greeting = TimeHelpers.getGreeting(date.getHours());
    if (Validator.isNonEmpty(GreetingController._username)) {
      greeting += ', ' + GreetingController._username;
    }
    el.textContent = greeting;
  },

  /**
   * Handle the "Set Name" button click and Enter keypress on the input.
   * Validates the value, persists it, and re-renders the greeting immediately.
   * If the value is empty, the stored username is cleared.
   */
  _onUsernameSubmit: function () {
    var input = document.getElementById('username-input');
    var value = input ? input.value : '';

    if (Validator.isNonEmpty(value)) {
      // Trim before storing so leading/trailing whitespace is not persisted.
      var trimmed = value.trim();
      GreetingController._username = trimmed;
      Storage.set(tld_username, trimmed);
    } else {
      // Empty submission — clear the stored name.
      GreetingController._username = '';
      Storage.remove(tld_username);
    }

    // Re-render greeting immediately without waiting for the next tick.
    GreetingController._renderGreeting(new Date());
  }
};

// ─── TimerController ──────────────────────────────────────────────────────────
// Manages the focus/Pomodoro countdown timer: configurable duration,
// start/stop/reset controls, per-tick rendering, and a session-complete
// notification banner.
var TimerController = {
  // ── Internal state ────────────────────────────────────────────────────────

  /** Configured duration in seconds (e.g. 25 min → 1500). */
  _durationSeconds: 0,

  /** Remaining seconds in the current countdown. */
  _remainingSeconds: 0,

  /** Whether the countdown is currently ticking. */
  _running: false,

  /** Handle returned by setInterval; null when the timer is not ticking. */
  _interval: null,

  // ── Public API ────────────────────────────────────────────────────────────

  /**
   * Load the stored duration (default 25 min), initialise state, render the
   * display, and hide the notification banner.  Wire all button click
   * listeners.  Must be called once inside DOMContentLoaded.
   */
  init: function () {
    var stored = Storage.get(tld_timer_duration);
    var minutes = (typeof stored === 'number' && Validator.isValidDuration(stored))
      ? stored
      : 25;

    TimerController._durationSeconds  = minutes * 60;
    TimerController._remainingSeconds = TimerController._durationSeconds;
    TimerController._render();
    TimerController._hideNotification();

    // Wire button listeners.
    var startBtn  = document.getElementById('timer-start');
    var stopBtn   = document.getElementById('timer-stop');
    var resetBtn  = document.getElementById('timer-reset');
    var setBtn    = document.getElementById('duration-submit');

    if (startBtn)  { startBtn.addEventListener('click', TimerController._start); }
    if (stopBtn)   { stopBtn.addEventListener('click', TimerController._stop); }
    if (resetBtn)  { resetBtn.addEventListener('click', TimerController._reset); }
    if (setBtn)    { setBtn.addEventListener('click', TimerController._setDuration); }
  },

  // ── Private methods ───────────────────────────────────────────────────────

  /**
   * Begin the countdown.  Guards against double-starting and against
   * starting when there is no time left.
   */
  _start: function () {
    if (TimerController._running || TimerController._remainingSeconds === 0) {
      return;
    }
    TimerController._running = true;
    TimerController._hideNotification();
    TimerController._interval = setInterval(TimerController._tick, 1000);
  },

  /**
   * Pause the countdown by clearing the interval and marking as not running.
   */
  _stop: function () {
    clearInterval(TimerController._interval);
    TimerController._interval = null;
    TimerController._running  = false;
  },

  /**
   * Stop any active countdown, restore remaining time to the full configured
   * duration, hide the notification banner, and re-render.
   */
  _reset: function () {
    TimerController._stop();
    TimerController._remainingSeconds = TimerController._durationSeconds;
    TimerController._hideNotification();
    TimerController._render();
  },

  /**
   * Called by setInterval once per second.  Decrements the counter; stops
   * and shows the notification when the countdown reaches zero.  Always
   * re-renders the display.
   */
  _tick: function () {
    TimerController._remainingSeconds -= 1;

    if (TimerController._remainingSeconds === 0) {
      TimerController._stop();
      TimerController._showNotification();
    }

    TimerController._render();
  },

  /**
   * Read the desired duration from #duration-input, validate it, and — if
   * valid — persist it and reset the countdown to the new duration.
   * Writes an inline error to #duration-error on invalid input.
   *
   * Called with no arguments; reads the DOM input internally.
   */
  _setDuration: function () {
    var input   = document.getElementById('duration-input');
    var errorEl = document.getElementById('duration-error');
    var raw     = input ? input.value : '';
    var minutes = parseInt(raw, 10);

    if (!Validator.isValidDuration(minutes)) {
      if (errorEl) {
        errorEl.textContent = 'Please enter a whole number between 1 and 99.';
      }
      return;
    }

    // Valid — clear any previous error, persist, and reset.
    if (errorEl) { errorEl.textContent = ''; }
    Storage.set(tld_timer_duration, minutes);
    TimerController._durationSeconds = minutes * 60;
    TimerController._reset();
  },

  /**
   * Write the current remaining time in MM:SS format to #timer-display.
   */
  _render: function () {
    var el = document.getElementById('timer-display');
    if (el) {
      el.textContent = TimeHelpers.formatCountdown(TimerController._remainingSeconds);
    }
  },

  /**
   * Make the session-complete notification banner visible by removing the
   * .hidden class from #timer-notification.
   */
  _showNotification: function () {
    var el = document.getElementById('timer-notification');
    if (el) {
      el.classList.remove('hidden');
    }
  },

  /**
   * Hide the session-complete notification banner by adding the .hidden
   * class to #timer-notification.
   */
  _hideNotification: function () {
    var el = document.getElementById('timer-notification');
    if (el) {
      el.classList.add('hidden');
    }
  }
};

// ─── TodoController ───────────────────────────────────────────────────────────
// Manages the to-do list widget: add, edit, done-toggle, and delete tasks,
// with full localStorage persistence and inline edit mode.
var TodoController = {
  // ── Internal state ────────────────────────────────────────────────────────

  /** Array of task objects: { id, text, done } */
  _tasks: [],

  /** The id of the task currently in edit mode, or null. */
  _editingId: null,

  // ── Public API ────────────────────────────────────────────────────────────

  /**
   * Load persisted tasks from localStorage, render the list, and attach
   * the event listeners for adding tasks.  Must be called once inside
   * DOMContentLoaded.
   */
  init: function () {
    var stored = Storage.get(tld_tasks);
    TodoController._tasks = Array.isArray(stored) ? stored : [];
    TodoController._render();

    // Wire the "Add" button click.
    var submitBtn = document.getElementById('todo-submit');
    if (submitBtn) {
      submitBtn.addEventListener('click', function () {
        var input = document.getElementById('todo-input');
        TodoController._addTask(input ? input.value : '');
      });
    }

    // Wire the Enter key on the task input.
    var input = document.getElementById('todo-input');
    if (input) {
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          TodoController._addTask(input.value);
        }
      });
    }
  },

  // ── Private methods ───────────────────────────────────────────────────────

  /**
   * Validate and add a new task.
   * - Rejects empty / whitespace-only text (keeps focus on input).
   * - Rejects text exceeding 500 characters (keeps focus on input).
   * - Creates a unique id using Date.now() + a 4-digit random suffix.
   *
   * @param {string} text  Raw value from the task input field.
   */
  _addTask: function (text) {
    var input = document.getElementById('todo-input');

    if (!Validator.isNonEmpty(text) || !Validator.maxLength(text, 500)) {
      // Invalid — keep focus so the user can correct.
      if (input) { input.focus(); }
      return;
    }

    var rand4 = Math.floor(Math.random() * 9000) + 1000;
    var task = {
      id:   't_' + Date.now() + '_' + rand4,
      text: text.trim(),
      done: false
    };

    TodoController._tasks.push(task);
    TodoController._persist();
    TodoController._render();

    // Clear the input after a successful add.
    if (input) { input.value = ''; }
  },

  /**
   * Remove a task by id, then persist and re-render.
   *
   * @param {string} id  Task id to remove.
   */
  _deleteTask: function (id) {
    TodoController._tasks = TodoController._tasks.filter(function (t) {
      return t.id !== id;
    });
    TodoController._persist();
    TodoController._render();
  },

  /**
   * Flip the `.done` boolean on the matching task, then persist and re-render.
   *
   * @param {string} id  Task id to toggle.
   */
  _toggleDone: function (id) {
    TodoController._tasks = TodoController._tasks.map(function (t) {
      if (t.id === id) {
        return { id: t.id, text: t.text, done: !t.done };
      }
      return t;
    });
    TodoController._persist();
    TodoController._render();
  },

  /**
   * Enter edit mode for a task.  Only one task can be in edit mode at a
   * time — activating edit on a new task implicitly cancels any open edit.
   *
   * @param {string} id  Task id to edit.
   */
  _startEdit: function (id) {
    TodoController._editingId = id;
    TodoController._render();
  },

  /**
   * Confirm an edit.
   * - If newText is non-empty (after trim), update the task text.
   * - If newText is empty/whitespace, retain the original text.
   * - Either way, clear edit mode, persist, and re-render.
   *
   * @param {string} id       Task id being edited.
   * @param {string} newText  Value from the inline edit input.
   */
  _confirmEdit: function (id, newText) {
    if (Validator.isNonEmpty(newText)) {
      TodoController._tasks = TodoController._tasks.map(function (t) {
        if (t.id === id) {
          return { id: t.id, text: newText.trim(), done: t.done };
        }
        return t;
      });
    }
    // Regardless of validity, exit edit mode.
    TodoController._editingId = null;
    TodoController._persist();
    TodoController._render();
  },

  /**
   * Cancel an in-progress edit without saving any changes.
   */
  _cancelEdit: function () {
    TodoController._editingId = null;
    TodoController._render();
  },

  /**
   * Persist the current tasks array to localStorage.
   */
  _persist: function () {
    Storage.set(tld_tasks, TodoController._tasks);
  },

  /**
   * Clear the #todo-list element and re-build it from the current
   * _tasks array.
   */
  _render: function () {
    var list = document.getElementById('todo-list');
    if (!list) { return; }

    // Remove all existing children.
    while (list.firstChild) {
      list.removeChild(list.firstChild);
    }

    TodoController._tasks.forEach(function (task) {
      list.appendChild(TodoController._buildTaskEl(task));
    });
  },

  /**
   * Build and return a <li> element for a single task.
   *
   * Normal mode:
   *   [checkbox] [<span> task text] [Edit btn] [Delete btn]
   *
   * Edit mode (task.id === _editingId):
   *   [checkbox] [<input> pre-filled text] [Confirm btn] [Delete btn]
   *   Enter → confirm, Escape → cancel
   *
   * The <li> receives the .task-done class when task.done is true.
   *
   * @param   {{ id: string, text: string, done: boolean }} task
   * @returns {HTMLLIElement}
   */
  _buildTaskEl: function (task) {
    var li = document.createElement('li');
    if (task.done) {
      li.classList.add('task-done');
    }

    // ── Checkbox ──────────────────────────────────────────────────────────
    var checkbox = document.createElement('input');
    checkbox.type    = 'checkbox';
    checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', 'Mark task as done: ' + task.text);
    checkbox.addEventListener('change', function () {
      TodoController._toggleDone(task.id);
    });
    li.appendChild(checkbox);

    // ── Text area: span (normal) or input (edit mode) ─────────────────────
    var isEditing = (task.id === TodoController._editingId);

    if (isEditing) {
      // Inline edit input.
      var editInput = document.createElement('input');
      editInput.type      = 'text';
      editInput.value     = task.text;
      editInput.maxLength = 500;
      editInput.setAttribute('aria-label', 'Edit task text');
      editInput.className = 'task-edit-input';

      // Enter → confirm, Escape → cancel.
      editInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          TodoController._confirmEdit(task.id, editInput.value);
        } else if (e.key === 'Escape') {
          TodoController._cancelEdit();
        }
      });

      li.appendChild(editInput);

      // Focus the edit input after the element is attached to the DOM.
      // Using setTimeout 0 ensures the element is rendered first.
      setTimeout(function () { editInput.focus(); }, 0);

      // ── Confirm button (replaces Edit in edit mode) ────────────────────
      var confirmBtn = document.createElement('button');
      confirmBtn.textContent = 'Save';
      confirmBtn.setAttribute('aria-label', 'Save task edit');
      confirmBtn.addEventListener('click', function () {
        TodoController._confirmEdit(task.id, editInput.value);
      });
      li.appendChild(confirmBtn);

      // ── Cancel button ──────────────────────────────────────────────────
      var cancelBtn = document.createElement('button');
      cancelBtn.textContent = 'Cancel';
      cancelBtn.setAttribute('aria-label', 'Cancel task edit');
      cancelBtn.addEventListener('click', function () {
        TodoController._cancelEdit();
      });
      li.appendChild(cancelBtn);

    } else {
      // Normal display span.
      var span = document.createElement('span');
      span.textContent = task.text;
      span.className   = 'task-text';
      li.appendChild(span);

      // ── Edit button ────────────────────────────────────────────────────
      var editBtn = document.createElement('button');
      editBtn.textContent = 'Edit';
      editBtn.setAttribute('aria-label', 'Edit task: ' + task.text);
      editBtn.addEventListener('click', function () {
        TodoController._startEdit(task.id);
      });
      li.appendChild(editBtn);
    }

    // ── Delete button (always present) ────────────────────────────────────
    var deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.setAttribute('aria-label', 'Delete task: ' + task.text);
    deleteBtn.addEventListener('click', function () {
      TodoController._deleteTask(task.id);
    });
    li.appendChild(deleteBtn);

    return li;
  }
};

// ─── LinksController ──────────────────────────────────────────────────────────
// Manages the quick-links widget: add, delete, and persist labelled URLs with
// inline validation, and render clickable links that open in a new tab.
var LinksController = {
  // ── Internal state ────────────────────────────────────────────────────────

  /** Array of link objects: { id, label, url } */
  _links: [],

  // ── Public API ────────────────────────────────────────────────────────────

  /**
   * Load persisted links from localStorage, render the list, and attach
   * the event listener for adding links.  Must be called once inside
   * DOMContentLoaded.
   */
  init: function () {
    var stored = Storage.get(tld_links);
    LinksController._links = Array.isArray(stored) ? stored : [];
    LinksController._render();

    // Wire the "Add Link" button click.
    var submitBtn = document.getElementById('link-submit');
    if (submitBtn) {
      submitBtn.addEventListener('click', function () {
        var labelInput = document.getElementById('link-label-input');
        var urlInput   = document.getElementById('link-url-input');
        LinksController._addLink(
          labelInput ? labelInput.value : '',
          urlInput   ? urlInput.value   : ''
        );
      });
    }
  },

  // ── Private methods ───────────────────────────────────────────────────────

  /**
   * Validate inputs and add a new link.
   * - Rejects empty/whitespace label (shows inline error in #link-label-error).
   * - Rejects URLs that don't start with http:// or https:// (shows inline
   *   error in #link-url-error).
   * - On success: creates a unique id, pushes to _links, persists, renders,
   *   and clears both inputs.
   *
   * @param {string} label  Raw value from #link-label-input.
   * @param {string} url    Raw value from #link-url-input.
   */
  _addLink: function (label, url) {
    var labelErrorEl = document.getElementById('link-label-error');
    var urlErrorEl   = document.getElementById('link-url-error');

    var labelValid = Validator.isNonEmpty(label);
    var urlValid   = Validator.isValidUrl(url);

    // Show or clear the label inline error.
    if (labelErrorEl) {
      labelErrorEl.textContent = labelValid ? '' : 'Please enter a label.';
    }

    // Show or clear the URL inline error.
    if (urlErrorEl) {
      urlErrorEl.textContent = urlValid ? '' : 'Please enter a valid URL starting with http:// or https://';
    }

    // Bail out if either field is invalid.
    if (!labelValid || !urlValid) {
      return;
    }

    var rand4 = Math.floor(Math.random() * 9000) + 1000;
    var link = {
      id:    'l_' + Date.now() + '_' + rand4,
      label: label.trim(),
      url:   url.trim()
    };

    LinksController._links.push(link);
    LinksController._persist();
    LinksController._render();

    // Clear both inputs after a successful add.
    var labelInput = document.getElementById('link-label-input');
    var urlInput   = document.getElementById('link-url-input');
    if (labelInput) { labelInput.value = ''; }
    if (urlInput)   { urlInput.value   = ''; }
  },

  /**
   * Remove a link by id, then persist and re-render.
   *
   * @param {string} id  Link id to remove.
   */
  _deleteLink: function (id) {
    LinksController._links = LinksController._links.filter(function (l) {
      return l.id !== id;
    });
    LinksController._persist();
    LinksController._render();
  },

  /**
   * Persist the current links array to localStorage.
   */
  _persist: function () {
    Storage.set(tld_links, LinksController._links);
  },

  /**
   * Clear the #links-list element and re-build it from the current
   * _links array.
   */
  _render: function () {
    var list = document.getElementById('links-list');
    if (!list) { return; }

    // Remove all existing children.
    while (list.firstChild) {
      list.removeChild(list.firstChild);
    }

    LinksController._links.forEach(function (link) {
      list.appendChild(LinksController._buildLinkEl(link));
    });
  },

  /**
   * Build and return a wrapper <div> element for a single link.
   *
   * Structure:
   *   <div class="link-item">
   *     <a href="url" target="_blank" rel="noopener noreferrer">label</a>
   *     <button aria-label="Delete link: label">Delete</button>
   *   </div>
   *
   * @param   {{ id: string, label: string, url: string }} link
   * @returns {HTMLDivElement}
   */
  _buildLinkEl: function (link) {
    var wrapper = document.createElement('div');
    wrapper.className = 'link-item';

    // ── Anchor ────────────────────────────────────────────────────────────
    var anchor = document.createElement('a');
    anchor.href             = link.url;
    anchor.textContent      = link.label;
    anchor.target           = '_blank';
    anchor.rel              = 'noopener noreferrer';
    anchor.setAttribute('aria-label', link.label + ' (opens in new tab)');
    wrapper.appendChild(anchor);

    // ── Delete button ──────────────────────────────────────────────────────
    var deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.setAttribute('aria-label', 'Delete link: ' + link.label);
    deleteBtn.addEventListener('click', function () {
      LinksController._deleteLink(link.id);
    });
    wrapper.appendChild(deleteBtn);

    return wrapper;
  }
};

/* ------------------------------------------------------------
   Layer 3 — Bootstrap
   DOMContentLoaded fires once the HTML is parsed.  ThemeController
   is initialised first to prevent any flash of wrong theme;
   the remaining controllers are order-independent.
   ------------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', function () {
  ThemeController.init();       // 1. Apply theme first (prevents FOUC)
  GreetingController.init();    // 2. Start clock and restore username
  TimerController.init();       // 3. Load stored duration, render display
  TodoController.init();        // 4. Load tasks, render list
  LinksController.init();       // 5. Load links, render list
});
