class Logger {
    constructor() {
        this.logLevel = process.env.LOG_LEVEL || 'info';
    }

    log(level, message) {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`);
    }

    info(message) {
        if (['debug', 'info'].includes(this.logLevel)) this.log('info', message);
    }

    warn(message) {
        if (['debug', 'info', 'warn'].includes(this.logLevel)) this.log('warn', message);
    }

    error(message) {
        this.log('error', message);
    }

    debug(message) {
        if (this.logLevel === 'debug') this.log('debug', message);
    }
}

module.exports = new Logger();
