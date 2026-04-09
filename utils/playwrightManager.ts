import { chromium, Browser, Page } from 'playwright';

let browser: Browser;
let page: Page;

export async function launchBrowser() {
    browser = await chromium.launch({
        headless: false,
        args: ['--start-maximized']
    });
    const context = await browser.newContext({ viewport: null });
    await context.addInitScript(() => {
        document.documentElement.style.zoom = '75%';
    });
    page = await context.newPage();
    return page;
}

export async function closeBrowser() {
    await browser.close();
}