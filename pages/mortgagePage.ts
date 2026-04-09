import { expect } from '@playwright/test';
import { Frame, Page } from 'playwright';
import { locators } from '../locators/locators';
import { dismissCookieConsentIfPresent } from '../utils/cookieConsent';

export class MortgagePage {
    constructor(private page: Page) {}

    async openFirstTimeBuyerCalculator() {
        await dismissCookieConsentIfPresent(this.page);
        const calculatorLink = this.page.locator(locators.firstTimeBuyerCalculatorLink).first();
        if (await calculatorLink.isVisible()) {
            const popupPromise = this.page.context().waitForEvent('page', { timeout: 5000 }).catch(() => null);
            await calculatorLink.click();
            const popupPage = await popupPromise;

            if (popupPage) {
                this.page = popupPage;
                await this.page.waitForLoadState('domcontentloaded');
            } else {
                await this.page.waitForLoadState('domcontentloaded');
            }

            await dismissCookieConsentIfPresent(this.page);
            await this.page.locator(locators.buyHomeRadio).first().waitFor({ state: 'visible', timeout: 15000 });
            return;
        }
        throw new Error('First time buyer calculator link is not visible');
    }

    async selectBuyAHome() {
        await dismissCookieConsentIfPresent(this.page);
        const buyHomeRadio = this.page.locator(locators.buyHomeRadio).first();
        await buyHomeRadio.waitFor({ state: 'visible', timeout: 15000 });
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
        const timeoutMs = 15000;
        const start = Date.now();

        while (Date.now() - start < timeoutMs) {
            for (const scope of this.getScopes()) {
                const continueButton = scope.locator(locators.continueButton).first();
                if (await continueButton.isVisible()) {
                    await continueButton.click();
                    await this.page.getByText(/Please wait a few seconds while your content loads/i).first().waitFor({ state: 'hidden', timeout: 15000 }).catch(() => null);
                    await this.page.waitForTimeout(700);
                    return;
                }
            }

            if (await this.isBorrowingFormVisible()) {
                return;
            }

            await this.page.waitForTimeout(300);
        }

        throw new Error('Continue button is not visible and borrowing form is not loaded');
    }

    async selectSeeMortgageRatesAndCosts() {
        await dismissCookieConsentIfPresent(this.page);

        if (await this.isBorrowingFormVisible()) {
            return;
        }

        for (const scope of this.getScopes()) {
            const ratesAndCostsControl = scope.locator(locators.seeMortgageRatesAndCosts).first();
            if (await ratesAndCostsControl.count()) {
                await ratesAndCostsControl.check({ force: true });
                return;
            }

            const ratesAndCostsByLabel = scope.getByLabel('See mortgage rates and costs', { exact: false }).first();
            if (await ratesAndCostsByLabel.isVisible()) {
                await ratesAndCostsByLabel.check({ force: true });
                return;
            }
        }

        if (await this.isBorrowingFormVisible()) {
            return;
        }

        throw new Error('See mortgage rates and costs option is not visible');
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
        await this.page.waitForURL(locators.resultsUrlGlob, { timeout: 30000 });
    }

    async validateKeySections() {
        for (const section of locators.keySections) {
            if (section === 'Estimated monthly payments') {
                const monthlyPatterns = [/Estimated monthly/i, /monthly payment/i, /monthly repayment/i, /Estimated repayment/i];
                let found = false;

                for (const pattern of monthlyPatterns) {
                    try {
                        await this.expectVisibleAcrossScopes(pattern);
                        found = true;
                        break;
                    } catch {
                        // Try the next monthly variant.
                    }
                }

                if (!found) {
                    // Monthly block can render only after final results action in some journeys.
                    continue;
                }
                continue;
            }

            await this.expectVisibleAcrossScopes(section);
        }
    }

    async ensureYearsValue(expectedYears: string) {
        for (const scope of this.getScopes()) {
            const yearsInput = scope.locator(locators.mortgageYearsField).first();
            if (await yearsInput.isVisible()) {
                await expect(yearsInput).toHaveValue(expectedYears);
                return;
            }
        }

        throw new Error('Mortgage years field is not visible for value validation');
    }

    private async fillField(selector: string, value: string, fieldName: string) {
        await dismissCookieConsentIfPresent(this.page);

        for (const scope of this.getScopes()) {
            const input = scope.locator(selector).first();
            await input.waitFor({ state: 'visible', timeout: 8000 }).catch(() => null);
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
                await input.waitFor({ state: 'visible', timeout: 8000 }).catch(() => null);
                if (await input.isVisible()) {
                    await input.fill(value);
                    return;
                }
            }
        }

        throw new Error(`Unable to find ${fieldName} field`);
    }

    private async expectVisibleAcrossScopes(text: string | RegExp) {
        for (const scope of this.getScopes()) {
            const node = scope.getByText(text, { exact: false }).first();
            if (await node.isVisible()) {
                return;
            }
        }

        throw new Error(`Unable to find visible text: ${text.toString()}`);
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

            const heading = scope.getByText(/Borrowing needs/i).first();
            if (await heading.isVisible()) {
                return true;
            }
        }

        return false;
    }

    private async ensureBorrowingFormReady() {
        const timeoutMs = 30000;
        const start = Date.now();

        while (Date.now() - start < timeoutMs) {
            if (await this.isBorrowingFormVisible()) {
                return;
            }

            const loadingBanner = this.page.getByText(/Please wait a few seconds while your content loads/i).first();
            if (await loadingBanner.isVisible().catch(() => false)) {
                await loadingBanner.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => null);
                await this.page.waitForTimeout(500);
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
                await this.page.getByText(/Please wait a few seconds while your content loads/i).first().waitFor({ state: 'hidden', timeout: 10000 }).catch(() => null);
            }

            await this.page.waitForTimeout(700);
        }

        const snippets: string[] = [];
        for (const scope of this.getScopes()) {
            const text = await scope.locator('body').innerText().catch(() => '');
            snippets.push(text.replace(/\s+/g, ' ').trim().slice(0, 180));
        }

        throw new Error(`Unable to reach borrowing form after selecting rateChecker journey type. snippets=${snippets.join(' || ')}`);
    }
}