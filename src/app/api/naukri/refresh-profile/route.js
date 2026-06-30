import { NextResponse } from 'next/server';
import { NaukriBrowser } from '@/lib/naukri/browser';
import { NaukriAuth } from '@/lib/naukri/auth';
import { NaukriApply } from '@/lib/naukri/apply';
import fs from 'fs/promises';

export async function POST(req) {
    let browser;
    try {
        const body = await req.json();
        const { resumePath } = body;

        if (!resumePath) {
            return NextResponse.json({ error: 'resumePath is required' }, { status: 400 });
        }

        try {
            await fs.access(resumePath);
        } catch (e) {
            return NextResponse.json({ error: 'Resume file not found at provided path' }, { status: 400 });
        }

        browser = new NaukriBrowser();
        await browser.launch();

        const auth = new NaukriAuth();
        if (!(await auth.isSessionValid(browser))) {
            await browser.close();
            return NextResponse.json({ error: 'Session invalid' }, { status: 401 });
        }

        const applier = new NaukriApply();
        const result = await applier.uploadResume(resumePath, browser);

        await browser.close();

        if (!result.success) {
            return NextResponse.json(result, { status: 400 });
        }

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error('Naukri refresh profile error:', error);
        if (browser) await browser.close();
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
