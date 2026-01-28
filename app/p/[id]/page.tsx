import { getPaste, incrementView, deletePaste, getNow } from '@/lib/storage';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';

export default async function PastePage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const { data: paste } = await getPaste(id);

    if (!paste) {
        notFound();
    }

    const headersList = await headers();
    const now = getNow(headersList);

    // Check expiry
    if (paste.expires_at && new Date(paste.expires_at).getTime() < now) {
        await deletePaste(id);
        notFound();
    }

    // Handle view counting
    const newViewCount = await incrementView(id);

    if (paste.max_views !== null) {
        if (newViewCount > paste.max_views) {
            notFound();
        }
    }

    // Calculate remaining steps for display
    const remaining = paste.max_views !== null
        ? Math.max(0, paste.max_views - newViewCount)
        : null;

    return (
        <main className="min-h-screen p-8 bg-gray-50 flex flex-col items-center">
            <div className="w-full max-w-4xl">
                <div className="mb-6 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-gray-800">📋 Pastebin-Lite</h1>
                    <a
                        href="/"
                        className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
                    >
                        Create New
                    </a>
                </div>

                <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                    <div className="bg-gray-50 px-6 py-3 border-b border-gray-200 flex justify-between items-center text-xs text-gray-500 uppercase font-semibold tracking-wider">
                        <span>Raw Content</span>
                        <span>{new Date(paste.created_at).toLocaleString()}</span>
                    </div>
                    <div className="p-6 overflow-x-auto">
                        <pre className="font-mono text-sm leading-relaxed whitespace-pre-wrap break-all text-gray-800">
                            {paste.content}
                        </pre>
                    </div>
                    <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 text-sm text-gray-600 flex flex-wrap gap-6">
                        <div className="flex items-center gap-2">
                            <span>👁️ Views:</span>
                            <span className="font-mono font-medium text-gray-900">
                                {newViewCount} {paste.max_views ? `/ ${paste.max_views}` : ''}
                            </span>
                        </div>
                        {paste.expires_at && (
                            <div className="flex items-center gap-2">
                                <span>⏳ Expires:</span>
                                <span className="font-mono font-medium text-gray-900">
                                    {new Date(paste.expires_at).toLocaleString()}
                                </span>
                            </div>
                        )}
                        {remaining !== null && (
                            <div className="flex items-center gap-2">
                                <span>📉 Remaining Views:</span>
                                <span className="font-mono font-medium text-gray-900">
                                    {remaining}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}
