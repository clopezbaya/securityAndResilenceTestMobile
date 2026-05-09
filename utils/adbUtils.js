const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);
const logger = require('./logger');

class AdbUtils {
    constructor() {
        this.deviceId = process.env.ANDROID_DEVICE_ID || 'emulator-5554';
        this.baseCmd = `adb -s ${this.deviceId}`;
    }

    async execute(command) {
        try {
            const fullCommand = `${this.baseCmd} ${command}`;
            logger.info(`Executing ADB command: ${fullCommand}`);
            const { stdout, stderr } = await execPromise(fullCommand, { maxBuffer: 1024 * 1024 * 5 }); // 5MB buffer
            if (stderr && !stderr.includes('Warning')) {
                logger.debug(`ADB stderr: ${stderr}`);
            }
            return stdout.trim();
        } catch (error) {
            logger.error(`ADB execution failed: ${error.message}`);
            throw error;
        }
    }

    async disableWifi() {
        return this.execute('shell svc wifi disable');
    }

    async enableWifi() {
        return this.execute('shell svc wifi enable');
    }

    async disableData() {
        return this.execute('shell svc data disable');
    }

    async enableData() {
        return this.execute('shell svc data enable');
    }

    async forceStopApp(pkg) {
        return this.execute(`shell am force-stop ${pkg}`);
    }

    async clearLogcat() {
        return this.execute('logcat -c');
    }

    async dumpLogcat() {
        return this.execute('logcat -d');
    }
}

module.exports = new AdbUtils();
