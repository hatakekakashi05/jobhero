import { NextResponse } from 'next/server';
import { parseResume } from '@/lib/resumeParser';
import { validateFileType, validateFileSize } from '@/lib/validators';

export async function POST(req) {
    try {
        const formData = await req.formData();
        const file = formData.get('file');

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        
        const sizeValidation = validateFileSize(buffer.length);
        if (!sizeValidation.valid) {
            return NextResponse.json({ error: sizeValidation.error }, { status: 413 });
        }

        const typeValidation = validateFileType(buffer, file.name);
        if (!typeValidation.valid) {
            return NextResponse.json({ error: typeValidation.error }, { status: 400 });
        }

        const result = await parseResume(buffer, typeValidation.type);

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error('Parse resume error:', error);
        return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
    }
}
