import { GoogleGenerativeAI } from '@google/generative-ai';

const DEFAULT_API_KEY = process.env.GEMINI_API_KEY;

export function createGeminiClient(apiKey) {
    const key = apiKey || DEFAULT_API_KEY;
    if (!key) throw new Error('invalid_key: Gemini API key is missing');
    return new GoogleGenerativeAI(key);
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function retryWithBackoff(fn, retries = 3, baseDelay = 1000) {
    for (let i = 0; i < retries; i++) {
        try {
            return await fn();
        } catch (error) {
            if (i === retries - 1) throw error;
            const status = error.status || error.code;
            if (status === 429 || status === 500 || status === 503) {
                await sleep(baseDelay * Math.pow(2, i));
            } else {
                throw error;
            }
        }
    }
}

function categorizeError(error) {
    const message = error.message.toLowerCase();
    if (message.includes('api key') || message.includes('unauthorized') || error.status === 401) {
        return new Error(`invalid_key: ${error.message}`);
    }
    if (message.includes('rate limit') || error.status === 429) {
        return new Error(`rate_limit: ${error.message}`);
    }
    if (message.includes('fetch failed') || message.includes('network') || message.includes('econnrefused')) {
        return new Error(`network: ${error.message}`);
    }
    if (message.includes('timeout') || error.name === 'AbortError') {
        return new Error(`timeout: ${error.message}`);
    }
    if (message.includes('content filtered') || message.includes('safety')) {
        return new Error(`content_filtered: ${error.message}`);
    }
    if (message.includes('json') || message.includes('parse')) {
        return new Error(`malformed_response: ${error.message}`);
    }
    return new Error(`unknown: ${error.message}`);
}

async function generateContentWithTimeout(model, prompt, temperature) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout
    try {
        const result = await model.generateContent({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
                temperature,
                responseMimeType: 'application/json'
            }
        }, { signal: controller.signal });
        clearTimeout(timeoutId);
        
        const responseText = result.response.text();
        return JSON.parse(responseText);
    } catch (error) {
        clearTimeout(timeoutId);
        throw categorizeError(error);
    }
}

export async function analyzeResumeFit(resumeText, jdText, apiKey) {
    const genAI = createGeminiClient(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `
Analyze the fit between the following resume and job description. Provide a structured JSON output.
Target roles context: Software Engineer, Product Manager.

Resume:
<resume>
${resumeText}
</resume>

Job Description:
<jd>
${jdText}
</jd>

Return a JSON object with this exact structure:
{
    "fitScore": <number 0-100>,
    "skillsMatch": { "matched": [""], "missing": [""], "partial": [""] },
    "experienceMatch": { "score": <number 0-100>, "feedback": "" },
    "keywordAnalysis": { "covered": [""], "missing": [""], "recommended": [""] },
    "suggestions": [{ "category": "", "priority": "high/medium/low", "suggestion": "" }],
    "summary": ""
}
`;
    return await retryWithBackoff(() => generateContentWithTimeout(model, prompt, 0.3));
}

export async function tailorResume(resumeText, jdText, analysis, apiKey) {
    const genAI = createGeminiClient(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `
Rewrite the following resume to better fit the job description naturally, using the provided analysis.
DO NOT fabricate experience, only rephrase existing experience to highlight relevance.
Target roles context: Software Engineer, Product Manager.

Resume:
<resume>
${resumeText}
</resume>

Job Description:
<jd>
${jdText}
</jd>

Analysis:
<analysis>
${JSON.stringify(analysis)}
</analysis>

Return a JSON object with this exact structure:
{
    "tailoredText": "<full rewritten resume text>",
    "sections": { "summary": "", "experience": "", "education": "", "skills": "" },
    "changes": [{ "type": "addition/modification/deletion", "original": "", "modified": "", "reason": "" }]
}
`;
    return await retryWithBackoff(() => generateContentWithTimeout(model, prompt, 0.7));
}

export async function generateCoverLetter(resumeText, jdText, company, role, apiKey) {
    const genAI = createGeminiClient(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `
Generate a personalized cover letter for the following role and company, based on the candidate's resume and job description.
Target roles context: Software Engineer, Product Manager.

Company: ${company}
Role: ${role}

Resume:
<resume>
${resumeText}
</resume>

Job Description:
<jd>
${jdText}
</jd>

Return a JSON object with this exact structure:
{
    "coverLetter": "<full text of the cover letter>"
}
`;
    const result = await retryWithBackoff(() => generateContentWithTimeout(model, prompt, 0.7));
    return result.coverLetter;
}

export async function answerScreeningQuestions(questions, resumeText, jdText, apiKey) {
    const genAI = createGeminiClient(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `
Answer the following screening questions based ONLY on the candidate's resume. 
DO NOT fabricate information. If an answer cannot be deduced, state that it's not available in the resume but provide a polite response or ask for clarification if appropriate for an application form.

Questions:
<questions>
${JSON.stringify(questions)}
</questions>

Resume:
<resume>
${resumeText}
</resume>

Job Description:
<jd>
${jdText}
</jd>

Return a JSON object with this exact structure:
{
    "answers": [
        { "question": "", "answer": "", "fabricated": false }
    ]
}
`;
    return await retryWithBackoff(() => generateContentWithTimeout(model, prompt, 0.3));
}
