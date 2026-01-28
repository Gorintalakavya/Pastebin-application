import { NextRequest, NextResponse } from 'next/server';
import { getPaste, incrementView, deletePaste, getNow } from '@/lib/storage';

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const { data: paste } = await getPaste(id);

        if (!paste) {
            return NextResponse.json({ error: 'Paste not found' }, { status: 404 });
        }

        const now = getNow(req.headers);

        // Check expiry
        if (paste.expires_at && new Date(paste.expires_at).getTime() < now) {
            await deletePaste(id);
            return NextResponse.json({ error: 'Paste expired' }, { status: 404 });
        }

        // Handle view counting
        // We increment first to handle race conditions safely
        const newViewCount = await incrementView(id);

        if (paste.max_views !== null) {
            if (newViewCount > paste.max_views) {
                // View limit exceeded
                // Note: We don't necessarily delete the paste here, but we deny access.
                // Requirements say "Unavailable cases... View limit exceeded... must return 404"
                return NextResponse.json({ error: 'Paste view limit exceeded' }, { status: 404 });
            }
        }

        // If we are here, access matches constraints.
        // Calculate remaining views
        let remaining_views = null;
        if (paste.max_views !== null) {
            remaining_views = Math.max(0, paste.max_views - newViewCount);
        }

        return NextResponse.json({
            content: paste.content,
            remaining_views,
            expires_at: paste.expires_at
        });

    } catch (error) {
        console.error('Error fetching paste:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
