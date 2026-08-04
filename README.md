# Blame Procurement – GTM E2E Test Suite

End-to-end tests for [blame.co.za](https://www.blame.co.za) built with [Playwright](https://playwright.dev).

Locators in this suite are derived from the application source
(`KopanoM/tenderflo-kanban-sme`) rather than from recorded click paths, so they
target the roles and labels the app actually renders.

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18 or later |
| npm | 9 or later |

---

## Setup

```bash
git clone https://github.com/katlehomofokeng23/blame-procurement-e2e.git
cd blame-procurement-e2e
npm install
npx playwright install chromium
cp .env.example .env      # then fill in the values below
```

`.env` (git-ignored — never commit it):

```env
BASE_URL=https://www.blame.co.za
TEST_EMAIL=your-email@example.com
TEST_PASSWORD=yourpassword
```

---

## Running the tests

```bash
npm test                  # full suite, headless
npm run test:headed       # with a visible browser
npm run test:ui           # interactive UI mode (best for debugging)
npm run test:report       # open the HTML report from the last run
npm run typecheck         # TypeScript check, no tests executed
```

Per-area runs:

```bash
npm run test:auth
npm run test:nav
npm run test:header
npm run test:tender-board
npm run test:tasks
npm run test:goals
npm run test:tender-sourcing
npm run test:team-members
npm run test:document-library
npm run test:cv-studio
```

Single file or single test:

```bash
npx playwright test tests/e2e/goals.spec.ts
```

```bash
npx playwright test -g "GOAL-04"
```

---

## Layout

```
tests/
├── auth.setup.ts              # signs in once, saves the session
├── support/
│   ├── fixtures.ts            # custom fixtures + permission-aware `onTab`
│   ├── ui.ts                  # role helpers (dialog vs alertdialog, tabs)
│   └── pages/                 # page objects
│       ├── dashboard.page.ts
│       ├── tender-board.page.ts
│       ├── goals-panel.page.ts
│       ├── document-library.page.ts
│       └── cv-studio.page.ts
└── e2e/
    ├── auth.spec.ts           # AUTH-01 … AUTH-05
    ├── navigation.spec.ts     # NAV-01 … NAV-06
    ├── header.spec.ts         # HDR-01 … HDR-06
    ├── tender-board.spec.ts   # TB-01  … TB-08
    ├── tasks.spec.ts          # TSK-01 … TSK-09
    ├── goals.spec.ts          # GOAL-01 … GOAL-09
    ├── document-library.spec.ts  # DOC-01 … DOC-05
    ├── team-members.spec.ts   # TEAM-01 … TEAM-06
    ├── tender-sourcing.spec.ts   # SRC-01 … SRC-05
    └── cv-studio.spec.ts      # CV-01  … CV-05
```

---

## How the suite is built

**Authentication runs once.** `auth.setup.ts` signs in and writes
`playwright/.auth/user.json`; every other spec reuses that session. Both the
auth file and directory are git-ignored.

**The viewport is pinned to 1440×900.** The app renders an entirely different
component tree below 768px, and several tender tabs collapse to icon-only
labels there — which would silently break name-based locators.

**Dialog roles are distinguished.** The app uses two Radix primitives with
different ARIA roles, and they are not interchangeable:

| Primitive | Role | Used for |
|---|---|---|
| `<Dialog>` | `dialog` | Forms — Create Task, Create Tender, Move document |
| `<AlertDialog>` | `alertdialog` | Destructive confirmations — Delete, Generate Final |

`getByRole('dialog')` does **not** match an `alertdialog`. `tests/support/ui.ts`
exposes `dialog()` and `alertDialog()` so specs pick the right one.

**Permission-gated tabs skip rather than fail.** Only *Tender Board* and
*Calendar* render for every account. *Tender Sourcing*, *Team Members*,
*Document Library*, *Company Profile*, *Analytics*, *HR*, and *CRM* sit behind
`<PermissionGuard>` or a feature flag. The `onTab` fixture skips a test when the
tab is absent, so a permissions gap reads as "skipped", not "failed".

**Tab state is not in the URL.** The dashboard keeps its active tab in React
state mirrored to `sessionStorage`. There is no `?view=` parameter — deep-linking
to a tab does not work, so every spec navigates through the tab list.

**Tests clean up after themselves.** Goals are org-wide records, so any goal a
test adds is deleted in a `finally` block. Content added in the CV editor is
tagged with a unique marker and removed. No test ever confirms a delete — the
Document Library delete flow additionally requires typing `DELETE`, and the
suite must never destroy real data.

**Data is discovered, not hard-coded.** Specs open the first available tender,
folder, or CV rather than naming specific records, so they keep working as the
org's content changes. Where a prerequisite genuinely is missing, the test skips
with a message saying so.

---

## Test account requirements

Coverage depends on what the signed-in account can actually see. An account with
only the baseline role reaches just **Tender Board** and **Calendar**; every
other area skips.

To exercise the whole suite, the test account needs these permissions:

| Permission | Unlocks |
|---|---|
| `sourcing:search` | Tender Sourcing |
| `org:view_members` | Team Members |
| `documents:view` | Document Library |
| `org:edit_profile` | Company Profile |
| `org:view_analytics` | Analytics |
| `ledger:view` + `hr` flag | HR |
| `sales_pipeline` flag | CRM |

It also needs **at least one tender** on the board — the CV Studio specs open the
first available tender and skip when the board is empty.

Skipped tests are reported with the reason, so `npm test` output tells you which
permission or fixture is missing rather than failing opaquely.

---

## CV Studio notes

CV Studio is the slowest and most stateful area:

- **The wizard resumes.** `CVWorkspaceWizard` maps the stored session status onto
  a step, so a CV processed by an earlier run reopens partway through the flow.
  Specs assert their way to a step instead of counting clicks.
- **Generation is a real AI call** that the UI itself advertises as 20–40 seconds,
  so those tests raise their own timeouts well past the 30s default.
- **The PDF arrives via a popup.** `CVExportStep` calls
  `window.open('', '_blank')` and then assigns `location.href`, so the download
  event fires on the popup rather than the main page. The page object listens for
  both and takes whichever resolves.

---

## CI

Provide the same three values as secrets instead of a `.env` file:

```yaml
- name: Run Playwright tests
  env:
    BASE_URL: ${{ secrets.BASE_URL }}
    TEST_EMAIL: ${{ secrets.TEST_EMAIL }}
    TEST_PASSWORD: ${{ secrets.TEST_PASSWORD }}
  run: npm test
```
