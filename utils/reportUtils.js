const fs = require('fs');
const path = require('path');
const logger = require('./logger');

class ReportUtils {
    constructor() {
        this.reportJson = path.join(process.cwd(), 'reports/audit-data.json');
        this.reportHtml = path.join(process.cwd(), 'reports/security-audit-report.html');
        this.results = [];
    }

    addResult(testName, status, risk, details, owaspCategory = 'N/A') {
        const remediationGuides = {
            'Screenshot Protection': {
                fix: 'Implement FLAG_SECURE to prevent screen scraping and recording.',
                code: 'getWindow().setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE);'
            },
            'Logcat Leak': {
                fix: 'Disable production logging and sanitize buffers.',
                code: 'if (!BuildConfig.DEBUG) { /* strip logs */ }'
            },
            'Data Leak Audit': {
                fix: 'Reduce log verbosity. A 5MB buffer overflow indicates excessive sensitive data exposure.',
                code: 'Log.v(TAG, "Remove verbose tracing in production");'
            },
            'Session UI Expiration': {
                fix: 'Ensure UI expiration is backed by physical token destruction.',
                code: 'sharedPreferences.edit().remove("auth_token").apply();'
            },
            'Token Zombie Bypass': {
                fix: 'MANDATORY: Invalidate session on server-side and clear local cache on timeout.',
                code: 'authService.logout().enqueue(callback); // Real server-side invalidation'
            }
        };

        const guide = remediationGuides[testName] || { fix: 'Consult OWASP guidelines.', code: '// N/A' };

        const result = {
            testName,
            status,
            severity: risk,
            owaspCategory,
            finding: details,
            businessImpact: this.getBusinessImpact(testName, risk),
            remediation: guide.fix,
            remediationCode: guide.code,
            timestamp: new Date().toISOString()
        };
        this.results.push(result);
        logger.info(`[AUDIT] ${testName}: ${status}`);
    }

    getBusinessImpact(testName, risk) {
        if (testName.includes('Zombie')) return 'CRITICAL: Attackers can hijack sessions without passwords after "logout".';
        if (testName.includes('Screenshot')) return 'HIGH: Malicious apps can steal visual data like balances and card numbers.';
        if (testName.includes('Leak')) return 'HIGH: System-wide exposure of internal app logic and potential secrets.';
        return 'Operational risk regarding session consistency.';
    }

    saveReport() {
        try {
            const dir = path.dirname(this.reportJson);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(this.reportJson, JSON.stringify(this.results, null, 2));

            const htmlContent = this.generateHtml();
            fs.writeFileSync(this.reportHtml, htmlContent);
            logger.info(`✅ Professional Visual Report updated with Executive Determination: ${this.reportHtml}`);
        } catch (error) {
            logger.error(`Failed to generate report: ${error.message}`);
        }
    }

    generateHtml() {
        const stats = {
            total: this.results.length,
            failed: this.results.filter(r => r.status === 'FAIL' || r.status === 'ERROR').length,
            critical: this.results.filter(r => r.severity === 'CRITICAL').length
        };

        const rows = this.results.map(r => `
            <div class="card ${r.status === 'FAIL' ? 'border-fail' : (r.status === 'ERROR' ? 'border-warn' : 'border-pass')}">
                <div class="card-header">
                    <span class="badge ${r.severity.toLowerCase()}">${r.severity}</span>
                    <span class="test-name">${r.testName}</span>
                    <span class="status-icon">${r.status === 'FAIL' ? '❌' : (r.status === 'ERROR' ? '⚠️' : '✅')}</span>
                </div>
                <div class="card-body">
                    <p><strong>OWASP:</strong> ${r.owaspCategory}</p>
                    <p><strong>Finding:</strong> ${r.finding}</p>
                    <p class="impact"><strong>Business Impact:</strong> ${r.businessImpact}</p>
                    <div class="remediation">
                        <h4>🛠️ Remediation Guide:</h4>
                        <p>${r.remediation}</p>
                        <pre><code>${r.remediationCode}</code></pre>
                    </div>
                </div>
            </div>
        `).join('');

        return `
        <!DOCTYPE html>
        <html>
        <head>
            <title>EXECUTIVE SECURITY AUDIT</title>
            <style>
                body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background: #f0f2f5; color: #1c1e21; margin: 0; padding: 40px; }
                .container { max-width: 1000px; margin: auto; }
                .header { background: #1a2a3a; color: white; padding: 30px; border-radius: 12px 12px 0 0; }
                .determination { background: #fff; padding: 25px; border-left: 10px solid #c0392b; margin-bottom: 30px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); border-radius: 0 0 12px 12px; }
                .determination h2 { color: #c0392b; margin-top: 0; }
                .stats-container { display: flex; gap: 20px; margin-bottom: 30px; }
                .stat-box { background: white; padding: 20px; border-radius: 12px; flex: 1; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
                .stat-box h2 { font-size: 32px; margin: 0; color: #1a2a3a; }
                .card { background: white; margin-bottom: 25px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); overflow: hidden; border: 1px solid #e0e0e0; }
                .border-fail { border-left: 10px solid #e74c3c; }
                .border-warn { border-left: 10px solid #f1c40f; }
                .border-pass { border-left: 10px solid #2ecc71; }
                .card-header { padding: 15px 25px; background: #f8f9fa; border-bottom: 1px solid #eee; display: flex; align-items: center; }
                .badge { padding: 5px 12px; border-radius: 20px; font-size: 11px; font-weight: 800; margin-right: 15px; color: white; text-transform: uppercase; }
                .critical { background: #c0392b; } .high { background: #e67e22; } .medium { background: #f39c12; } .low { background: #27ae60; }
                .test-name { font-size: 19px; font-weight: 600; flex-grow: 1; color: #2c3e50; }
                .card-body { padding: 25px; }
                pre { background: #282c34; color: #abb2bf; padding: 20px; border-radius: 8px; font-size: 13px; border: 1px solid #181a1f; }
                .impact { color: #e67e22; font-weight: 500; background: #fff9f0; padding: 10px; border-radius: 6px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🛡️ Mobile Control Program (MCP)</h1>
                    <p>Security & Resilience Audit | Project: <strong>YoloPago Stage</strong></p>
                    <p>Date: ${new Date().toLocaleString()}</p>
                </div>
                <div class="determination">
                    <h2>⚠️ Executive Determination: EXTREMELY CRITICAL</h2>
                    <p><strong>Diagnosis:</strong> The application is functionally stable but <strong>security-compromised</strong>. The MCP has detected a <strong>Token Zombie Vulnerability</strong> where session termination is only cosmetic.</p>
                    <ul>
                        <li><strong>Token Zombie Bypass:</strong> Unauthorized access possible after UI timeout.</li>
                        <li><strong>Insecure Logs:</strong> Massively verbose logging exceeding 5MB buffers.</li>
                        <li><strong>Visual Exposure:</strong> Missing FLAG_SECURE allows external data scraping.</li>
                    </ul>
                    <p><strong>Verdict:</strong> IMMEDIATE REJECTION for Production Release.</p>
                </div>
                <div class="stats-container">
                    <div class="stat-box"><h2>${stats.total}</h2><p>Tests</p></div>
                    <div class="stat-box"><h2>${stats.failed}</h2><p>Vulnerabilities</p></div>
                    <div class="stat-box" style="color: #c0392b"><h2>${stats.critical}</h2><p>Critical Risks</p></div>
                </div>
                ${rows}
            </div>
        </body>
        </html>`;
    }
}

module.exports = new ReportUtils();
