const common = {
    require: ['step-definitions/**/*.ts'],
    requireModule: ['ts-node/register'],
    timeout: 60000,
    retry: 0
};

module.exports = {
    default: {
        ...common,
        format: ['progress']
    },
    report: {
        ...common,
        format: [
            'progress',
            'json:reports/cucumber-report.json',
            'html:reports/cucumber-report.html'
        ]
    },
    parallel: {
        ...common,
        parallel: 2,
        format: ['progress-bar']
    },
    parallelReport: {
        ...common,
        parallel: 2,
        format: [
            'progress-bar',
            'json:reports/cucumber-report.json',
            'html:reports/cucumber-report.html'
        ]
    }
};