import AxeBuilder from '@axe-core/playwright';
import { Page } from 'playwright';

export type AccessibilityOptions = {
    contextName?: string;
    failOnViolation?: boolean;
    includedImpacts?: string[];
};

export type AccessibilityResult = {
    contextName: string;
    passed: boolean;
    violationCount: number;
    violations: Array<{
        id: string;
        impact: string;
        nodes: number;
    }>;
    passedRulesCount: number;
    timestamp: string;
};

export async function runAccessibilityCheck(page: Page, options: AccessibilityOptions = {}): Promise<AccessibilityResult> {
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

    const a11yResult: AccessibilityResult = {
        contextName,
        passed: violations.length === 0,
        violationCount: violations.length,
        violations: violations.map((v) => ({
            id: v.id,
            impact: v.impact || 'unknown',
            nodes: v.nodes.length
        })),
        passedRulesCount: results.passes.length,
        timestamp: new Date().toISOString()
    };

    if (violations.length > 0) {
        console.error(`[A11Y] ${contextName} has ${violations.length} ${includedImpacts.join('/')} violation(s).`);
        console.error(
            `[A11Y] ${contextName} rules: ${violations.map((v) => `${v.id}(${v.impact})`).join(', ')}`
        );
        if (failOnViolation) {
            throw new Error(`[A11Y] ${contextName} failed accessibility checks`);
        }
    } else {
        console.log(`[A11Y] ✓ ${contextName} passed accessibility checks (${results.passes.length} rules passed)`);
    }

    return a11yResult;
}