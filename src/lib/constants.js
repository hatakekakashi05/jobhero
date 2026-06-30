export const LIMITS = {
  MAX_RESUME_SIZE: 5 * 1024 * 1024,
  MAX_NAUKRI_RESUME_SIZE: 300 * 1024,
  MAX_JD_LENGTH: 10000,
  MIN_JD_LENGTH: 50,
  MIN_RESUME_TEXT_LENGTH: 50,
  MAX_DAILY_APPLICATIONS: 25,
  DEFAULT_DAILY_LIMIT: 15,
  GEMINI_TIMEOUT_MS: 30000,
  GEMINI_MAX_RETRIES: 3,
  NAUKRI_ACTION_DELAY_MIN: 2000,
  NAUKRI_ACTION_DELAY_MAX: 8000,
  NAUKRI_SESSION_TIMEOUT: 30 * 60 * 1000,
};

export const ACCEPTED_FORMATS = {
  MIME_TYPES: {
    'application/pdf': '.pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/msword': '.doc',
    'application/rtf': '.rtf',
    'text/plain': '.txt',
  },
  EXTENSIONS: ['.pdf', '.docx', '.doc', '.rtf', '.txt'],
};

export const GEMINI_MODELS = {
  ANALYSIS: 'gemini-2.0-flash',
  TAILORING: 'gemini-2.0-flash',
};

export const ROUTES = {
  DASHBOARD: '/',
  TAILOR: '/tailor',
  JOBS: '/jobs',
  HISTORY: '/history',
  SETTINGS: '/settings'
};

export const STATUS = {
  APPLIED: 'applied',
  PENDING: 'pending',
  FAILED: 'failed',
  QUEUED: 'queued'
};

export const MAGIC_BYTES = {
  pdf: { signature: [0x25, 0x50, 0x44, 0x46], offset: 0 },
  docx: { signature: [0x50, 0x4B], offset: 0 }
};

export const SECTION_HEADERS = {
  summary: /summary|objective|profile|about/i,
  experience: /experience|work history|employment/i,
  education: /education|academic|qualification/i,
  skills: /skills|technical skills|competencies/i,
  projects: /projects|portfolio/i,
  certifications: /certifications|certificates/i,
  achievements: /achievements|awards/i
};

export const MIN_PDF_TEXT_LENGTH = 50;
export const MAX_FILE_SIZE = 5 * 1024 * 1024;
export const MIN_JD_LENGTH = 50;
export const MAX_JD_LENGTH = 10000;
export const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.doc', '.rtf', '.txt'];
