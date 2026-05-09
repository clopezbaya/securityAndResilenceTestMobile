require('dotenv').config();
const webdriver = require('webdriver');
const testData = require('../config/testData.json');
const path = require('path');
const logger = require('./logger');

async function initDriver() {
    const deviceId = process.env.ANDROID_DEVICE_ID || 'emulator-5554';
    logger.info(`Initializing Appium session on device: ${deviceId} (Standalone)...`);
    try {
        const client = await webdriver.newSession({
            path: '/',
            port: 4723,
            capabilities: {
                platformName: 'Android',
                'appium:udid': deviceId,
                'appium:automationName': 'UiAutomator2',
                'appium:app': path.join(process.cwd(), testData.apkPath),
                'appium:appPackage': testData.appPackage,
                'appium:appActivity': testData.appActivity,
                'appium:noReset': false,
                'appium:fullReset': true,
                'appium:autoGrantPermissions': true,
                'appium:newCommandTimeout': 240,
                'appium:skipDeviceInitialization': true, // Critical for avoiding settings service error
                'appium:adbExecTimeout': 60000,
                'appium:uiautomator2ServerLaunchTimeout': 60000
            }
        });
        logger.info('Appium session established successfully.');
        return client;
    } catch (error) {
        logger.error(`Failed to initialize Appium: ${error.message}`);
        throw error;
    }
}

module.exports = { initDriver };
