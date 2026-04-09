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
    seeMortgageRatesAndCosts: '//label[contains(normalize-space(),"See mortgage rates and costs")]',
    getResultsButton: '//button[normalize-space()="Get results"]',
    resultsUrlGlob: '**/*mortgage*',
    keySections: [
        'Loan to Value',
        'How much you might need to borrow',
        'Estimated monthly payments',
        'Your deposit amount'
    ],
    depositField: 'id=rateCheckerDeposit',
    propertyValueField: 'id=rateCheckerPropertyPrice',
    mortgageYearsField: 'id=rateCheckerTerm'
};