import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

let playwright;
try {
    playwright = require('playwright');
} catch (e) {
    console.warn('Playwright not installed, Naukri automation will fail until installed.');
}

export class NaukriBrowser {
    constructor() {
        this.browser = null;
        this.context = null;
        this.page = null;
    }

    async launch() {
        if (!playwright) {
            throw new Error('Playwright is not installed. Please run "npm install playwright"');
        }

        try {
            const userDataDir = path.join(process.cwd(), 'data', 'sessions');
            await fs.mkdir(userDataDir, { recursive: true });

            this.context = await playwright.chromium.launchPersistentContext(userDataDir, {
                headless: true,
                viewport: { width: 1366, height: 768 },
                locale: 'en-IN',
                timezoneId: 'Asia/Kolkata',
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                args: [
                    '--disable-blink-features=AutomationControlled',
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-infobars',
                    '--window-position=0,0',
                    '--ignore-certificate-errors'
                ]
            });

            await this.context.addInitScript(() => {
                Object.defineProperty(navigator, 'webdriver', { get: () => false });
            });

            this.page = await this.context.newPage();
            return true;
        } catch (error) {
            console.error('Failed to launch browser:', error);
            throw new Error(`Browser launch failed: ${error.message}`);
        }
    }

    async humanDelay(min = 2000, max = 8000) {
        const delay = crypto.randomInt(min, max);
        await new Promise(resolve => setTimeout(resolve, delay));
    }

    async humanType(selector, text) {
        if (!this.page) throw new Error('Browser not initialized');
        await this.page.waitForSelector(selector, { state: 'visible' });
        await this.page.click(selector);
        
        for (const char of text) {
            await this.page.keyboard.type(char, { delay: crypto.randomInt(50, 150) });
        }
    }

    async humanClick(selector) {
        if (!this.page) throw new Error('Browser not initialized');
        const element = await this.page.waitForSelector(selector, { state: 'visible' });
        
        const box = await element.boundingBox();
        if (box) {
            const x = box.x + box.width / 2 + (crypto.randomInt(-10, 10));
            const y = box.y + box.height / 2 + (crypto.randomInt(-5, 5));
            await this.page.mouse.click(x, y);
        } else {
            await element.click();
        }
    }

    async takeScreenshot(name) {
        if (!this.page) return null;
        try {
            const dir = path.join(process.cwd(), 'data', 'sessions', 'screenshots');
            await fs.mkdir(dir, { recursive: true });
            const filePath = path.join(dir, `${name}-${Date.now()}.png`);
            await this.page.screenshot({ path: filePath, fullPage: true });
            return filePath;
        } catch (error) {
            console.error('Screenshot failed:', error);
            return null;
        }
    }

    async close() {
        if (this.context) {
            await this.context.close();
        }
        if (this.browser) {
            await this.browser.close();
        }
        this.page = null;
        this.context = null;
        this.browser = null;
    }

    isLaunched() {
        return this.page !== null;
    }
}
