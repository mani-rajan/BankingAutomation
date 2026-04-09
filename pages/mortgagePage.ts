import { expect } from '@playwright/test';
import { Frame, Page } from 'playwright';
import { locators } from '../locators/locators';
import { dismissCookieConsentIfPresent } from '../utils/cookieConsent';
import { properties } from '../config/properties';

export class MortgagePage {
    constructor(private page: Page) {}

    async openFirstTimeBuyerCalculator() {
        await dismissCookieConsentIfPresent(this.page);
        const calculatorLink = this.page.locator(locators.firstTimeBuyerCalculatorLink).first();
        if (await calculatorLink.isVisible()) {
            // Force same-tab navigation to avoid opening a new browser tab/window.
            await calculatorLink.evaluate((node) => {
                if (node instanceof HTMLAnchorElement) {
                    node.target = '_self';
                    node.removeAttribute('rel');
                }
            });

            await Promise.all([
                this.page.waitForLoadState('domcontentloaded'),
                calculatorLink.click()
            ]);

            await dismissCookieConsentIfPresent(this.page);
            await this.page.locator(locators.buyHomeRadio).first().waitFor({ state: 'visible', timeout: properties.timeouts.element });
            return;
        }
        throw new Error('First time buyer calculator link is not visible');
    }

    async selectBuyAHome() {
        await dismissCookieConsentIfPresent(this.page);
        const buyHomeRadio = this.page.locator(locators.buyHomeRadio).first();
        await buyHomeRadio.waitFor({ state: 'visible', timeout: properties.timeouts.element });
        if (await buyHomeRadio.isVisible()) {
            await buyHomeRadio.check({ force: true });
            return;
        }

        const buyHomeByRole = this.page.getByRole('radio', { name: 'Buy a home' }).first();
        if (await buyHomeByRole.isVisible()) {
            await buyHomeByRole.check({ force: true });
            return;
        }

        throw new Error('Buy a home option is not visible');
    }

    async selectViewingProperties() {
        await dismissCookieConsentIfPresent(this.page);
        for (const scope of this.getScopes()) {
            const viewingPropertiesRadio = scope.locator(locators.viewingProperties).first();
            if (await viewingPropertiesRadio.isVisible()) {
                await viewingPropertiesRadio.check({ force: true });
                return;
            }

            const viewingByRole = scope.getByRole('radio', { name: "I'm viewing properties" }).first();
            if (await viewingByRole.isVisible()) {
                await viewingByRole.check({ force: true });
                return;
            }
        }

        throw new Error('Viewing properties option is not visible');
    }

    async selectJointMortgageType() {
        await dismissCookieConsentIfPresent(this.page);
        for (const scope of this.getScopes()) {
            const jointTypeByRole = scope.getByRole('radio', { name: 'Me and someone else', exact: false }).first();
            if (await jointTypeByRole.isVisible()) {
                await jointTypeByRole.check({ force: true });
                return;
            }

            const jointTypeRadio = scope.locator(locators.jointApplication).first();
            if (await jointTypeRadio.isVisible()) {
                await jointTypeRadio.check({ force: true });
                return;
            }
        }

        throw new Error('Joint mortgage type option is not visible');
    }


    async selectFirstTimeBuyerYes() {
        await dismissCookieConsentIfPresent(this.page);
        for (const scope of this.getScopes()) {
            const firstTimeBuyerYesRadio = scope.locator(locators.firstTimeBuyerYesRadio).first();
            if (await firstTimeBuyerYesRadio.isVisible()) {
                await firstTimeBuyerYesRadio.check({ force: true });
                return;
            }
        }

        throw new Error('First-time buyer Yes option is not visible');
    }

    async clickContinue() {
        const timeoutMs = properties.timeouts.element;
        const start = Date.now();

        while (Date.now() - start < timeoutMs) {
            for (const scope of this.getScopes()) {
                const continueButton = scope.locator(locators.continueButton).first();
                if (await continueButton.isVisible()) {
                    await continueButton.click();
                    await this.page.getByText('Please wait a few seconds while your content loads', { exact: false }).first().waitFor({ state: 'hidden', timeout: properties.timeouts.element }).catch(() => null);
                    await this.page.waitForTimeout(properties.timeouts.pollDelay);
                    return;
                }
            }

            if (await this.isBorrowingFormVisible()) {
                return;
            }

            await this.page.waitForTimeout(properties.timeouts.shortPollDelay);
        }

        throw new Error('Continue button is not visible and borrowing form is not loaded');
    }


    async clickGetResults() {
        await dismissCookieConsentIfPresent(this.page);
        const getResultsButton = this.page.locator(locators.getResultsButton).first();
        if (await getResultsButton.isVisible()) {
            await getResultsButton.click();
            return;
        }

        throw new Error('Get results button is not visible');
    }

    async enterYears(years: string) {
        await this.fillFirstVisibleField([locators.mortgageYearsField], years, 'mortgage years');
    }

    async enterDepositAmount(deposit: string) {
        await this.fillField(locators.depositField, deposit, 'deposit amount');
    }

    async enterPropertyValue(propertyValue: string) {
        await this.ensureBorrowingFormReady();
        await this.fillField(locators.propertyValueField, propertyValue, 'property value');
    }

    async ensureResultsVisible() {
        //
        const searchDealsNode = this.page
            .getByText(locators.resultsSearchMortgageDealsText).first();

        const dealsOfferedNode = this.page
            .getByText(locators.resultsDealsOfferedText).first();

        // Validate 'Search mortgage deals' is visible
        try {
            await searchDealsNode.waitFor({ state: 'visible', timeout: properties.timeouts.results });
        } catch {
            throw new Error(`Results page not visible: "${locators.resultsSearchMortgageDealsText}" was not found`);
        }

        // Validate 'Here are the deals we can offer you' is visible
        try {
            await dealsOfferedNode.waitFor({ state: 'visible', timeout: properties.timeouts.results });
        } catch {
            throw new Error(`Results page not visible: "${locators.resultsDealsOfferedText}" was not found`);
        }
    }

    async validateLoanToValueDetails(propertyCost: string, deposit: string) {
        const formattedPropertyCost = this.formatCurrency(propertyCost);
        const formattedDeposit = this.formatCurrency(deposit);

        await this.expectVisibleAcrossScopes(locators.loanToValueHeadingText);

        const detailsText = await this.getVisibleTextByLocatorAcrossScopes(locators.loanToValueDetailsLocator);
        const normalizedText = this.normalizeSpaces(detailsText);

        expect(normalizedText).toContain(`${locators.loanToValueDetailsPrefixText} ${formattedPropertyCost}`);
        expect(normalizedText).toContain(`${locators.loanToValueDetailsDepositConnectorText} ${formattedDeposit}`);
    }

    private async fillField(selector: string, value: string, fieldName: string) {
        await dismissCookieConsentIfPresent(this.page);

        for (const scope of this.getScopes()) {
            const input = scope.locator(selector).first();
            await input.waitFor({ state: 'visible', timeout: properties.timeouts.fieldFill }).catch(() => null);
            if (await input.isVisible()) {
                await input.fill(value);
                return;
            }
        }

        const currentUrl = this.page.url();
        const inputIds = await this.page.locator('input').evaluateAll((nodes) =>
            nodes
                .map((node) => node.getAttribute('id'))
                .filter((id): id is string => Boolean(id))
                .slice(0, 20)
        );

        const headingText = await this.page.locator('h1, h2, legend').allTextContents().catch(() => []);

        throw new Error(`Unable to find ${fieldName} field. url=${currentUrl}. inputIds=${inputIds.join(',')}. headings=${headingText.join(' | ')}`);
    }

    private async fillFirstVisibleField(selectors: string[], value: string, fieldName: string) {
        for (const selector of selectors) {
            for (const scope of this.getScopes()) {
                const input = scope.locator(selector).first();
                await input.waitFor({ state: 'visible', timeout: properties.timeouts.fieldFill }).catch(() => null);
                if (await input.isVisible()) {
                    await input.fill(value);
                    return;
                }
            }
        }

        throw new Error(`Unable to find ${fieldName} field`);
    }

    private async expectVisibleAcrossScopes(text: string) {
        for (const scope of this.getScopes()) {
            const node = scope.getByText(text, { exact: false }).first();
            if (await node.isVisible()) {
                return;
            }
        }

        throw new Error(`Unable to find visible text: ${text}`);
    }

    private formatCurrency(value: string): string {
        const numeric = Number(value.replace(/[^0-9.-]/g, ''));
        if (Number.isNaN(numeric)) {
            throw new Error(`Invalid currency value: ${value}`);
        }
        return `£${numeric.toLocaleString('en-GB')}`;
    }

    private normalizeSpaces(value: string): string {
        return value.replace(/\s+/g, ' ').trim();
    }

    private async getVisibleTextByLocatorAcrossScopes(locator: string): Promise<string> {
        for (const scope of this.getScopes()) {
            const node = scope.locator(locator).first();
            if (await node.isVisible()) {
                const text = await node.innerText();
                return text;
            }
        }

        throw new Error(`Unable to find visible locator: ${locator}`);
    }

    private getScopes(): Array<Page | Frame> {
        return [this.page, ...this.page.frames()];
    }

    private async isBorrowingFormVisible(): Promise<boolean> {
        for (const scope of this.getScopes()) {
            const propertyField = scope.locator(locators.propertyValueField).first();
            if (await propertyField.isVisible()) {
                return true;
            }

            const heading = scope.getByText('Borrowing needs', { exact: false }).first();
            if (await heading.isVisible()) {
                return true;
            }
        }

        return false;
    }

    private async ensureBorrowingFormReady() {
        const timeoutMs = properties.timeouts.borrowingForm;
        const start = Date.now();

        while (Date.now() - start < timeoutMs) {
            if (await this.isBorrowingFormVisible()) {
                return;
            }

            const loadingBanner = this.page.getByText('Please wait a few seconds while your content loads', { exact: false }).first();
            if (await loadingBanner.isVisible().catch(() => false)) {
                await loadingBanner.waitFor({ state: 'hidden', timeout: properties.timeouts.loadingBanner }).catch(() => null);
                await this.page.waitForTimeout(properties.timeouts.loadingSettleDelay);
                continue;
            }

            let acted = false;
            for (const scope of this.getScopes()) {
                const ratesCard = scope.getByText('See mortgage rates and costs', { exact: false }).first();
                if (await ratesCard.isVisible()) {
                    await ratesCard.click();
                    acted = true;
                }

                const rateCheckerOption = scope.locator('input[name="journeyType"][value="rateChecker"]').first();
                if (await rateCheckerOption.count()) {
                    await rateCheckerOption.check({ force: true });
                    acted = true;
                }

                const continueButton = scope.getByRole('button', { name: 'Continue', exact: false }).first();
                if (await continueButton.isVisible()) {
                    await continueButton.click();
                    acted = true;
                    break;
                }
            }

            if (acted) {
                await this.page.waitForLoadState('domcontentloaded');
                await this.page.getByText('Please wait a few seconds while your content loads', { exact: false }).first().waitFor({ state: 'hidden', timeout: properties.timeouts.loadingBanner }).catch(() => null);
            }

            await this.page.waitForTimeout(properties.timeouts.pollDelay);
        }

        const snippets: string[] = [];
        for (const scope of this.getScopes()) {
            const text = await scope.locator('body').innerText().catch(() => '');
            snippets.push(text.replace(/\s+/g, ' ').trim().slice(0, 180));
        }

        throw new Error(`Unable to reach borrowing form after selecting rateChecker journey type. snippets=${snippets.join(' || ')}`);
    }
}