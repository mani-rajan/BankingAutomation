import { Given, When, Then, Before, BeforeStep, After, AfterStep, Status, ITestStepHookParameter, IWorld, setDefaultTimeout } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { Page } from '@playwright/test';
import { mkdirSync } from 'fs';
import { launchBrowser, closeBrowser } from '../utils/playwrightManager';
import { HomePage } from '../pages/homePage';
import { MortgagePage } from '../pages/mortgagePage';
import { runAccessibilityCheck } from '../utils/accessibility';
import { dismissCookieConsentIfPresent } from '../utils/cookieConsent';

setDefaultTimeout(60 * 1000);

let page: Page;
let home: HomePage;
let mortgage: MortgagePage;
let enteredMortgageYears: string | null;

Before(async () => {
    page = await launchBrowser();
    home = new HomePage(page);
    mortgage = new MortgagePage(page);
    enteredMortgageYears = null;
});

After(async () => {
    await closeBrowser();
});

BeforeStep(async () => {
    if (page) {
        await dismissCookieConsentIfPresent(page);
    }
});

AfterStep(async function (this: IWorld, { pickle, pickleStep, result }: ITestStepHookParameter) {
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
});

When('I select the Mortgage calculator option', async () => {
    await home.clickMortgageCalculator();
});

When('I choose First time buyer calculator', async () => {
    await mortgage.openFirstTimeBuyerCalculator();
});

When('I select Buy a home value', async () => {
    await mortgage.selectBuyAHome();
});

When("I select I'm viewing properties in properties", async () => {
    await mortgage.selectViewingProperties();
});

When('I select Me and someone else value in mortgage type', async () => {
    await mortgage.selectJointMortgageType();
});

When('I select Yes as a first-time buyer', async () => {
    await mortgage.selectFirstTimeBuyerYes();
});

When('I click Continue', async () => {
    await mortgage.clickContinue();
});

When('I select See mortgage rates and costs', async () => {
    await mortgage.selectSeeMortgageRatesAndCosts();
});

When('I click Get results', async () => {
    await mortgage.clickGetResults();
});

When('I enter {int} years', async (years: number) => {
    enteredMortgageYears = years.toString();
    await mortgage.enterYears(enteredMortgageYears);
});

When('I enter {int} as deposit amount', async (deposit: number) => {
    await mortgage.enterDepositAmount(deposit.toString());
});

When('I enter {int} as property value', async (propertyValue: number) => {
    await mortgage.enterPropertyValue(propertyValue.toString());
});

When('Validate Loan to Value, How much you might need to borrow, Estimated monthly payments and Your deposit amount section', async () => {
    if (!enteredMortgageYears) {
        throw new Error('Mortgage years value must be entered before validating key sections');
    }

    await mortgage.ensureYearsValue(enteredMortgageYears);
    await mortgage.validateKeySections();
    await runAccessibilityCheck(page, { contextName: 'Rates and costs section', failOnViolation: false });
});

Then('I should see mortgage results displayed', async () => {
    await mortgage.ensureResultsVisible();

    await runAccessibilityCheck(page, { contextName: 'Mortgage results page', failOnViolation: false });
});