import { NextResponse } from 'next/server';
import { NaukriBrowser } from '@/lib/naukri/browser';
import { NaukriAuth } from '@/lib/naukri/auth';
import { NaukriSearch } from '@/lib/naukri/search';

export async function POST(req) {
    let browser;
    try {
        const body = await req.json();
        const { query, location, experience } = body;

        if (!query) {
            return NextResponse.json({ error: 'Search query is required' }, { status: 400 });
        }

        browser = new NaukriBrowser();
        await browser.launch();

        const auth = new NaukriAuth();
        const isValid = await auth.isSessionValid(browser);
        if (!isValid) {
            await browser.close();
            return NextResponse.json({ error: 'Session expired or invalid. Please login again.' }, { status: 401 });
        }

        const search = new NaukriSearch();
        const jobs = await search.searchJobs(query, { location, experience }, browser);

        await browser.close();
        return NextResponse.json({ jobs }, { status: 200 });
    } catch (error) {
        console.error('Naukri search error:', error);
        if (browser) await browser.close();
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
