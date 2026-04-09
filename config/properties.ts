export const properties = {
    baseUrl: 'https://www.lloydsbank.com/',
    accessibilityCheck: 'yes',

    timeouts: {
        /** Default Cucumber step timeout (ms) */
        step: 60_000,
        /** Wait for a page element to become visible (ms) */
        element: 15_000,
        /** Wait for an input field to become visible before filling (ms) */
        fieldFill: 8_000,
        /** Wait for results / navigation to complete (ms) */
        results: 30_000,
        /** Wait for the borrowing form to become ready (ms) */
        borrowingForm: 30_000,
        /** Wait for a loading banner to disappear (ms) */
        loadingBanner: 10_000,
        /** Standard polling interval between retries (ms) */
        pollDelay: 700,
        /** Short polling interval inside tight loops (ms) */
        shortPollDelay: 300,
        /** Brief settle delay after a loading banner hides (ms) */
        loadingSettleDelay: 500
    }
};
