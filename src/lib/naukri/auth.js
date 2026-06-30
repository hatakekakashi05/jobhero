import { NAUKRI_SELECTORS } from './selectors';

export class NaukriAuth {
    async login(email, password, browser) {
        if (!browser.isLaunched()) throw new Error('Browser not initialized');
        
        try {
            await browser.page.goto('https://www.naukri.com/nlogin/login', { waitUntil: 'networkidle' });
            await browser.humanDelay(2000, 4000);

            await browser.humanType(NAUKRI_SELECTORS.LOGIN.emailInput, email);
            await browser.humanDelay(1000, 2000);
            
            await browser.humanType(NAUKRI_SELECTORS.LOGIN.passwordInput, password);
            await browser.humanDelay(1000, 3000);

            await browser.humanClick(NAUKRI_SELECTORS.LOGIN.loginButton);
            
            const outcome = await Promise.race([
                browser.page.waitForNavigation({ waitUntil: 'networkidle' }).then(() => 'success'),
                browser.page.waitForSelector(NAUKRI_SELECTORS.LOGIN.errorMessage, { timeout: 10000 }).then(() => 'error'),
                browser.page.waitForSelector(NAUKRI_SELECTORS.LOGIN.captchaContainer, { timeout: 10000 }).then(() => 'captcha'),
                browser.page.waitForSelector(NAUKRI_SELECTORS.LOGIN.otpInput, { timeout: 10000 }).then(() => 'otp')
            ]).catch(() => 'timeout');

            if (outcome === 'error') {
                const errText = await browser.page.textContent(NAUKRI_SELECTORS.LOGIN.errorMessage);
                return { success: false, reason: `wrong_credentials: ${errText}` };
            }
            if (outcome === 'captcha') {
                const screenshot = await browser.takeScreenshot('captcha');
                return { success: false, reason: 'captcha', screenshot };
            }
            if (outcome === 'otp') {
                return { success: false, reason: 'otp_required' };
            }
            if (outcome === 'timeout') {
                const screenshot = await browser.takeScreenshot('timeout');
                return { success: false, reason: 'timeout', screenshot };
            }

            return { success: true };
        } catch (error) {
            const screenshot = await browser.takeScreenshot('login_error');
            return { success: false, reason: error.message, screenshot };
        }
    }

    async submitOTP(otp, browser) {
        if (!browser.isLaunched()) throw new Error('Browser not initialized');
        try {
            await browser.humanType(NAUKRI_SELECTORS.LOGIN.otpInput, otp);
            await browser.humanClick(NAUKRI_SELECTORS.LOGIN.otpSubmit);
            await browser.page.waitForNavigation({ waitUntil: 'networkidle' });
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    async isSessionValid(browser) {
        if (!browser.isLaunched()) return false;
        try {
            await browser.page.goto('https://www.naukri.com/', { waitUntil: 'networkidle' });
            const isLoggedOut = await browser.page.$(NAUKRI_SELECTORS.LOGIN.loginButton);
            return !isLoggedOut;
        } catch (error) {
            return false;
        }
    }

    async refreshSession(email, password, browser) {
        const valid = await this.isSessionValid(browser);
        if (valid) return { success: true };
        return await this.login(email, password, browser);
    }
}
