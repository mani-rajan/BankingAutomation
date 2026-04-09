import { Page } from 'playwright';
import { locators } from '../locators/locators';
import { dismissCookieConsentIfPresent } from '../utils/cookieConsent';
import { properties } from '../config/properties';

export class HomePage {
    constructor(private page: Page) {}

    async navigate() {
        await this.page.goto(properties.baseUrl);
        await dismissCookieConsentIfPresent(this.page);
    }

    async clickMortgageCalculator() {
        await dismissCookieConsentIfPresent(this.page);
        const mortgageCalculatorButton = this.page.locator(locators.mortgageCalculatorButton).first();
        if (await mortgageCalculatorButton.isVisible()) {
            await mortgageCalculatorButton.click();
            return;
        }

        throw new Error('Mortgage Calculator button is not visible');
    }
}