import { NextRequest, NextResponse } from 'next/server';
import { createPaste } from '@/lib/storage';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { content, ttl_seconds, max_views } = body;

        // Validation
        if (!content || typeof content !== 'string' || content.trim().length === 0) {
            return NextResponse.json(
                { error: 'Content is required and must be a non-empty string' },
                { status: 400 }
            );
        }

        if (ttl_seconds !== undefined) {
            if (!Number.isInteger(ttl_seconds) || ttl_seconds < 1) {
                return NextResponse.json(
                    { error: 'ttl_seconds must be an integer ≥ 1' },
                    { status: 400 }
                );
            }
        }

        if (max_views !== undefined) {
            if (!Number.isInteger(max_views) || max_views < 1) {
                return NextResponse.json(
                    { error: 'max_views must be an integer ≥ 1' },
                    { status: 400 }
                );
            }
        }

        const paste = await createPaste(content, ttl_seconds, max_views);
        const host = req.headers.get('host') || 'localhost:3000';
        const protocol = req.headers.get('x-forwarded-proto') || 'http';

        return NextResponse.json({
            id: paste.id,
            url: `${protocol}://${host}/p/${paste.id}`
        }, { status: 201 });

    } catch (error) {
        console.error('Error creating paste:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
