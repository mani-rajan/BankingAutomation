import { AccessibilityResult } from './accessibility';

export class AccessibilityReporter {
    private results: AccessibilityResult[] = [];

    addResult(result: AccessibilityResult) {
        this.results.push(result);
    }

    getResults(): AccessibilityResult[] {
        return this.results;
    }

    clear() {
        this.results = [];
    }

    getSummary() {
        const total = this.results.length;
        const passed = this.results.filter(r => r.passed).length;
        const failed = this.results.filter(r => !r.passed).length;
        const totalViolations = this.results.reduce((sum, r) => sum + r.violationCount, 0);

        return {
            total,
            passed,
            failed,
            totalViolations,
            successRate: total > 0 ? ((passed / total) * 100).toFixed(2) : '0'
        };
    }

    getDetailedReport(): string {
        const summary = this.getSummary();
        let report = `
╔════════════════════════════════════════════════════════════════╗
║          ACCESSIBILITY TEST REPORT (AXE-CORE)                  ║
╚════════════════════════════════════════════════════════════════╝

📊 SUMMARY
─────────────────────────────────────────────────────────────────
  Total Pages Tested:    ${summary.total}
  ✓ Passed:              ${summary.passed}
  ✗ Failed:              ${summary.failed}
  Total Violations:      ${summary.totalViolations}
  Success Rate:          ${summary.successRate}%

📄 DETAILED RESULTS
─────────────────────────────────────────────────────────────────
`;

        this.results.forEach((result, index) => {
            report += `
${index + 1}. ${result.contextName}
   Status: ${result.passed ? '✓ PASSED' : '✗ FAILED'}
   Violations: ${result.violationCount}
   Passed Rules: ${result.passedRulesCount}
   Timestamp: ${result.timestamp}`;

            if (result.violations.length > 0) {
                report += `\n   Issues Found:`;
                result.violations.forEach(violation => {
                    report += `\n     • ${violation.id} [${violation.impact.toUpperCase()}] - ${violation.nodes} node(s)`;
                });
            }
        });

        report += `\n\n═════════════════════════════════════════════════════════════════\n`;
        return report;
    }

    getHTMLReport(): string {
        const summary = this.getSummary();
        const statusColor = summary.failed === 0 ? '#28a745' : '#dc3545';
        const statusText = summary.failed === 0 ? 'ALL TESTS PASSED ✓' : `${summary.failed} TESTS FAILED ✗`;

        let html = `
<div id="a11y-report" style="margin: 20px 0; border: 2px solid #007bff; border-radius: 8px; overflow: hidden;">
  <div style="background: linear-gradient(135deg, #007bff 0%, #0056b3 100%); color: white; padding: 20px;">
    <h2 style="margin: 0; font-size: 24px;">♿ Accessibility Test Report (AXE-Core)</h2>
  </div>
  
  <div style="padding: 20px; background: #f8f9fa;">
    <div style="background: ${statusColor}; color: white; padding: 15px; border-radius: 5px; margin-bottom: 20px; text-align: center; font-weight: bold; font-size: 16px;">
      ${statusText}
    </div>
    
    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 20px;">
      <div style="background: white; padding: 15px; border-radius: 5px; border-left: 4px solid #007bff;">
        <div style="font-size: 24px; font-weight: bold; color: #007bff;">${summary.total}</div>
        <div style="color: #666; font-size: 14px;">Total Pages Tested</div>
      </div>
      
      <div style="background: white; padding: 15px; border-radius: 5px; border-left: 4px solid #28a745;">
        <div style="font-size: 24px; font-weight: bold; color: #28a745;">${summary.passed}</div>
        <div style="color: #666; font-size: 14px;">Passed</div>
      </div>
      
      <div style="background: white; padding: 15px; border-radius: 5px; border-left: 4px solid #dc3545;">
        <div style="font-size: 24px; font-weight: bold; color: #dc3545;">${summary.failed}</div>
        <div style="color: #666; font-size: 14px;">Failed</div>
      </div>
      
      <div style="background: white; padding: 15px; border-radius: 5px; border-left: 4px solid #ffc107;">
        <div style="font-size: 24px; font-weight: bold; color: #ffc107;">${summary.totalViolations}</div>
        <div style="color: #666; font-size: 14px;">Total Violations</div>
      </div>
    </div>
    
    <div style="background: white; border-radius: 5px; overflow: hidden;">
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background: #e9ecef; border-bottom: 2px solid #dee2e6;">
            <th style="padding: 12px; text-align: left; font-weight: bold;">Page/Context</th>
            <th style="padding: 12px; text-align: center; font-weight: bold;">Status</th>
            <th style="padding: 12px; text-align: center; font-weight: bold;">Violations</th>
            <th style="padding: 12px; text-align: center; font-weight: bold;">Passed Rules</th>
          </tr>
        </thead>
        <tbody>`;

        this.results.forEach((result, index) => {
            const rowBackground = index % 2 === 0 ? '#fff' : '#f8f9fa';
            const statusBg = result.passed ? '#d4edda' : '#f8d7da';
            const statusColor = result.passed ? '#28a745' : '#dc3545';
            const statusText = result.passed ? '✓ Passed' : '✗ Failed';

            html += `
          <tr style="border-bottom: 1px solid #dee2e6; background: ${rowBackground};">
            <td style="padding: 12px;">${result.contextName}</td>
            <td style="padding: 12px; text-align: center;"><span style="background: ${statusBg}; color: ${statusColor}; padding: 5px 10px; border-radius: 3px; font-weight: bold;">${statusText}</span></td>
            <td style="padding: 12px; text-align: center; color: #dc3545; font-weight: bold;">${result.violationCount}</td>
            <td style="padding: 12px; text-align: center; color: #28a745; font-weight: bold;">${result.passedRulesCount}</td>
          </tr>`;

            if (result.violations.length > 0) {
                html += `
          <tr style="background: #fff3cd; border-bottom: 1px solid #dee2e6;">
            <td colspan="4" style="padding: 12px;">
              <details style="cursor: pointer;">
                <summary style="font-weight: bold; color: #856404;">⚠️ Issues Found (${result.violations.length})</summary>
                <div style="margin-top: 10px; padding-left: 20px;">`;

                result.violations.forEach(violation => {
                    html += `<div style="margin: 8px 0; padding: 8px; background: #fff; border-left: 3px solid #ffc107; color: #333;">
                      <strong>${violation.id}</strong> <span style="background: #ffc107; color: white; padding: 2px 6px; border-radius: 3px; font-size: 12px; margin: 0 5px;">${violation.impact.toUpperCase()}</span>
                      <span style="color: #666;">${violation.nodes} node(s)</span>
                    </div>`;
                });

                html += `
                </div>
              </details>
            </td>
          </tr>`;
            }
        });

        html += `
        </tbody>
      </table>
    </div>
  </div>
</div>`;

        return html;
    }
}

// Global instance
export const accessibilityReporter = new AccessibilityReporter();

