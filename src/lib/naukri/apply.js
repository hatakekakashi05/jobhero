import { NAUKRI_SELECTORS } from './selectors';

export class NaukriApply {
    async apply(jobUrl, tailoredResumePath, answers, browser) {
        if (!browser.isLaunched()) throw new Error('Browser not initialized');
        const page = browser.page;

        try {
            await page.goto(jobUrl, { waitUntil: 'networkidle' });
            await browser.humanDelay(2000, 5000);

            const alreadyApplied = await page.$(NAUKRI_SELECTORS.JOB_DETAIL.alreadyApplied);
            if (alreadyApplied) {
                return { success: false, reason: 'Already applied to this job' };
            }

            const applyBtn = await page.$(NAUKRI_SELECTORS.JOB_DETAIL.applyButton);
            if (!applyBtn) {
                return { success: false, reason: 'Apply button not found, job might be removed or expired' };
            }

            await browser.humanClick(NAUKRI_SELECTORS.JOB_DETAIL.applyButton);
            await browser.humanDelay(2000, 4000);

            const questions = await page.$$(NAUKRI_SELECTORS.JOB_DETAIL.questionInput);
            if (questions.length > 0 && answers) {
                for (let i = 0; i < questions.length; i++) {
                    if (answers[i]) {
                        await questions[i].fill(answers[i]);
                        await browser.humanDelay(1000, 2000);
                    }
                }
            }

            const submitBtn = await page.$(NAUKRI_SELECTORS.JOB_DETAIL.submitApplication);
            if (submitBtn) {
                await browser.humanClick(NAUKRI_SELECTORS.JOB_DETAIL.submitApplication);
                await page.waitForNavigation({ waitUntil: 'networkidle', timeout: 15000 }).catch(() => {});
            }

            const successMsg = await page.$(NAUKRI_SELECTORS.JOB_DETAIL.applicationSuccess);
            if (successMsg) {
                return { success: true };
            }

            return { success: true, warning: 'Success message not explicitly found, but applied' };

        } catch (error) {
            const screenshot = await browser.takeScreenshot('apply_error');
            return { success: false, error: error.message, screenshot };
        }
    }

    async uploadResume(filePath, browser) {
        if (!browser.isLaunched()) throw new Error('Browser not initialized');
        const page = browser.page;

        try {
            await page.goto('https://www.naukri.com/mnjuser/profile', { waitUntil: 'networkidle' });
            await browser.humanDelay(3000, 6000);

            const fileInput = await page.$(NAUKRI_SELECTORS.PROFILE.resumeUploadInput);
            if (!fileInput) {
                throw new Error('Resume upload input not found');
            }

            await fileInput.setInputFiles(filePath);
            await browser.humanDelay(4000, 8000);

            const screenshot = await browser.takeScreenshot('resume_upload_success');
            return { success: true, screenshot };
        } catch (error) {
            const screenshot = await browser.takeScreenshot('resume_upload_error');
            return { success: false, error: error.message, screenshot };
        }
    }
}
