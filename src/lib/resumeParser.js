const pdfParse = require('pdf-parse');
import mammoth from 'mammoth';

export async function parseResume(buffer, fileType) {
    let rawText = '';
    try {
        if (!buffer || buffer.length === 0) {
            throw new Error('Empty file buffer provided');
        }
        if (fileType === 'pdf') {
            rawText = await parsePDF(buffer);
        } else if (fileType === 'docx') {
            rawText = await parseDOCX(buffer);
        } else if (fileType === 'txt') {
            rawText = await parseTXT(buffer);
        } else {
            throw new Error('Unsupported file type for parsing');
        }

        if (rawText.trim().length < 50) {
            throw new Error('Parsed text is too short. It might be a scanned PDF or corrupted file.');
        }

        const sections = detectSections(rawText);
        const metadata = generateMetadata(rawText, sections);

        return { rawText, sections, metadata };
    } catch (error) {
        console.error('Error parsing resume:', error);
        throw new Error(`Failed to parse resume: ${error.message}`);
    }
}

async function parsePDF(buffer) {
    try {
        const data = await pdfParse(buffer);
        return data.text;
    } catch (error) {
        throw new Error('PDF parsing failed. The file might be corrupted.');
    }
}

async function parseDOCX(buffer) {
    try {
        const result = await mammoth.extractRawText({ buffer });
        return result.value;
    } catch (error) {
        throw new Error('DOCX parsing failed. The file might be corrupted.');
    }
}

async function parseTXT(buffer) {
    try {
        const text = buffer.toString('utf-8');
        if (text.includes('\uFFFD')) {
            throw new Error('Text file contains invalid encoding characters');
        }
        return text;
    } catch (error) {
        throw new Error(`TXT parsing failed: ${error.message}`);
    }
}

function detectSections(text) {
    const sections = {
        summary: '',
        experience: '',
        education: '',
        skills: '',
        projects: '',
        certifications: '',
        achievements: ''
    };

    const headerRegex = /(?:\b|\n)(summary|objective|profile|experience|work history|employment history|education|academic|skills|technical skills|projects|portfolio|certifications|achievements|awards)(?:\s*:|\n)/gi;
    
    let match;
    const foundHeaders = [];
    while ((match = headerRegex.exec(text)) !== null) {
        foundHeaders.push({
            name: match[1].toLowerCase(),
            index: match.index,
            end: match.index + match[0].length
        });
    }

    const sectionMap = {
        'summary': 'summary', 'objective': 'summary', 'profile': 'summary',
        'experience': 'experience', 'work history': 'experience', 'employment history': 'experience',
        'education': 'education', 'academic': 'education',
        'skills': 'skills', 'technical skills': 'skills',
        'projects': 'projects', 'portfolio': 'projects',
        'certifications': 'certifications',
        'achievements': 'achievements', 'awards': 'achievements'
    };

    for (let i = 0; i < foundHeaders.length; i++) {
        const currentHeader = foundHeaders[i];
        const nextHeader = foundHeaders[i + 1];
        const sectionContent = text.substring(
            currentHeader.end,
            nextHeader ? nextHeader.index : text.length
        ).trim();

        const mappedSection = sectionMap[currentHeader.name];
        if (mappedSection) {
            sections[mappedSection] += (sections[mappedSection] ? '\n' : '') + sectionContent;
        }
    }

    return sections;
}

function generateMetadata(text, sections) {
    const wordCount = text.split(/\s+/).filter(word => word.length > 0).length;
    const detectedSections = Object.keys(sections).filter(key => sections[key].length > 0);
    const allSections = ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'achievements'];
    const missingSections = allSections.filter(key => sections[key].length === 0);
    
    const warnings = [];
    if (wordCount < 100) warnings.push('Resume is very short. Might lack details.');
    if (missingSections.includes('experience')) warnings.push('No experience section detected.');
    if (missingSections.includes('education')) warnings.push('No education section detected.');

    return { wordCount, detectedSections, missingSections, warnings };
}

export function extractBetweenHeaders(text, headers) {
    let regexStr = `(?:\\b|\\n)(${headers.join('|')})(?:\\s*:|\\n)([\\s\\S]*?)(?=(?:\\b|\\n)(${headers.join('|')})(?:\\s*:|\\n)|$)`;
    const regex = new RegExp(regexStr, 'gi');
    let match;
    const result = {};
    while ((match = regex.exec(text)) !== null) {
        result[match[1].toLowerCase()] = match[2].trim();
    }
    return result;
}
