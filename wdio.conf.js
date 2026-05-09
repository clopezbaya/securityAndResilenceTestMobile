const path = require('path');
const fs = require('fs');
const testData = require('./config/testData.json');

// Ensure reports and screenshots directories exist
const reportsDir = path.join(process.cwd(), 'reports');
const screenshotsDir = path.join(reportsDir, 'screenshots');
if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir, { recursive: true });
if (!fs.existsSync(screenshotsDir)) fs.mkdirSync(screenshotsDir, { recursive: true });

exports.config = {
    runner: 'local',
    port: 4723,
    path: '/',
    specs: [
        './tests/**/*.js'
    ],
    exclude: [],
    maxInstances: 1,
    autoCompileOpts: {
        autoCompile: false
    },
    capabilities: [{
        platformName: 'Android',
        'appium:deviceName': 'Android Emulator',
        'appium:automationName': 'UiAutomator2',
        'appium:app': path.join(process.cwd(), testData.apkPath),
        'appium:appPackage': testData.appPackage,
        'appium:appActivity': testData.appActivity,
        'appium:noReset': false,
        'appium:fullReset': true,
        'appium:autoGrantPermissions': true,
        'appium:newCommandTimeout': 240
    }],
    logLevel: 'error',
    bail: 0,
    baseUrl: '',
    waitforTimeout: 15000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 3,
    services: [
        ['appium', {
            args: {
                address: '127.0.0.1',
                port: 4723,
                relaxedSecurity: true
            },
            logPath: './logs/',
            commandTimeout: 120000
        }]
    ],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 180000
    },
    afterTest: async function(test, context, { error, result, duration, passed, retries }) {
        if (!passed) {
            const timestamp = new Date().getTime();
            const filename = `fail_${test.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${timestamp}.png`;
            await browser.saveScreenshot(path.join(screenshotsDir, filename));
        }
    }
};
