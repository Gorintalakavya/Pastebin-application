# Pastebin-Lite

A simple, secure, and modern pastebin application built with Next.js and Vercel KV.

## 🚀 Features

- **Create Pastes**: Share text snippets easily.
- **Expiration (TTL)**: Automatically expire pastes after a set time.
- **View Limits**: Restrict how many times a paste can be viewed (Burn after reading).
- **Secure**: No script execution, safe rendering.
- **Modern UI**: Clean, responsive interface built with Tailwind CSS.

## 🛠️ Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Persistence**: [Vercel KV](https://vercel.com/docs/storage/vercel-kv) (Redis)

## 🏃‍♂️ Running Locally

To run this application locally, you need Node.js installed.

1.  **Clone the repository** (if you haven't already).
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Configure Environment**:
    Create a `.env.local` file in the root. You need Vercel KV credentials (or a local Redis instance compatible with `@vercel/kv` configuration).
    
    If using Vercel KV, link your project:
    ```bash
    npx vercel link
    npx vercel env pull .env.local
    ```
    
    Or manually set:
    ```env
    KV_URL="redis://..."
    KV_REST_API_URL="https://..."
    KV_REST_API_TOKEN="..."
    ```

    ```

    > **Dual Mode**: The application will automatically use **Local Storage** (`local_db.json`) if these environment variables are missing. This allows for zero-config local development!

4.  **Run the development server**:
    ```bash
    npm run dev
    ```
5.  **Open** [http://localhost:3000](http://localhost:3000).

## 🧪 Testing

The application supports deterministic time testing for expiry logic.
- set `TEST_MODE=1` in environment.
- Send `x-test-now-ms` header (milliseconds since epoch) to simulate current time.

## 📝 Design Decisions

- **Next.js App Router**: Chosen for its robust routing, Server Components (improving performance and security by keeping logic server-side), and seamless Vercel deployment.
- **Vercel KV (Redis)**: Used strictly for persistence. Redis is ideal for this use case (key-value storage with built-in TTL support). using `KV` allows for easy "serverless" persistence that survives across requests.
- **View Counting**: Implemented atomically (or near-atomically) using Redis increments to prevent race conditions when enforcing strictly low view limits (e.g., 1 view).
- **Safety**: Content is safely rendered using React's standard text binding to prevent XSS. No `dangerouslySetInnerHTML` is used for user content.
