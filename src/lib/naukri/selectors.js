export const SELECTOR_VERSION = '1.0.0';
export const SELECTOR_LAST_VERIFIED = new Date().toISOString();

export const NAUKRI_SELECTORS = {
    LOGIN: {
        emailInput: 'input[placeholder="Enter your active Email ID / Username"]',
        passwordInput: 'input[placeholder="Enter your password"]',
        loginButton: 'button[type="submit"], button:has-text("Login")',
        errorMessage: '.err-msg, .server-err',
        captchaContainer: '#captchaContainer, .captcha-wrapper',
        otpInput: 'input[name="otp"]',
        otpSubmit: 'button:has-text("Submit")'
    },
    SEARCH: {
        searchInput: 'input[placeholder*="skills"], input.suggestor-input',
        locationInput: 'input[placeholder*="location"]',
        experienceDropdown: '.experience-dropdown',
        searchButton: 'button:has-text("Search"), .qsbSubmit',
        jobCards: '.jobTuple, .srp-jobtuple-wrapper',
        jobTitle: '.title, .job-title',
        companyName: '.companyName, .comp-dtls-wrap a',
        experience: '.experience, .exp-wrap',
        salary: '.salary, .sal-wrap',
        location: '.location, .loc-wrap',
        jobDescription: '.job-desc, .job-description',
        nextPage: 'a.fright.fs14.btn-secondary.br2',
        resultCount: '.sortAndH1Wrap .fleft'
    },
    JOB_DETAIL: {
        applyButton: 'button.apply-button, button:has-text("Apply")',
        quickApplyButton: 'button:has-text("Quick Apply")',
        jobDescriptionFull: '.dang-inner-html',
        companyInfo: '.jd-header-comp-name',
        keySkills: '.key-skill, .tagsAndSkills',
        screeningQuestions: '.chatbot-questions, .screening-qa',
        questionInput: 'input.qa-input, textarea.qa-textarea',
        submitApplication: 'button:has-text("Submit Application")',
        applicationSuccess: '.success-msg, .applied-msg',
        alreadyApplied: 'span:has-text("Already Applied"), button:disabled:has-text("Applied")'
    },
    PROFILE: {
        resumeUploadInput: 'input[type="file"][id*="resume"]',
        updateResumeButton: 'button:has-text("Update Resume")',
        profileSection: '.profile-section'
    }
};
