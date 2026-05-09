require('dotenv').config();
const { initDriver } = require('../utils/driver');
const adbUtils = require('../utils/adbUtils');
const reportUtils = require('../utils/reportUtils');
const walletFlow = require('../flows/walletFlow');
const testData = require('../config/testData.json');
const logger = require('../utils/logger');
const { expect } = require('chai');

describe('Security Audit (Standalone)', function() {
    let client;

    before(async function() {
        this.timeout(180000);
        client = await initDriver();
        walletFlow.setClient(client);
        await adbUtils.clearLogcat();
    });

    after(async function() {
        if (client) {
            await client.deleteSession();
        }
        reportUtils.saveReport();
    });

    it('OWASP M1: Screenshot Protection', async function() {
        logger.info('Auditing Screenshot protection...');
        try {
            await adbUtils.execute('shell screencap -p /sdcard/sec.png');
            reportUtils.addResult('Screenshot Protection', 'FAIL', 'MEDIUM', 'Screenshots are allowed via ADB. No FLAG_SECURE detected.', 'M1: Improper Platform Usage');
        } catch (e) {
            reportUtils.addResult('Screenshot Protection', 'PASS', 'LOW', 'Screenshots are blocked by system.', 'M1: Improper Platform Usage');
        }
    });

    it('OWASP M2: Sensitive Data in Logcat', async function() {
        logger.info('Auditing Logcat for sensitive data...');
        await walletFlow.login(testData.username, testData.password);
        
        const logs = await adbUtils.dumpLogcat();
        const sensitive = [testData.password, 'token='];
        let leaked = sensitive.filter(p => logs.includes(p));

        if (leaked.length > 0) {
            reportUtils.addResult('Logcat Leak', 'FAIL', 'CRITICAL', `Credential leakage detected in logs: ${leaked.join(', ')}`, 'M2: Insecure Data Storage');
        } else {
            reportUtils.addResult('Logcat Leak', 'PASS', 'LOW', 'No leaks detected in logs.', 'M2: Insecure Data Storage');
        }
    });
});
