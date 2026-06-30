import { NAUKRI_SELECTORS } from './selectors';

export class NaukriSearch {
    async searchJobs(query, filters, browser) {
        if (!browser.isLaunched()) throw new Error('Browser not initialized');
        const page = browser.page;
        
        try {
            await page.goto('https://www.naukri.com/', { waitUntil: 'networkidle' });
            await browser.humanDelay(2000, 4000);

            if (query) {
                await browser.humanType(NAUKRI_SELECTORS.SEARCH.searchInput, query);
            }
            if (filters?.location) {
                await browser.humanType(NAUKRI_SELECTORS.SEARCH.locationInput, filters.location);
            }
            
            await browser.humanClick(NAUKRI_SELECTORS.SEARCH.searchButton);
            await page.waitForNavigation({ waitUntil: 'networkidle' });
            await browser.humanDelay(2000, 5000);

            const jobs = await this.extractJobCards(page);
            return jobs;
        } catch (error) {
            const screenshot = await browser.takeScreenshot('search_error');
            throw new Error(`Search failed: ${error.message} - Screenshot saved at ${screenshot}`);
        }
    }

    async extractJobCards(page) {
        const cards = await page.$$(NAUKRI_SELECTORS.SEARCH.jobCards);
        const results = [];

        for (const card of cards) {
            try {
                const titleEl = await card.$(NAUKRI_SELECTORS.SEARCH.jobTitle);
                const companyEl = await card.$(NAUKRI_SELECTORS.SEARCH.companyName);
                const locEl = await card.$(NAUKRI_SELECTORS.SEARCH.location);
                const salEl = await card.$(NAUKRI_SELECTORS.SEARCH.salary);
                const expEl = await card.$(NAUKRI_SELECTORS.SEARCH.experience);
                
                const title = titleEl ? await titleEl.textContent() : '';
                const company = companyEl ? await companyEl.textContent() : '';
                const location = locEl ? await locEl.textContent() : '';
                const salary = salEl ? await salEl.textContent() : '';
                const experience = expEl ? await expEl.textContent() : '';
                const url = titleEl ? await titleEl.getAttribute('href') : '';
                
                const hasQuickApply = false; 
                
                results.push({
                    title: title.trim(),
                    company: company.trim(),
                    location: location.trim(),
                    salary: salary.trim(),
                    experience: experience.trim(),
                    url,
                    postedDate: new Date().toISOString(), 
                    hasQuickApply
                });
            } catch (e) {
                console.warn('Failed to extract a job card', e);
            }
        }
        return results;
    }

    async getJobDetails(jobUrl, browser) {
        if (!browser.isLaunched()) throw new Error('Browser not initialized');
        const page = browser.page;
        try {
            await page.goto(jobUrl, { waitUntil: 'networkidle' });
            await browser.humanDelay(2000, 4000);

            const descEl = await page.$(NAUKRI_SELECTORS.JOB_DETAIL.jobDescriptionFull);
            const compEl = await page.$(NAUKRI_SELECTORS.JOB_DETAIL.companyInfo);
            const skillsEls = await page.$$(NAUKRI_SELECTORS.JOB_DETAIL.keySkills);
            
            const alreadyApplied = await page.$(NAUKRI_SELECTORS.JOB_DETAIL.alreadyApplied) !== null;

            const jobDescription = descEl ? await descEl.textContent() : '';
            const companyInfo = compEl ? await compEl.textContent() : '';
            
            const keySkills = [];
            for (const el of skillsEls) {
                keySkills.push(await el.textContent());
            }

            return {
                jobDescription: jobDescription.trim(),
                companyInfo: companyInfo.trim(),
                keySkills: keySkills.map(s => s.trim()),
                alreadyApplied
            };
        } catch (error) {
            throw new Error(`Failed to get job details: ${error.message}`);
        }
    }
}
