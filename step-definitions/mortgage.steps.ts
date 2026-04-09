import { Given, When, Then, Before, BeforeStep, After, AfterStep, Status, ITestStepHookParameter, IWorld, setDefaultTimeout } from '@cucumber/cucumber';
import { Page } from '@playwright/test';
import { mkdirSync } from 'fs';
import { launchBrowser, closeBrowser } from '../utils/playwrightManager';
import { HomePage } from '../pages/homePage';
import { MortgagePage } from '../pages/mortgagePage';
import { runAccessibilityCheck } from '../utils/accessibility';
import { dismissCookieConsentIfPresent } from '../utils/cookieConsent';
import { accessibilityReporter } from '../utils/accessibilityReporter';
import { properties } from '../config/properties';

setDefaultTimeout(properties.timeouts.step);

let page: Page;
let home: HomePage;
let mortgage: MortgagePage;
let enteredPropertyCost: string | null;
let enteredDeposit: string | null;

const shouldRunAccessibilityChecks = properties.accessibilityCheck === 'yes';

async function checkAccessibility(contextName: string) {
    if (!shouldRunAccessibilityChecks) {
        return;
    }

    const a11yResult = await runAccessibilityCheck(page, {
        contextName,
        failOnViolation: false
    });
    accessibilityReporter.addResult(a11yResult);
}

Before(async function({ pickle }: { pickle: { name: string } }) {
    console.log(`\n${'─'.repeat(60)}`);
    console.log(`  SCENARIO: ${pickle.name}`);
    console.log(`${'─'.repeat(60)}`);
    page = await launchBrowser();
    home = new HomePage(page);
    mortgage = new MortgagePage(page);
    enteredPropertyCost = null;
    enteredDeposit = null;

    if (shouldRunAccessibilityChecks) {
        accessibilityReporter.clear();
    }
});

After(async function (this: IWorld, { pickle, result }: { pickle: { name: string }, result?: { status: string } }) {
    const status = result?.status?.toUpperCase() ?? 'UNKNOWN';
    console.log(`${'─'.repeat(60)}`);
    console.log(`  RESULT: ${status} — ${pickle.name}`);
    console.log(`${'─'.repeat(60)}\n`);

    if (shouldRunAccessibilityChecks) {
        const summary = accessibilityReporter.getSummary();
        console.log(accessibilityReporter.getDetailedReport());

        if (summary.failed > 0) {
            console.warn(`[A11Y] Accessibility issues found: ${summary.totalViolations} violations across ${summary.failed} page(s)`);
        }
    } else {
        console.log('[A11Y] Accessibility checks skipped (ACCESSIBILITY_CHECKS=no).');
    }

    await closeBrowser();
});

BeforeStep(async function({ pickleStep }: ITestStepHookParameter) {
    console.log(`  → ${pickleStep.text}`);
    if (page) {
        await dismissCookieConsentIfPresent(page);
    }
});

AfterStep(async function (this: IWorld, { pickle, pickleStep, result }: ITestStepHookParameter) {
    const icon = result.status === Status.PASSED ? '✓' : '✗';
    console.log(`  ${icon} ${pickleStep.text}`);

    if (result.status !== Status.FAILED || !page) {
        return;
    }

    mkdirSync('reports/screenshots', { recursive: true });
    const safeScenarioName = pickle.name.replace(/[^a-zA-Z0-9-_]/g, '_');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const screenshotPath = `reports/screenshots/${safeScenarioName}-${timestamp}.png`;

    const screenshotBuffer = await page.screenshot({ path: screenshotPath, fullPage: true });
    await this.attach(screenshotBuffer, 'image/png');

    console.error(`[FAILED STEP] Scenario: ${pickle.name}`);
    console.error(`[FAILED STEP] Step: ${pickleStep.text}`);
    console.error(`[FAILED STEP] Screenshot: ${screenshotPath}`);
    if (result.message) {
        console.error(`[FAILED STEP] Error: ${result.message}`);
    }
});

Given('I navigate to Lloyds homepage', async () => {
    await home.navigate();
    await checkAccessibility('Lloyds Homepage');
});

When('I select the Mortgage calculator option', async () => {
    await home.clickMortgageCalculator();
    await page.waitForLoadState('domcontentloaded');
    await checkAccessibility('Mortgage Calculator Entry Page');
});

When('I choose First time buyer calculator', async () => {
    await mortgage.openFirstTimeBuyerCalculator();
    await checkAccessibility('First Time Buyer Calculator Page');
});

When('I select Buy a home value', async () => {
    await mortgage.selectBuyAHome();
    await checkAccessibility('After Selecting Buy a Home');
});

When("I select I'm viewing properties in properties", async () => {
    await mortgage.selectViewingProperties();
    await checkAccessibility('After Selecting Viewing Properties');
});

When('I select Me and someone else value in mortgage type', async () => {
    await mortgage.selectJointMortgageType();
    await checkAccessibility('After Selecting Joint Mortgage Type');
});

When('I select Yes as a first-time buyer', async () => {
    await mortgage.selectFirstTimeBuyerYes();
    await checkAccessibility('After Selecting First Time Buyer Yes');
});

When('I click Continue', async () => {
    await mortgage.clickContinue();
    await checkAccessibility('Mortgage Form Page');
});

When('I click Get results', async () => {
    await mortgage.clickGetResults();
    await checkAccessibility('After Clicking Get Results');
});

When('I enter {int} years', async (years: number) => {
    await mortgage.enterYears(years.toString());
    await checkAccessibility(`After Entering Mortgage Years: ${years}`);
});

When('I enter {int} as deposit amount', async (deposit: number) => {
    enteredDeposit = deposit.toString();
    await mortgage.enterDepositAmount(enteredDeposit);
    await checkAccessibility(`After Entering Deposit: £${deposit}`);
});

When('I enter {int} as property value', async (propertyValue: number) => {
    enteredPropertyCost = propertyValue.toString();
    await mortgage.enterPropertyValue(enteredPropertyCost);
    await checkAccessibility(`After Entering Property Value: £${propertyValue}`);
});

When('Validate Loan and Details are Displayed', async () => {
    if (!enteredPropertyCost || !enteredDeposit) {
        throw new Error('Property cost and deposit must be entered before validating Loan to Value details');
    }

    await mortgage.validateLoanToValueDetails(enteredPropertyCost, enteredDeposit);
    await checkAccessibility('Loan to Value Details Page');
});

Then('I should see mortgage results displayed', async function (this: IWorld) {
    await mortgage.ensureResultsVisible();
    await checkAccessibility('Mortgage Results Page');

    if (shouldRunAccessibilityChecks) {
        const htmlReport = accessibilityReporter.getHTMLReport();
        await this.attach(htmlReport, 'text/html');
    }
});
