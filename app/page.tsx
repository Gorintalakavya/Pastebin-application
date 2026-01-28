'use client';

import React, { useState } from 'react';


export default function Home() {
  const [content, setContent] = useState('');
  const [ttlSeconds, setTtlSeconds] = useState('');
  const [maxViews, setMaxViews] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdData, setCreatedData] = useState<{ id: string, url: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setCreatedData(null);

    const payload: { content: string; ttl_seconds?: number; max_views?: number } = { content: content.trim() };
    if (ttlSeconds) payload.ttl_seconds = parseInt(ttlSeconds);
    if (maxViews) payload.max_views = parseInt(maxViews);

    try {
      const res = await fetch('/api/pastes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to create paste');

      setCreatedData(data);
      setContent('');
      setTtlSeconds('');
      setMaxViews('');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (createdData?.url) {
      navigator.clipboard.writeText(createdData.url);
      alert('Copied to clipboard!');
    }
  };

  return (
    <main className="min-h-screen p-8 md:p-24 max-w-4xl mx-auto flex flex-col items-center">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex mb-12">
        <p className="fixed left-0 top-0 flex w-full justify-center border-b border-gray-300 bg-gradient-to-b from-zinc-200 pb-6 pt-8 backdrop-blur-2xl dark:border-neutral-800 dark:bg-zinc-800/30 dark:from-inherit lg:static lg:w-auto  lg:rounded-xl lg:border lg:bg-gray-200 lg:p-4 lg:dark:bg-zinc-800/30">
          Pastebin-Lite
        </p>
      </div>

      <div className="w-full bg-white/50 p-8 rounded-2xl shadow-xl backdrop-blur-sm border border-gray-100">
        <h1 className="text-3xl font-bold mb-8 text-gray-800 text-center">Create New Paste</h1>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6 border border-red-200">
            {error}
          </div>
        )}

        {createdData ? (
          <div className="bg-green-50 p-6 rounded-xl border border-green-200 mb-6 text-center">
            <h3 className="text-xl font-semibold text-green-800 mb-4">Paste Created!</h3>
            <div className="flex items-center gap-2 mb-4">
              <input
                readOnly
                value={createdData.url}
                className="w-full p-3 rounded-lg border border-green-300 bg-white font-mono text-sm"
              />
              <button
                onClick={copyToClipboard}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Copy
              </button>
            </div>
            <a
              href={createdData.url}
              target="_blank"
              className="text-green-700 hover:underline font-medium"
            >
              Open Paste &rarr;
            </a>
            <button
              onClick={() => setCreatedData(null)}
              className="block mx-auto mt-6 text-sm text-gray-500 hover:text-gray-700"
            >
              Create another
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={8}
                className="w-full p-4 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-mono"
                placeholder="Paste your text here..."
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">TTL (Seconds)</label>
                <input
                  type="number"
                  value={ttlSeconds}
                  onChange={(e) => setTtlSeconds(e.target.value)}
                  className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Optional (e.g. 60)"
                  min="1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Max Views</label>
                <input
                  type="number"
                  value={maxViews}
                  onChange={(e) => setMaxViews(e.target.value)}
                  className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Optional (e.g. 5)"
                  min="1"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !content}
              className={`w-full py-4 px-6 rounded-xl text-white font-bold text-lg shadow-lg transform transition-all hover:-translate-y-0.5
                ${loading || !content ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-xl'}`}
            >
              {loading ? 'Creating...' : 'Create Paste'}
            </button>
          </form>
        )}
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-center text-sm text-gray-600">
        <div className="p-4 bg-white/30 rounded-lg">
          <span className="text-2xl mb-2 block">⏱️</span>
          Set optional expiry time
        </div>
        <div className="p-4 bg-white/30 rounded-lg">
          <span className="text-2xl mb-2 block">👀</span>
          Limit maximum views
        </div>
        <div className="p-4 bg-white/30 rounded-lg">
          <span className="text-2xl mb-2 block">🛡️</span>
          Secure & Private
        </div>
      </div>
    </main>
  );
}
