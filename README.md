# Banking Automation

Playwright + Cucumber BDD test suite for the Lloyds mortgage calculator.

---

## Dependencies

| Dependency | Version |
|------------|---------|
| Node.js | v14 or higher |
| npm | v6 or higher |

Install packages and browsers:

```powershell
npm install
npx playwright install
```

---

## Running Tests

| Command | Description |
|---------|-------------|
| `npm test` | Run all tests (headless) |
| `npm run test:headed` | Run with visible browser |
| `npm run test:report` | Run and generate HTML + JSON report |
| `npm run test:parallel` | Run in parallel (2 workers) |
| `npm run test:parallel:report` | Run in parallel with report |

### Accessibility checks

Controlled by the `ACCESSIBILITY_CHECKS` environment variable (`yes` / `no`, default: `yes`).

```powershell
# With accessibility checks
$env:ACCESSIBILITY_CHECKS='yes'
npm run test:report

# Without accessibility checks (faster)
$env:ACCESSIBILITY_CHECKS='no'
npm run test:report
```

---

## Results

| Output | Location |
|--------|----------|
| HTML report | `reports/cucumber-report.html` |
| JSON report | `reports/cucumber-report.json` |
| Screenshots (failed steps) | `reports/screenshots/` |

Open `reports/cucumber-report.html` in a browser after a test run to view the full report including accessibility results.
