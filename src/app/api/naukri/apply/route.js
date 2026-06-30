import { NextResponse } from 'next/server';
import { NaukriBrowser } from '@/lib/naukri/browser';
import { NaukriAuth } from '@/lib/naukri/auth';
import { NaukriApply } from '@/lib/naukri/apply';
import { generateResumeDOCX } from '@/lib/documentGenerator';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

export async function POST(req) {
    let browser;
    let tempPath;
    try {
        const body = await req.json();
        const { jobUrl, tailoredResumeText, screeningAnswers } = body;

        if (!jobUrl || !tailoredResumeText) {
            return NextResponse.json({ error: 'jobUrl and tailoredResumeText are required' }, { status: 400 });
        }

        const docxBuffer = await generateResumeDOCX(tailoredResumeText);
        const tempDir = path.join(process.cwd(), 'data', 'temp');
        await fs.mkdir(tempDir, { recursive: true });
        tempPath = path.join(tempDir, `resume_${crypto.randomBytes(8).toString('hex')}.docx`);
        await fs.writeFile(tempPath, docxBuffer);

        browser = new NaukriBrowser();
        await browser.launch();

        const auth = new NaukriAuth();
        if (!(await auth.isSessionValid(browser))) {
            await browser.close();
            return NextResponse.json({ error: 'Session invalid' }, { status: 401 });
        }

        const applier = new NaukriApply();
        const result = await applier.apply(jobUrl, tempPath, screeningAnswers, browser);

        await browser.close();
        if (tempPath) await fs.unlink(tempPath).catch(console.error);

        if (!result.success) {
            return NextResponse.json(result, { status: 400 });
        }
        return NextResponse.json(result, { status: 200 });

    } catch (error) {
        console.error('Naukri apply error:', error);
        if (browser) await browser.close();
        if (tempPath) await fs.unlink(tempPath).catch(console.error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
