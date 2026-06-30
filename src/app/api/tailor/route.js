import { NextResponse } from 'next/server';
import { tailorResume, generateCoverLetter } from '@/lib/gemini';
import { validateApiKey, sanitizeText } from '@/lib/validators';

export async function POST(req) {
    try {
        const body = await req.json();
        const { resumeText, jdText, analysis, company, role } = body;
        
        const apiKey = req.headers.get('X-Gemini-Key') || process.env.GEMINI_API_KEY;
        if (!validateApiKey(apiKey).valid) {
            return NextResponse.json({ error: 'Invalid or missing API Key' }, { status: 401 });
        }

        if (!resumeText || !jdText || !analysis || !company || !role) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const cleanResume = sanitizeText(resumeText);
        const cleanJD = sanitizeText(jdText);

        const [tailoredResult, coverLetter] = await Promise.all([
            tailorResume(cleanResume, cleanJD, analysis, apiKey),
            generateCoverLetter(cleanResume, cleanJD, sanitizeText(company), sanitizeText(role), apiKey)
        ]);

        return NextResponse.json({
            tailoredResume: tailoredResult,
            coverLetter
        }, { status: 200 });
    } catch (error) {
        console.error('Tailor route error:', error);
        let status = 500;
        if (error.message.includes('invalid_key')) status = 401;
        if (error.message.includes('rate_limit')) status = 429;
        
        return NextResponse.json({ error: error.message }, { status });
    }
}
