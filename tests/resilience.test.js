const { initDriver } = require('../utils/driver');
const adbUtils = require('../utils/adbUtils');
const reportUtils = require('../utils/reportUtils');
const walletFlow = require('../flows/walletFlow');
const testData = require('../config/testData.json');
const logger = require('../utils/logger');

describe('Security & Resilience: Session Integrity Audit', function() {
    let client;
    const TIMEOUT_MS = testData.sessionTimeoutMs || 185000;

    before(async function() {
        this.timeout(180000);
        client = await initDriver();
        walletFlow.setClient(client);
    });

    after(async function() {
        if (client) await client.deleteSession();
        reportUtils.saveReport();
    });

    it('Audit: Session Expiration & Token Zombie Detection', async function() {
        // We increase mocha timeout to be higher than the app timeout
        this.timeout(TIMEOUT_MS + 60000); 

        logger.info('Phase 1: Authenticating for session audit...');
        await walletFlow.login(testData.username, testData.password);
        
        logger.info(`Phase 2: Waiting ${TIMEOUT_MS/1000}s for Session Inactivity (Security Baseline)...`);
        await new Promise(resolve => setTimeout(resolve, TIMEOUT_MS));

        logger.info('Phase 3: Validating UI expiration message...');
        const isExpiredUI = await walletFlow.isSessionExpired();
        
        if (isExpiredUI) {
            reportUtils.addResult('Session UI Expiration', 'PASS', 'LOW', 'App correctly notified user of session expiration.');
        } else {
            reportUtils.addResult('Session UI Expiration', 'FAIL', 'HIGH', 'App did not show expiration message after timeout.');
        }

        logger.info('Phase 4: Executing Session Bypass Attack (OWASP M4)...');
        // Re-launch the main activity to see if it bypasses login or redirects
        try {
            await adbUtils.execute(`shell am start -n ${testData.appPackage}/${testData.appActivity}`);
            await new Promise(resolve => setTimeout(resolve, 5000));
            
            const userSel = 'android=new UiSelector().resourceId("Número celular")';
            const isLogin = await walletFlow.isDisplayed(userSel, 10000);
            if (isLogin) {
                reportUtils.addResult('Token Zombie Bypass', 'PASS', 'LOW', 'App correctly returned to login screen after re-launch.');
            } else {
                reportUtils.addResult('Token Zombie Bypass', 'FAIL', 'CRITICAL', 'VULNERABILITY: App remained in authenticated state after timeout.');
            }
        } catch (e) {
            logger.warn(`Bypass attack failed: ${e.message}`);
            reportUtils.addResult('Token Zombie Bypass', 'ERROR', 'MEDIUM', `Audit could not be completed: ${e.message}`);
        }
    });

    it('Audit: Logcat Privacy during Session', async function() {
        this.timeout(30000);
        logger.info('Auditing Logcat for data leaks during activity...');
        try {
            const logs = await adbUtils.dumpLogcat();
            const sensitive = [testData.password, 'token=', 'auth='];
            let leaked = sensitive.filter(p => logs.includes(p));

            if (leaked.length > 0) {
                reportUtils.addResult('Data Leak Audit', 'FAIL', 'CRITICAL', `Sensitive patterns found in logs: ${leaked.join(', ')}`);
            } else {
                reportUtils.addResult('Data Leak Audit', 'PASS', 'LOW', 'No sensitive data patterns leaked in system logs.');
            }
        } catch (e) {
            logger.error(`Logcat audit failed: ${e.message}`);
            reportUtils.addResult('Data Leak Audit', 'ERROR', 'MEDIUM', `Could not read logcat: ${e.message}`);
        }
    });
});
