# Banking Automation

A comprehensive test automation framework for banking applications built with Playwright and Cucumber.

## Overview

This project implements behavior-driven testing (BDD) for banking features using Gherkin syntax and Playwright for browser automation. It includes page object models, locators management, and utility functions for efficient test execution.

## Tech Stack

- **Language**: TypeScript
- **Test Framework**: Cucumber.js
- **Browser Automation**: Playwright
- **Node.js**: Runtime environment

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- Git

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd bankingAutomation
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Install Playwright browsers:
   ```bash
   npx playwright install
   ```

## Project Structure

```
bankingAutomation/
├── features/               # Gherkin feature files (BDD scenarios)
│   └── mortgage.feature
├── step-definitions/       # Cucumber step implementations
│   └── mortgage.steps.ts
├── pages/                  # Page object models
│   ├── homePage.ts
│   └── mortgagePage.ts
├── locators/              # UI element locators
│   └── locators.ts
├── utils/                 # Utility functions
│   ├── accessibility.ts   # Accessibility testing utilities
│   └── playwrightManager.ts # Playwright configuration and setup
├── cucumber.js            # Cucumber configuration
├── package.json           # Project dependencies
├── tsconfig.json          # TypeScript configuration
└── README.md             # This file
```

## Running Tests

### Run all tests:
```bash
npm test
```

### Run tests with specific tag:
```bash
npm test -- --tags "@reg"
```

> In PowerShell, always quote tag expressions. Use `"@reg"` or `'@reg'`.

### Run tests with multiple tags (AND condition):
```bash
npm test -- --tags "@reg and @smoke"
```

### Run tests with multiple tags (OR condition):
```bash
npm test -- --tags "@reg or @sanity"
```

### Run tests excluding a tag:
```bash
npm test -- --tags "not @skip"
```

### Run specific feature:
```bash
npm test -- features/mortgage.feature
```

### Run tests in headed mode (browser visible):
```bash
npm run test:headed
```

### Run tests with report generation:
```bash
npm run test:report
```

### Run tests in parallel:
```bash
npm run test:parallel
```

### Run parallel tests with report:
```bash
npm run test:parallel:report
```

### Available npm scripts:
- `npm test` - Run all tests (default)
- `npm run test:headed` - Run tests with visible browser
- `npm run test:tags` - Run tests with custom tags
- `npm run test:report` - Run tests and generate HTML/JSON reports
- `npm run test:parallel` - Run tests in parallel (2 workers)
- `npm run test:parallel:report` - Run tests in parallel with report generation

## Configuration

### Cucumber Configuration (`cucumber.js`)
- `require`: Specifies step definition files
- `requireModule`: Uses ts-node for TypeScript support
- `timeout`: Set to 60000ms (60 seconds) for step execution
- `retry`: Number of retries for failed scenarios (default: 0)
- Multiple profiles available: default, report, parallel, parallelReport

### TypeScript Configuration (`tsconfig.json`)
- Configure TypeScript compiler options

### Playwright Configuration (`utils/playwrightManager.ts`)
- Browser automation setup and configuration
- Headless/headed mode settings
- Browser selection (Chromium, Firefox, WebKit)

## Features

### Page Object Models
- Encapsulates UI element interactions
- Promotes code reusability and maintainability
- Located in `pages/` directory

### Locators Management
- Centralized management of UI selectors
- Easy maintenance and updates
- Located in `locators/locators.ts`

### Accessibility Testing
- Built-in accessibility utilities
- Compliance checking capabilities
- Located in `utils/accessibility.ts`
- Uses `AxeBuilder` checks in `Then` assertions to fail on `serious`/`critical` issues
- Prefers accessible selectors such as `getByRole(...)` and `getByLabel(...)`

Example accessibility-friendly selector patterns:

```typescript
await page.getByRole('button', { name: /continue/i }).click();
await page.getByRole('radio', { name: /buy a home/i }).check({ force: true });
await page.getByLabel(/annual income/i).fill('40000');
```

### Failed Step Diagnostics
- Automatically captures a full-page screenshot when any step fails
- Stores screenshots in `reports/screenshots/`
- Attaches screenshot artifacts to Cucumber output
- Logs scenario name, failed step text, screenshot path, and error message to console

## Writing Tests

1. Create feature files in `features/` directory using Gherkin syntax
2. Implement step definitions in `step-definitions/` directory
3. Create page objects in `pages/` directory for UI interactions
4. Define locators in `locators/locators.ts`
5. Run tests using npm commands

### Scenario Outlines & Data Tables

Tests use `Scenario Outline` with an `Examples` table so the same scenario runs once per data row. Parameters are injected via `<placeholder>` syntax in step text.

```gherkin
@reg
Scenario Outline: First time buyer journey with <applicationType> application
  Given I navigate to Lloyds homepage
  When I click mortgage calculator
  And I select first time buyer
  And I complete the questions for "<applicationType>" application
  And I continue from rates page
  And I enter income "<income>" and submit
  Then I should see results

  Examples:
    | applicationType | income |
    | joint           | 50000  |
    | sole            | 75000  |
```

Add more rows to `Examples` to cover additional data combinations without writing new steps.

### Test Tags

Use tags in your feature files to organize and filter tests:

```gherkin
@reg @smoke
Scenario Outline: User can log in successfully
  Given user navigates to home page
  When user enters credentials
  Then user is logged in

  Examples:
    | username | password |
    | user1    | pass123  |
```

Then run tests with specific tags using:
```bash
npm test -- --tags "@reg"
npm test -- --tags "@smoke and @reg"
npm test -- --tags "@reg or @sanity"
npm test -- --tags "not @skip"
```

## Contributing

1. Create a feature branch
2. Write tests for new features
3. Ensure all tests pass
4. Submit a pull request

## Troubleshooting

- **Dependencies not installing**: Try clearing npm cache: `npm cache clean --force`
- **Playwright browsers not found**: Run `npx playwright install`
- **TypeScript compilation errors**: Ensure tsconfig.json is properly configured
- **Tag argument missing error**: Make sure to use `--` separator and quote tags in PowerShell: `npm test -- --tags "@tag"`
- **Tags not working**: Ensure feature files have tags defined (e.g., `@tag` above scenarios)
- **Multiple tags not parsing**: Use quotes around complex expressions: `npm test -- --tags "@reg and @smoke"`

## Support

For issues or questions, please create an issue in the repository or contact the development team.

## License

[Add your license information here]

