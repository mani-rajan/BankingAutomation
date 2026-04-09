import AxeBuilder from '@axe-core/playwright';
import { Page } from 'playwright';

type AccessibilityOptions = {
    contextName?: string;
    failOnViolation?: boolean;
    includedImpacts?: string[];
};

export async function runAccessibilityCheck(page: Page, options: AccessibilityOptions = {}) {
    const {
        contextName = 'page',
        failOnViolation = true,
        includedImpacts = ['serious', 'critical']
    } = options;

    const results = await new AxeBuilder({ page }).analyze();
    const violations = results.violations.filter((violation) => {
        if (!violation.impact) {
            return false;
        }
        return includedImpacts.includes(violation.impact);
    });

    if (violations.length > 0) {
        console.error(`[A11Y] ${contextName} has ${violations.length} ${includedImpacts.join('/')} violation(s).`);
        console.error(
            `[A11Y] ${contextName} rules: ${violations.map((v) => `${v.id}(${v.impact})`).join(', ')}`
        );
        if (failOnViolation) {
            throw new Error(`[A11Y] ${contextName} failed accessibility checks`);
        }
    }

    return results;
}