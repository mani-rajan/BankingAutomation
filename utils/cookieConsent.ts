import { Frame, Page } from 'playwright';
import { locators } from '../locators/locators';

function getScopes(page: Page): Array<Page | Frame> {
    return [page, ...page.frames()];
}

async function clickFirstVisible(scope: Page | Frame, selectors: string[]): Promise<boolean> {
    for (const selector of selectors) {
        const candidate = scope.locator(selector).first();

        if (await candidate.isVisible()) {
            await candidate.click({ timeout: 2000 });
            return true;
        }
    }

    return false;
}

export async function dismissCookieConsentIfPresent(page: Page): Promise<void> {
    for (const scope of getScopes(page)) {
        if (await clickFirstVisible(scope, locators.cookieAcceptButtons)) {
            return;
        }

        if (await clickFirstVisible(scope, locators.cookieRejectButtons)) {
            return;
        }
    }
}

