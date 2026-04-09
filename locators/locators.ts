export const locators = {
    // Home
    mortgageCalculatorButton: '//a[normalize-space()="Mortgage Calculator"]',

    // Cookie Consent
    cookieAcceptButtons: [
        '#onetrust-accept-btn-handler',
        'button:has-text("Accept all")',
        'button:has-text("Accept All")',
        'button:has-text("Allow all")'
    ],
    cookieRejectButtons: [
        '#onetrust-reject-all-handler',
        'button:has-text("Reject all")',
        'button:has-text("Reject All")'
    ],

    // Mortgage Page
    firstTimeBuyerCalculatorLink: '//a[normalize-space()="First time buyer calculator"]',
    buyHomeRadio: '//label[contains(normalize-space(),"Buy a home")]',
    viewingProperties: '//label[contains(normalize-space(),"viewing properties")]',
    jointApplication: '//label[contains(normalize-space(),"someone else")]',
    firstTimeBuyerYesRadio: '//label[contains(normalize-space(),"Yes")]',
    continueButton: '//button[normalize-space()="Continue"]',
    getResultsButton: '//button[normalize-space()="Get results"]',
    resultsSearchMortgageDealsText: 'Search mortgage deals',
    resultsDealsOfferedText: 'Here are the deals we can offer you',
    loanToValueHeadingText: 'Loan to Value',
    loanToValueDetailsLocator: '//*[contains(normalize-space(),"This figure is always shown as a percentage")]',
    loanToValueDetailsPrefixText: 'This figure is always shown as a percentage and is based on the property value of',
    loanToValueDetailsDepositConnectorText: 'and your deposit of',
    depositField: 'id=rateCheckerDeposit',
    propertyValueField: 'id=rateCheckerPropertyPrice',
    mortgageYearsField: 'id=rateCheckerTerm'
};