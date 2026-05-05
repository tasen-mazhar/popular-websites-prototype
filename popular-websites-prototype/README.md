# Popular Websites Prototype

A Next.js prototype for an AI-powered Popular Diagnostic Centre-style patient helpline.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Deploy to Vercel

1. Go to https://vercel.com/new
2. Import this project from GitHub, or drag/upload the folder after pushing it to a repo.
3. Project name: `popular-websites-prototype`
4. Framework: Next.js
5. Click Deploy

## Optional OpenAI backend

Create `app/api/ai/receptionist/route.ts` and add your `OPENAI_API_KEY` in Vercel environment variables.
