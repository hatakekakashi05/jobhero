import { NextResponse } from 'next/server';
import { NaukriBrowser } from '@/lib/naukri/browser';
import { NaukriAuth } from '@/lib/naukri/auth';

export async function POST(req) {
    let browser;
    try {
        const body = await req.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
        }

        browser = new NaukriBrowser();
        await browser.launch();

        const auth = new NaukriAuth();
        const result = await auth.login(email, password, browser);

        if (!result.success) {
            await browser.close();
            return NextResponse.json(result, { status: 401 });
        }

        await browser.close();
        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error('Naukri login error:', error);
        if (browser) await browser.close();
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
