# Blame Procurement – GTM E2E Test Suite

End-to-end tests for [blame.co.za](https://www.blame.co.za) built with [Playwright](https://playwright.dev).

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18 or later |
| npm | 9 or later |

---

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/katlehomofokeng23/blame-procurement-e2e.git
cd blame-procurement-e2e
```

### 2. Install dependencies

```bash
npm install
```

### 3. Install the Playwright browser

```bash
npx playwright install chromium
```

### 4. Configure credentials

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

Open `.env` and set:

```env
BASE_URL=https://www.blame.co.za
TEST_EMAIL=your-email@example.com
TEST_PASSWORD=yourpassword
```

> The `.env` file is git-ignored and must never be committed.

---

## Running the tests

### Full suite (headless)

```bash
npm test
```

### Full suite with a visible browser

```bash
npm run test:headed
```

### Interactive UI mode (recommended for debugging)

```bash
npm run test:ui
```

### Run a specific module

```bash
npm run test:auth             # Login / Logout
npm run test:nav              # Main navigation
npm run test:header           # Header controls
npm run test:tender-board     # Tender Board + Tasks
npm run test:tender-sourcing  # Tender Sourcing
npm run test:team-members     # Team Members
npm run test:document-library # Document Library
npm run test:cv-studio        # CV Studio
```

### Run a single spec file

```bash
npx playwright test tests/tender-board/tasks.spec.ts
```

### Run tests matching a title pattern

```bash
npx playwright test -g "TSK-09"
```

### Open the HTML report after a run

```bash
npm run test:report
```

---

## Test structure

```
tests/
├── auth/
│   ├── auth.setup.ts          # Logs in once and saves session (runs first)
│   └── auth.spec.ts           # AUTH-02 Login · AUTH-03 Logout
├── navigation/
│   └── navigation.spec.ts     # NAV-01  All main tabs
├── header/
│   └── header.spec.ts         # HDR-01 Archive toggle · HDR-02 Settings · HDR-03 Notifications
├── tender-board/
│   ├── tender-board.spec.ts   # TB-SUB-01 Sub-tabs · TDR-01 Create New Tender modal
│   └── tasks.spec.ts          # TSK-03 → TSK-13  Task workflows
├── tender-sourcing/
│   └── tender-sourcing.spec.ts
├── team-members/
│   └── team-members.spec.ts
├── document-library/
│   └── document-library.spec.ts
└── cv-studio/
    └── cv-studio.spec.ts      # CV-01 Analyze · CV-02 Edit+Export · CV-03/04 Packs
```

**61 tests** across 9 spec files.

---

## How authentication works

`auth.setup.ts` runs before every other test. It logs in with the credentials from `.env`, then saves the browser session to `playwright/.auth/user.json`. All subsequent tests reuse that session — no repeated logins.

The `playwright/.auth/` directory is git-ignored.

---

## CV Studio data requirements

The CV Studio tests depend on specific records existing in the environment:

| Required data | Used by |
|---|---|
| Tender `T/ICT/01/05/2025/2026` | CV-01 |
| Tender `NCCQ34 PROCUREMENT OF CLOUD-...` | CV-02, CV-03, CV-04 |
| CV named `TEST_CV2 2026/03/...` in Document Library | CV-01 |
| CV named `TEST_CV1` in Document Library | CV-02 |

If these records are absent the relevant tests will fail — that is expected behaviour and signals that prerequisite data needs to be seeded.

---

## CI / CD

Set the following secrets in your CI environment instead of using `.env`:

```
BASE_URL
TEST_EMAIL
TEST_PASSWORD
```

Example GitHub Actions step:

```yaml
- name: Run Playwright tests
  env:
    BASE_URL: ${{ secrets.BASE_URL }}
    TEST_EMAIL: ${{ secrets.TEST_EMAIL }}
    TEST_PASSWORD: ${{ secrets.TEST_PASSWORD }}
  run: npm test
```
