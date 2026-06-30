import { NextResponse } from 'next/server';
import { answerScreeningQuestions } from '@/lib/gemini';
import { validateApiKey, sanitizeText } from '@/lib/validators';

export async function POST(req) {
    try {
        const body = await req.json();
        const { questions, resumeText, jdText } = body;

        const apiKey = req.headers.get('X-Gemini-Key') || process.env.GEMINI_API_KEY;
        if (!validateApiKey(apiKey).valid) {
            return NextResponse.json({ error: 'Invalid or missing API Key' }, { status: 401 });
        }

        if (!questions || !Array.isArray(questions) || !resumeText || !jdText) {
            return NextResponse.json({ error: 'questions array, resumeText, and jdText are required' }, { status: 400 });
        }

        const cleanResume = sanitizeText(resumeText);
        const cleanJD = sanitizeText(jdText);

        const result = await answerScreeningQuestions(questions, cleanResume, cleanJD, apiKey);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error('Answer questions error:', error);
        let status = 500;
        if (error.message.includes('invalid_key')) status = 401;
        if (error.message.includes('rate_limit')) status = 429;
        
        return NextResponse.json({ error: error.message }, { status });
    }
}
