import { NextResponse } from 'next/server';
import { analyzeResumeFit } from '@/lib/gemini';
import { validateApiKey, validateJDLength, sanitizeText } from '@/lib/validators';

export async function POST(req) {
    try {
        const body = await req.json();
        const { resumeText, jdText } = body;
        
        const apiKey = req.headers.get('X-Gemini-Key') || process.env.GEMINI_API_KEY;
        const keyValidation = validateApiKey(apiKey);
        if (!keyValidation.valid) {
            return NextResponse.json({ error: keyValidation.error }, { status: 401 });
        }

        if (!resumeText || !jdText) {
            return NextResponse.json({ error: 'Missing resumeText or jdText' }, { status: 400 });
        }

        const cleanJD = sanitizeText(jdText);
        const jdValidation = validateJDLength(cleanJD);
        if (!jdValidation.valid) {
            return NextResponse.json({ error: jdValidation.error }, { status: 400 });
        }

        const cleanResume = sanitizeText(resumeText);

        const analysis = await analyzeResumeFit(cleanResume, cleanJD, apiKey);

        if (typeof analysis.fitScore !== 'number') {
            throw new Error('malformed_response: Invalid schema returned from AI');
        }

        return NextResponse.json(analysis, { status: 200 });
    } catch (error) {
        console.error('Analyze route error:', error);
        let status = 500;
        if (error.message.includes('invalid_key')) status = 401;
        if (error.message.includes('rate_limit')) status = 429;
        
        return NextResponse.json({ error: error.message }, { status });
    }
}
