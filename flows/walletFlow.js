class WalletFlow {
    constructor() {
        this.client = null;
    }

    setClient(client) {
        this.client = client;
    }

    async findElement(selector, timeout = 30000) {
        let strategy = 'xpath';
        let value = selector;
        if (selector.startsWith('android=')) {
            strategy = '-android uiautomator';
            value = selector.replace('android=', '');
        }

        const start = Date.now();
        while (Date.now() - start < timeout) {
            try {
                const element = await this.client.findElement(strategy, value);
                const id = element.ELEMENT || element['element-6066-11e4-a52e-4f735466cecf'];
                if (id) return id;
            } catch (e) {}
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        throw new Error(`Element not found: ${selector}`);
    }

    async click(selector) {
        const id = await this.findElement(selector);
        await this.client.elementClick(id);
    }

    async setValue(selector, text) {
        const id = await this.findElement(selector);
        await this.client.elementClear(id);
        await this.client.elementSendKeys(id, text);
    }

    async isDisplayed(selector, timeout = 5000) {
        try {
            const id = await this.findElement(selector, timeout);
            return await this.client.isElementDisplayed(id);
        } catch (e) {
            return false;
        }
    }

    async login(username, password) {
        const withAccountSel = 'android=new UiSelector().text("Ya tengo cuenta ")';
        const userSel = 'android=new UiSelector().resourceId("Número celular")';
        const passSel = 'android=new UiSelector().resourceId("Contraseña")';
        const submitSel = '//android.widget.TextView[@content-desc="Inicia sesión"]';

        console.log(`[WalletFlow] Starting Pre-Login Navigation...`);
        try {
            await this.click(withAccountSel);
            console.log(`[WalletFlow] Navigation to login successful.`);
        } catch (e) {
            console.log(`[WalletFlow] 'Ya tengo cuenta' not found or already on login screen.`);
        }

        console.log(`[WalletFlow] Entering credentials...`);
        await this.setValue(userSel, username);
        await this.setValue(passSel, password);
        await this.click(submitSel);
        console.log(`[WalletFlow] Login submitted.`);
        
        // Brief wait for app state transition
        await new Promise(resolve => setTimeout(resolve, 5000));
    }

    async isSessionExpired() {
        const expiredSel = 'android=new UiSelector().text("Sesión vencida por inactividad")';
        return await this.isDisplayed(expiredSel, 10000);
    }
}

module.exports = new WalletFlow();
