# Trainee App — Claude Context Guide

> Read this at the start of every session. It has everything needed to make changes quickly without re-reading the whole codebase.

---

## What the project is

Trainee App is a **vanilla JS SPA** (no framework, no build step, no npm) for
a training academy running five programs: Design (UI/UX), Operations &
Project Management, Media & Marketing, Finance & Accounting, and Software
Engineering. Coaches log evaluations for the trainees they've been assigned;
trainees log their own absences; an admin manages accounts and coach↔trainee
assignments. All data lives in `localStorage`. Built as a sibling project to
`Documents/EduNexus` (same author, same architecture, deliberately reused).

---

## Tech constraints

| Constraint | Detail |
|---|---|
| No framework | Plain HTML + CSS + vanilla JS, everything in global scope |
| No build | Files loaded directly via `<script src="...">` in `index.html`, in dependency order |
| No backend | All data is `localStorage`; nothing persists across browsers/machines |
| Secure context needed | `crypto.subtle` (password hashing) requires `http://localhost` or HTTPS — must run via `serve.ps1`, not `file://` |

---

## Architecture

### Routing
```js
App.register('page-id', (container, params) => { /* render */ });
App.navigate('page-id', params);   // navigates and re-renders
```
Every authenticated page is a `.js` file under `views/` with one
`App.register(...)` call, **except** `dashboard` and `evaluations`, whose
meaning differs per role — those are dispatched from `views/dispatch.js` to
`AdminDashboard`/`CoachDashboard`/`TraineeDashboard` and
`CoachEvaluations`/`TraineeEvaluations` respectively. If you add another page
id that means different things per role, add it to `dispatch.js` the same
way — do NOT let two files call `App.register` with the same id, the second
one silently wins.

### State
`js/state.js` — `State.user` (current session's full user record, minus
nothing — passwordHash included, never rendered), `State.navConfig[role]`
(sidebar items), `State.pageTitles`.

### Data (`js/db.js`)
The only file that touches `localStorage` for app data (`theme.js` and
`auth.js` each own one small key of their own — see below). Exposes query/
mutation functions; nothing else should call `localStorage` directly for
users/assignments/evaluations/absences. Key entities:
- `programs()` — fixed array of 5, not user-editable
- `users()` / `trainees()` / `coaches()` / `admins()`
- `assignments()` — coach↔trainee links; `isAssigned(coachId, traineeId)`
- `evaluations()` — `addEvaluation()` throws if `Perms.isAssignedCoach` fails
- `absences()` — trainee self-logs an already-happened absence, no approval step
- `leaveRequests()` — trainee requests leave for a future/ongoing date range;
  starts `status:'pending'`, decided via `DB.decideLeaveRequest(id, decision,
  decider)` (`decision` is `'approved'`/`'rejected'`), which throws if
  `Perms.canManageLeaveRequest` fails. Trainee sees own history at the shared
  `leave-requests` page id (dispatched per role like `evaluations`); a coach
  gets the same id as an aggregate approve/reject queue across their
  assigned trainees, and history+decide actions are also embedded in
  `views/coach/trainee-detail.js` and `views/admin/student-detail.js`
  alongside absences/evaluations.

### Rights (`js/perms.js`)
`Perms.isAssignedCoach`, `Perms.canEvaluate`, `Perms.myTraineeIds`,
`Perms.canSeeTrainee(user, traineeId)`, `Perms.canManageLeaveRequest(user,
traineeId)` (true for admin, or a coach assigned to that trainee — used by
`DB.decideLeaveRequest`). Any view that shows or writes another
user's data must call through here — see `views/coach/trainee-detail.js` and
`views/coach/new-evaluation.js` for the pattern (UI restricts the choices,
`DB.addEvaluation` re-checks before writing — defense in depth).

### Admin operational views
`views/admin/students.js` / `student-detail.js` and `views/admin/coaches.js` /
`coach-detail.js` are the admin's live drill-down into the same `DB` data the
coach/trainee views read and write — there is no separate admin-only copy of
evaluations/absences/assignments. Assigning or removing a coach↔trainee link
can be done from three places: `views/admin/assignments.js` (the original
bulk view), `student-detail.js` (assign a coach to this student), and
`coach-detail.js` (assign a trainee to this coach) — all three call the same
`DB.assignCoach`/`DB.removeAssignment`, so there's one source of truth.

### Auth (`js/auth.js`)
`Auth.login()`, `Auth.register()` (trainee self-signup only), `Auth.logout()`,
`Auth.demoLogin(role)`. Session = the logged-in user's id in
`localStorage['traineeapp_session']`. Passwords are SHA-256 hashed via
`Utils.sha256()` (in `js/utils.js`) before ever being compared or stored.
5 failed attempts locks a login out for 5 minutes (`traineeapp_attempts`).

### Notifications
`Notifier.send(userId, title, body)` — pushes into `traineeapp_notifs`
filtered by `userId` when rendering. Fired from `db.js` on: coach assigned,
new evaluation added, absence logged (coach is notified about their own
trainees' absences).

### Theme
`js/theme.js` sets `document.documentElement.dataset.theme` to `'light'` or
`'dark'`, persisted in `localStorage['traineeapp_theme']`. CSS variables for
both live in `css/styles.css` under `:root, [data-theme="dark"]` and
`[data-theme="light"]`. Toggle button markup: `.theme-toggle` (present in the
topbar and on both auth screens).

### Utils
`js/utils.js` — `Utils.statCard`, `Utils.progressBar`, `Utils.barChart`,
`Utils.pill`, `Utils.toast`, `Utils.openModal`/`closeModal`,
`Utils.confirmDialog`, `Utils.formatDate`, `Utils.timeAgo`,
`Utils.escapeHtml` (use this on any user-entered string before it goes into
`innerHTML` — names, bios, comments, reasons are all free text), `Utils.sha256`.

---

## CSS

Single file: `css/styles.css`. Emerald/teal accent (`--accent`, `--accent2`)
— **no blue as a primary/branding color**; the one leftover "info" hue is
`--info` (violet), used sparingly for the admin-role pill. Light and dark
variable blocks are parallel; when adding a new color, define it in both
`[data-theme="dark"]` and `[data-theme="light"]`, not just one.

Reused layout classes: `.card`, `.card-title`, `.stats-grid`, `.grid-2`/`.grid-3`,
`.pill .pill-green/.pill-red/.pill-yellow/.pill-info/.pill-accent`,
`.btn-sm .btn-primary/.btn-secondary/.btn-danger/.btn-success`, `table` (auto-styled),
`.score-row` + `.progress-bar` (rubric score display), `.star-select`/`.star-btn`
(rating input in `new-evaluation.js`).

Mobile: `@media (max-width:768px)` — sidebar slides off-screen, hamburger
shows, grids collapse. Same breakpoints as EduNexus.

---

## Seed data (`DB.seed()`)

Runs once (guarded by `traineeapp_seeded` + non-empty `users` array). Creates:
1 admin (`u_admin`), 5 coaches (`u_coach_p1`..`u_coach_p5`, one per program),
10 trainees (`u_tr_p{1-5}_{1,2}`, two per program), matching 1:1 assignments,
a handful of evaluations and absences. Demo-login ids are hardcoded in
`Auth`'s `DEMO_IDS` (`u_admin`, `u_coach_p5`, `u_tr_p5_1`) — if you ever
change/remove those seeded ids, update `DEMO_IDS` too.

---

## Patterns for common tasks

### Add a new page
1. Create `views/{role}/my-page.js` with `App.register('my-page', (c, params) => { c.innerHTML = \`...\`; });` (or export `{render}` and wire it from `dispatch.js` if the id is shared across roles).
2. Add `<script src="views/{role}/my-page.js"></script>` to `index.html`, before `views/dispatch.js`.
3. Add `{ id:'my-page', label:'My Page', icon:'🔧' }` to the right role(s) in `State.navConfig` (`js/state.js`), and a title in `State.pageTitles`.

### Add a field to users/evaluations/absences
Edit the shape in `DB.createUser`/`DB.addEvaluation`/`DB.addAbsence` in
`js/db.js` AND the matching seed objects in `DB.seed()` — the two can drift
apart silently since nothing validates the seed shape against the live shape.

### Escaping
Always wrap free-text user input in `Utils.escapeHtml()` when interpolating
into `innerHTML` (names, emails are effectively trusted since only
admin/self can set them, but bios/comments/reasons are always escaped).
