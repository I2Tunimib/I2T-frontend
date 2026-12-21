# Testing Documentation

## Introduction
The end-to-end and functional testing suite implemented with **Playwright** validates the **SemT-X** frontend and its
backend semantic enrichment logic across interface interactions, semantic enrichment operations, dataset and access
management, and integrations with external services. It also includes equivalent test scenarios on **OpenRefine** to
benchmark and compare capabilities and user workflows across both tools.

The primary objective is to ensure application stability through regression testing when integrating new features or
updating existing ones, while validating end-to-end workflows across the entire semantic pipeline.

## Test Suite Structure
Tests, configuration files, and shared utilities are organized into dedicated directories under `src`:

```text title="Folders and files"
📦src
 ┣ 📜playwright.config.ts
 ┣ 📂tests
 ┃ ┣ 📜test.config.ts
 ┃ ┣ 📂auth
 ┃ ┃ ┗ 📜login.spec.ts
 ┃ ┣ 📂contextual-actions
 ┃ ┃ ┣ 📜column_header.spec.ts
 ┃ ┃ ┣ 📜row.spec.ts
 ┃ ┃ ┗ 📜subtoolbar.spec.ts
 ┃ ┣ 📂dashboard-management
 ┃ ┃ ┣ 📜access_control.spec.ts
 ┃ ┃ ┣ 📜dashboard.spec.ts
 ┃ ┃ ┣ 📜toolbar.spec.ts
 ┃ ┃ ┗ 📜visualization.spec.ts
 ┃ ┣ 📂enrichment
 ┃ ┃ ┣ 📜column_revision.spec.ts
 ┃ ┃ ┣ 📜entity_revision.spec.ts
 ┃ ┃ ┣ 📜extension.spec.ts
 ┃ ┃ ┣ 📜generative_ai.spec.ts
 ┃ ┃ ┣ 📜modification.spec.ts
 ┃ ┃ ┗ 📜reconciliation.spec.ts
 ┃ ┣ 📂global-actions
 ┃ ┃ ┣ 📜automatic_annotation.spec.ts
 ┃ ┃ ┣ 📜compliance.spec.ts
 ┃ ┃ ┣ 📜export.spec.ts
 ┃ ┃ ┣ 📜help.spec.ts
 ┃ ┃ ┗ 📜visualization.spec.ts
 ┃ ┣ 📂openrefine
 ┃ ┃ ┣ 📂enrichment
 ┃ ┃ ┃ ┣ 📜entity_revision.spec.ts
 ┃ ┃ ┃ ┣ 📜extension.spec.ts
 ┃ ┃ ┃ ┣ 📜modification.spec.ts
 ┃ ┃ ┃ ┗ 📜reconciliation.spec.ts
 ┃ ┃ ┗ 📂user-tasks
 ┃ ┃ ┃ ┣ 📜task_enrichment_workflow.spec.ts
 ┃ ┃ ┃ ┗ 📜task_reconcile_revision.spec.ts
 ┃ ┣ 📂user-tasks
 ┃ ┃ ┣ 📜task_enrichment_workflow.spec.ts
 ┃ ┃ ┣ 📜task_reconcile_revision.spec.ts
 ┃ ┃ ┗ 📜task_schema_annotation.spec.ts
 ┃ ┗ 📂utils
 ┃   ┣ 📜auth.setup.ts
 ┃   ┣ 📜column_header.utils.ts
 ┃   ┣ 📜components.utils.ts
 ┃   ┣ 📜extension.utils.ts
 ┃   ┣ 📜global_actions.utils.ts
 ┃   ┣ 📜modification.utils.ts
 ┃   ┣ 📜reconciliation.utils.ts
 ┃   ┗ 📜setup.utils.ts
```

## Configuration
The suite loads environment variables from a `.env` file via `dotenv` in `playwright.config.ts` and centralizes shared
test settings in `test.config.ts`.

### Environment variables (`.env`)
Create or update a `.env` file in the project root with your local paths, target URLs, and test credentials used by
`test.config.ts` (`TEST_CONFIG`) and `playwright.config.ts`:

```env
# Local path to the base directory containing test input files/datasets
TEST_BASE_DIRECTORY=/path/to/your/drive/root

# Base URL of the OpenRefine instance used by the openrefine project
VITE_OPENREFINE_URL=http://127.0.0.1:3333/#create-project

# Credentials for local authentication
TEST_USERNAME=test
TEST_PASSWORD=test

# Credentials for Chronos authentication
TEST_CHRONOS_USERNAME=test
TEST_CHRONOS_PASSWORD=test

# Role-specific credentials (viewer and editor) used in access-control tests
TEST_VIEWER_USER=test_1
TEST_VIEWER_PASS=test_1
TEST_EDITOR_USER=test_2
TEST_EDITOR_PASS=test_2
```

### Playwright configuration (`playwright.config.ts`)
- Configures `workers: 1` and `fullyParallel: false` so tests run sequentially one after another rather than concurrently
  or in parallel. This avoids race conditions, overlapping changes on shared backend data/datasets, and conflicts on
  external services or OpenRefine instances.
- Defines the execution projects to group test suites by scope, target application, and authentication requirements:
  - `setup` (`utils/auth.setup.ts`): runs the initial authentication flow once and saves the authenticated session state
    (`playwright/.auth/user.json`) for reuse.
  - `authentication` (`**/auth/**/*.spec.ts`): specifically validates the login flow itself, so it runs without pre-loaded
    session state to avoid redundant authentication.
  - `semt-app` (`**/contextual-actions/**/*.spec.ts`, `**/enrichment/**/*.spec.ts`, `**/global-actions/**/*.spec.ts`,
    `**/user-tasks/**/*.spec.ts`): depends on `setup` and reuses `playwright/.auth/user.json` to execute core application
    workflows against `baseURL` (`http://localhost:3000`) without repeating login on every test.
  - `dashboard` (`**/dashboard-management/**/*.spec*.ts`): runs without a fixed pre-authenticated session because
    access-control and role-management tests (e.g., adding/removing `viewer` and `editor` permissions) require dynamically
    switching between different user credentials.
  - `openrefine` (`**/openrefine/**/*.spec*.ts`): runs with `baseURL` set to `process.env.VITE_OPENREFINE_URL` to execute
    comparative OpenRefine enrichment and user-task workflows against SemT-X.

## Installation
Install dependencies and Playwright browsers from the project root:

```bash
npm install
npx playwright install
```

## Execution and Development CLI
The Playwright framework provides a set of Command Line Interface (CLI) tools that were essential for the development and maintenance of the SemT-X test suite:

- `npx playwright codegen`: An automated Test Generator used to accelerate the creation of initial test scripts. By
  interacting with the SemT-X interface in a specialized browser window, the tool automatically records user actions
  (clicks, fills, navigations) and generates the corresponding TypeScript code with optimized locators.
- `npx playwright test`: Runs the test suite in standard (headless) mode (you can also target a single project defined
  in `playwright.config.ts` with `--project=<name>`).
- `npx playwright test --ui`: Launches the Interactive UI Mode to provide a real-time visual preview of test execution,
  allowing for running individual tests or projects and supporting step-by-step debugging and time-travel analysis
  through the execution trace.
- `npx playwright show-report`: Used to serve the locally generated **HTML Report**. It provides a centralized view of
  the test results, including execution times, console logs, and attachments (videos/screenshots), which is crucial for
  analyzing the performance of semantic enrichment tasks.

**N.B.**
Running the full suite non-interactively via `npx playwright test` can be more sensitive to shared backend/dataset state
left over from previous steps or timing differences on external services. Using `npx playwright test --ui` is therefore
preferred during development and debugging.
