const { GoogleGenerativeAI } = require("@google/generative-ai");
const logger = require('./logger');

class AiUtils {
    constructor() {
        this.apiKey = process.env.GEMINI_API_KEY;
        this.modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";
        this.genAI = this.apiKey ? new GoogleGenerativeAI(this.apiKey) : null;
        this.model = this.genAI ? this.genAI.getGenerativeModel({ model: this.modelName }) : null;
    }

    async analyzeLogs(logcatDump) {
        if (!this.model) {
            logger.warn("AI Engine inactive: Missing GEMINI_API_KEY or model config. Falling back to deterministic analysis.");
            return null;
        }

        logger.info(`Analyzing logs with model: ${this.modelName}...`);

        const prompt = `
        You are a Senior Mobile Security Expert. Analyze the following Android Logcat dump for a Banking App.
        Identify:
        1. Sensitive data leaks (PII, tokens, passwords).
        2. Anomalous state transitions (Session bypasses).
        3. Debugging info left in production.
        
        Logcat:
        ${logcatDump.substring(0, 30000)}
        
        Return a JSON with this format:
        {
          "findings": [{ "issue": "...", "severity": "CRITICAL/HIGH/MEDIUM", "fix": "..." }],
          "summary": "..."
        }`;

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return JSON.parse(response.text().replace(/```json|```/g, ""));
        } catch (error) {
            logger.error(`AI Analysis failed: ${error.message}`);
            return null;
        }
    }

    async getRemediationCode(vulnerability) {
        if (!this.model) return "// AI remediation unavailable.";

        const prompt = `Generate a secure Android Java/Kotlin code snippet to fix this vulnerability: ${vulnerability}. 
        Provide only the code snippet.`;

        try {
            const result = await this.model.generateContent(prompt);
            return result.response.text();
        } catch (e) {
            return "// Error generating fix.";
        }
    }
}

module.exports = new AiUtils();
