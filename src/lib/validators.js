import { MAX_FILE_SIZE, MIN_JD_LENGTH, MAX_JD_LENGTH } from './constants';

export function validateFileType(buffer, fileName) {
    if (!buffer || !fileName) return { valid: false, type: null, error: 'Invalid input' };
    const extension = fileName.split('.').pop().toLowerCase();
    const isPDF = buffer.length > 4 && buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46; // %PDF
    const isDOCX = buffer.length > 4 && buffer[0] === 0x50 && buffer[1] === 0x4B; // PK
    
    if (extension === 'pdf' && isPDF) {
        return { valid: true, type: 'pdf', error: null };
    } else if (extension === 'docx' && isDOCX) {
        return { valid: true, type: 'docx', error: null };
    } else if (extension === 'txt') {
        return { valid: true, type: 'txt', error: null };
    }
    return { valid: false, type: null, error: 'Invalid file type. Only PDF, DOCX, and TXT are supported.' };
}

export function validateFileSize(size, maxSize = MAX_FILE_SIZE) {
    if (size > maxSize) return { valid: false, error: `File size exceeds limit of ${maxSize / (1024 * 1024)}MB` };
    return { valid: true, error: null };
}

export function validateJDLength(text) {
    if (!text || typeof text !== 'string') return { valid: false, error: 'Invalid text' };
    const len = text.trim().length;
    if (len < MIN_JD_LENGTH) return { valid: false, error: `Job description too short (min ${MIN_JD_LENGTH} characters)` };
    if (len > MAX_JD_LENGTH) return { valid: false, error: `Job description too long (max ${MAX_JD_LENGTH} characters)` };
    return { valid: true, error: null };
}

export function sanitizeText(text) {
    if (!text || typeof text !== 'string') return '';
    return text.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim();
}

export function validateApiKey(key) {
    if (!key || typeof key !== 'string') return { valid: false, error: 'API key is required' };
    if (key.length < 20) return { valid: false, error: 'API key format invalid' };
    return { valid: true, error: null };
}
