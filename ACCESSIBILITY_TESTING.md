# Accessibility Testing Documentation

## Overview
This project includes comprehensive accessibility testing using **AXE-Core** via Playwright, with automated reporting in Cucumber HTML reports.

## Features

### 1. **Automatic Accessibility Checks on Each Page**
Accessibility tests (using AXE-Core) are automatically executed on every page visited during the test journey:

✅ **Pages Tested:**
- Lloyds Homepage
- Mortgage Calculator Entry Page
- First Time Buyer Calculator Page
- After Selecting Buy a Home
- After Selecting Viewing Properties
- After Selecting Joint Mortgage Type
- After Selecting First Time Buyer Yes
- Mortgage Form Page
- After Entering Mortgage Years
- After Entering Deposit Amount
- After Entering Property Value
- Loan to Value Details Page
- After Clicking Get Results
- Mortgage Results Page

### 2. **Comprehensive Reporting**

#### Console Output
After each test run, a detailed accessibility report is printed to the console with:
- **Summary Statistics**: Total pages tested, passed, failed, violation count
- **Success Rate**: Percentage of pages that passed accessibility checks
- **Detailed Results**: For each page, violations are listed with impact levels (critical, serious, etc.)

Example Output:
```
╔════════════════════════════════════════════════════════════════╗
║          ACCESSIBILITY TEST REPORT (AXE-CORE)                  ║
╚════════════════════════════════════════════════════════════════╝

📊 SUMMARY
─────────────────────────────────────────────────────────────────
  Total Pages Tested:    14
  ✓ Passed:              10
  ✗ Failed:              4
  Total Violations:      8
  Success Rate:          71.43%

📄 DETAILED RESULTS
─────────────────────────────────────────────────────────────────
1. Lloyds Homepage
   Status: ✓ PASSED
   Violations: 0
   Passed Rules: 42
   ...
```

#### HTML Report in Cucumber
The accessibility report is embedded in the Cucumber HTML report with:
- **Color-coded Status Indicators**: Green for passed, red for failed
- **Statistical Cards**: Visual representation of metrics
- **Detailed Violation Tables**: Each page with violations, impact levels, and number of affected nodes
- **Expandable Details**: Click to see specific issues found on each page

### 3. **Non-blocking Violations**
By default, accessibility violations don't fail the test (`failOnViolation: false`). This allows:
- Tests to continue running even if accessibility issues are found
- Detection and reporting of issues without blocking test execution
- Gradual improvement of accessibility compliance

You can make violations blocking by changing `failOnViolation: true` if needed.

## Files Modified/Created

### New Files:
1. **`utils/a11yReporter.ts`** - Manages and formats accessibility test results
   - `A11yReporter` class tracks all accessibility checks
   - Generates console-friendly detailed reports
   - Produces HTML reports for Cucumber embedding

2. **`utils/accessibility.ts`** (Enhanced)
   - Updated to return `AccessibilityResult` objects
   - Better error logging with impact levels and node counts
   - Consistent reporting format

### Modified Files:
1. **`step-definitions/mortgage.steps.ts`**
   - Added accessibility checks after each major step
   - Imported `a11yReporter` utility
   - Enhanced `Before` hook to initialize reporter
   - Enhanced `After` hook to print detailed reports
   - Updated `Then` step to attach HTML report to Cucumber

## Running Tests with Accessibility Reports

```bash
# Run tests with report generation
npm run test:report

# Run headed mode (browser visible)
npm run test:headed

# Run parallel tests with reporting
npm run test:parallel:report
```

## Report Files

After running tests:
- **`reports/cucumber-report.html`** - Main report with embedded accessibility results
- **`reports/cucumber-report.json`** - JSON report data
- **`reports/screenshots/`** - Screenshots from failed steps

## Accessibility Violations Tracked

AXE-Core tracks violations based on impact level:
- **Critical**: Serious accessibility issues that must be fixed
- **Serious**: Important issues affecting user experience
- **Moderate**: Should be addressed for better accessibility
- **Minor**: Trivial issues with minimal impact

## Example: Interpreting Violations

When a violation appears in the report:
```
color-contrast [CRITICAL] - 5 node(s)
```

This means:
- **Rule**: `color-contrast` - Text doesn't have sufficient contrast ratio
- **Impact**: `CRITICAL` - This severely impacts accessibility
- **Nodes**: 5 elements on the page have this issue

## Integration Benefits

1. **Continuous Monitoring**: Accessibility is checked on every test run automatically
2. **Detailed Documentation**: Reports show exactly what accessibility issues exist
3. **Non-blocking by Default**: Allows tests to pass while tracking issues
4. **Easy Debugging**: Console output + HTML report makes finding issues easy
5. **Progress Tracking**: Compare reports across test runs to track improvements

## Best Practices

1. **Regular Reviews**: Review accessibility reports regularly to identify patterns
2. **Prioritize Critical Issues**: Focus on fixing critical violations first
3. **Use in CI/CD**: Include accessibility checks in your automation pipeline
4. **Track Improvements**: Compare reports over time to measure progress
5. **Document Waivers**: If issues are intentional, document why they're accepted

## Technical Details

- **Tool**: [AXE-Core](https://github.com/dequelabs/axe-core)
- **Integration**: [Playwright](https://playwright.dev/) with [AXE-Core Playwright](https://github.com/dequelabs/axe-core-npm/tree/develop/packages/playwright)
- **Reporting**: [Cucumber-js](https://cucumber.io/docs/cucumber/) with HTML formatter
- **Language**: TypeScript

## Future Enhancements

Consider implementing:
- Historical trend analysis across test runs
- Integration with accessibility dashboards
- Email notifications for new violations
- Mapping violations to remediation tickets
- Performance metrics for accessibility improvements

