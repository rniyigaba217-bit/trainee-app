# Trainee App

A trainee coaching & progress-tracking platform for a training academy with
five programs: **Design (UI/UX)**, **Operations & Project Management**,
**Media & Marketing**, **Finance & Accounting**, and **Software Engineering**.

No build step, no npm, no dependencies. It's a vanilla HTML/CSS/JS single-page
app with data stored in the browser's `localStorage`.

## Running the app

Browsers restrict some APIs (this app uses `crypto.subtle` for password
hashing) to "secure contexts" — `file://` pages don't reliably qualify, but
`http://localhost` always does. So run it through the included local server
rather than double-clicking `index.html`.

From PowerShell, in this folder:

```powershell
powershell -ExecutionPolicy Bypass -File "serve.ps1"
```

Then open **http://localhost:8825** in your browser. Leave that PowerShell
window running while you use the app.

If you have Python or Node installed instead, either of these also works:

```powershell
python -m http.server 8825
# or
npx serve .
```

## Logging in

On first load the app seeds itself with demo data. Use the **demo login
buttons** on the sign-in screen for instant access, or sign in manually:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@traineeapp.local` | `Admin123!` |
| Coach (any seeded coach, e.g. Software Engineering) | `sandrine.mukamana@traineeapp.local` | `Coach123!` |
| Trainee (any seeded trainee) | `alice.mutoni@traineeapp.local` | `Trainee123!` |

New trainees can also self-register from the login screen and pick their
program. Coach and admin accounts are created by an admin from **Users**.

## Roles & rights

- **Admin** — creates/disables coach & trainee accounts, assigns coaches to
  trainees, views program-wide stats.
- **Coach** — can only see and evaluate trainees they've been assigned to by
  an admin. This is enforced in `js/perms.js` and re-checked inside
  `DB.addEvaluation`, not just hidden in the UI.
- **Trainee** — logs their own absences, views their own evaluations
  (read-only) and assigned coach(es), self-registers and picks a program.

## Data & security model

Everything lives in `localStorage` under `traineeapp_*` keys — there is no
server, so this is app-level access control suited to a local/single-machine
tool, not a hardened multi-user backend. Passwords are SHA-256 hashed before
storage (never kept in plain text), and a failed-login lockout (5 attempts /
5 minutes) is included, but there is no server to enforce any of this against
a malicious client with direct localStorage access.

To reset all data, clear this site's local storage in your browser's dev
tools, or clear the `traineeapp_*` keys specifically.

## Files

| Path | Purpose |
|---|---|
| `index.html` | App shell: login/register containers, sidebar, topbar, modal, notif panel |
| `css/styles.css` | Design system — emerald accent, light + dark mode via `[data-theme]` |
| `js/app.js` | Page router (`App.register`/`App.navigate`) |
| `js/state.js` | Current session + per-role sidebar nav config |
| `js/db.js` | All data + seeding, the only file that touches `localStorage` for app data |
| `js/auth.js` | Login/register/logout/demo-login, password hashing, lockout |
| `js/perms.js` | Rights checks — coach↔trainee assignment enforcement |
| `js/nav.js` | Sidebar build + mobile toggle |
| `js/utils.js` | UI helpers (cards, pills, bars, modal, toast, `sha256`) |
| `js/theme.js` | Light/dark mode toggle |
| `js/notifier.js` | Per-user notification bell + panel |
| `views/*.js` | One file per page, each calling `App.register('page-id', renderFn)` |
| `views/dispatch.js` | Routes the shared `dashboard`/`evaluations` ids to the right role's view |
| `serve.ps1` | Local static file server |
