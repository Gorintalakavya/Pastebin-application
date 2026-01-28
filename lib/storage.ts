import { createClient } from '@vercel/kv';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';
import path from 'path';

export interface PasteData {
  id: string;
  content: string;
  created_at: number;
  expires_at: string | null;
  max_views: number | null;
  ttl_seconds: number | null;
  view_count?: number; // Added for local store compatibility
}

// Environment Check
const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const hasKv = !!(kvUrl && kvToken);

const kv = hasKv ? createClient({ url: kvUrl!, token: kvToken! }) : null;

const LOCAL_DB_PATH = path.join(process.cwd(), 'local_db.json');

// --- Helper for Local Store ---
async function readLocalDB(): Promise<Record<string, PasteData>> {
  try {
    const data = await fs.readFile(LOCAL_DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return {};
  }
}

async function writeLocalDB(data: Record<string, PasteData>) {
  await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(data, null, 2));
}
// ------------------------------

export const getNow = (headers?: Headers): number => {
  if (process.env.TEST_MODE === '1' && headers?.get('x-test-now-ms')) {
    const val = parseInt(headers.get('x-test-now-ms')!, 10);
    return isNaN(val) ? Date.now() : val;
  }
  return Date.now();
};

export const createPaste = async (
  content: string,
  ttl_seconds?: number,
  max_views?: number
): Promise<PasteData> => {
  const id = uuidv4().split('-')[0];
  const now = Date.now();
  let expires_at = null;

  if (ttl_seconds) {
    expires_at = new Date(now + ttl_seconds * 1000).toISOString();
  }

  const paste: PasteData = {
    id,
    content: content.trim(),
    created_at: now,
    expires_at,
    max_views: max_views ?? null,
    ttl_seconds: ttl_seconds ?? null,
    view_count: 0
  };

  if (kv) {
    const key = `paste:${id}`;
    const viewsKey = `paste:${id}:views`;
    const pipeline = kv.multi();

    if (ttl_seconds) {
      pipeline.set(key, paste, { ex: ttl_seconds });
      pipeline.set(viewsKey, 0, { ex: ttl_seconds });
    } else {
      pipeline.set(key, paste);
      pipeline.set(viewsKey, 0);
    }
    await pipeline.exec();
  } else {
    // Local Fallback
    const db = await readLocalDB();
    db[id] = paste;
    await writeLocalDB(db);
  }

  return paste;
};

export const getPaste = async (id: string): Promise<{ data: PasteData | null; views: number }> => {
  if (kv) {
    const key = `paste:${id}`;
    const viewsKey = `paste:${id}:views`;

    const [data, views] = await Promise.all([
      kv.get<PasteData>(key),
      kv.get<number>(viewsKey)
    ]);
    return { data, views: views ?? 0 };
  } else {
    // Local Fallback
    const db = await readLocalDB();
    const paste = db[id];

    // Check expiry logic for local db specific cleanup
    if (paste && paste.expires_at && new Date(paste.expires_at).getTime() < Date.now()) {
      delete db[id];
      await writeLocalDB(db);
      return { data: null, views: 0 };
    }

    if (!paste) return { data: null, views: 0 };
    return { data: paste, views: paste.view_count || 0 };
  }
};

export const incrementView = async (id: string): Promise<number> => {
  if (kv) {
    return await kv.incr(`paste:${id}:views`);
  } else {
    // Local Fallback
    const db = await readLocalDB();
    if (db[id]) {
      db[id].view_count = (db[id].view_count || 0) + 1;
      await writeLocalDB(db);
      return db[id].view_count!;
    }
    return 0;
  }
};

export const deletePaste = async (id: string): Promise<void> => {
  if (kv) {
    await kv.del(`paste:${id}`);
    await kv.del(`paste:${id}:views`);
  } else {
    // Local Fallback
    const db = await readLocalDB();
    if (db[id]) {
      delete db[id];
      await writeLocalDB(db);
    }
  }
};
