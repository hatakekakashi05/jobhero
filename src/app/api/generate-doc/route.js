import { NextResponse } from 'next/server';
import { generateResumeDOCX, generateCoverLetterDOCX } from '@/lib/documentGenerator';

export async function POST(req) {
    try {
        const body = await req.json();
        const { content, type, applicantName } = body;

        if (!content || !type) {
            return NextResponse.json({ error: 'Content and type are required' }, { status: 400 });
        }

        let buffer;
        let filename;
        if (type === 'resume') {
            buffer = await generateResumeDOCX(content);
            filename = 'Tailored_Resume.docx';
        } else if (type === 'coverLetter') {
            buffer = await generateCoverLetterDOCX(content, applicantName);
            filename = 'Cover_Letter.docx';
        } else {
            return NextResponse.json({ error: 'Invalid document type' }, { status: 400 });
        }

        if (buffer.length > 300 * 1024) {
            console.warn(`Generated document exceeds 300KB (Size: ${buffer.length} bytes)`);
        }

        return new NextResponse(buffer, {
            status: 200,
            headers: {
                'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                'Content-Disposition': `attachment; filename="${filename}"`
            }
        });
    } catch (error) {
        console.error('Doc generation error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
