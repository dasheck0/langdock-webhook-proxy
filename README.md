# vercel-generic-rating-proxy

A lightweight Vercel Serverless Function that maps incoming GET requests (with query parameters) to Langdock-compatible POST webhook requests. It accepts `rating` and `id` as query parameters, converts them into a JSON POST body, and forwards the request to a configured Langdock workflow webhook. Each use case gets its own deployment with its own environment variables.

## Table of Contents

- [How it works](#how-it-works)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Local Setup](#local-setup)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Newsletter Link Format](#newsletter-link-format)
- [Error Responses](#error-responses)

---

## How it works

1. A client sends a GET request with `rating` and `id` as query parameters
2. The function validates `rating` (integer 1–5) and `id` (required)
3. It converts the query parameters to a JSON body and POSTs `{ id, rating }` to `LANGDOCK_WEBHOOK_URL`
4. On success, a thank-you page is shown directly in the browser

## Tech Stack

- **Runtime**: Node.js 22 on Vercel Serverless Functions
- **Language**: TypeScript
- **Platform**: Vercel

## Prerequisites

- [Node.js](https://nodejs.org) 22 or higher
- [Vercel CLI](https://vercel.com/docs/cli) (installed locally via `npx`)
- A Vercel account
- A Langdock workflow with a configured webhook

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```env
LANGDOCK_WEBHOOK_URL=https://app.langdock.com/api/v1/workflows/YOUR_WORKFLOW_ID/webhook
LANGDOCK_WEBHOOK_SECRET=        # optional
```

### 3. Link to Vercel (once per machine)

```bash
npx vercel login
npx vercel link
```

Select your team and create a new project when prompted.

### 4. Start the dev server

```bash
npx vercel dev
```

The function is now available at `http://localhost:3000`.

### 5. Test locally

```bash
# Success → shows thank-you page
curl -i "http://localhost:3000/api/rating?rating=5&id=test-123"

# Invalid rating (out of range) → 400
curl -i "http://localhost:3000/api/rating?rating=6&id=test-123"

# Missing id → 400
curl -i "http://localhost:3000/api/rating?rating=3"
```

> **Note:** A successful request sends a real POST to `LANGDOCK_WEBHOOK_URL`. To test without hitting Langdock, set `LANGDOCK_WEBHOOK_URL` to an invalid URL — you'll get a `502` instead of the thank-you page.

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `LANGDOCK_WEBHOOK_URL` | **yes** | Langdock workflow webhook URL |
| `LANGDOCK_WEBHOOK_SECRET` | no | Sent as `X-Webhook-Secret` header if set |

## Deployment

### 1. Set environment variables

```bash
npx vercel env add LANGDOCK_WEBHOOK_URL
npx vercel env add LANGDOCK_WEBHOOK_SECRET   # optional
```

Or configure them in the Vercel dashboard under **Project → Settings → Environment Variables**.

### 2. Deploy to production

```bash
npx vercel --prod
```

## Newsletter Link Format

```
https://your-deployment.vercel.app/api/rating?rating=5&id={{SUBSCRIBER_ID}}
```

Use one link per rating value (1–5), each with the same `id` for the subscriber.

## Error Responses

| Status | Condition |
|---|---|
| `200` | Success — thank-you page shown |
| `400` | Missing or invalid `rating` (must be 1–5) or missing `id` |
| `405` | Non-GET request |
| `500` | `LANGDOCK_WEBHOOK_URL` not configured |
| `502` | Langdock unreachable or returned a non-2xx response |

## License 
```
MIT License Copyright (c) 2026 Stefan Neidig

Permission is hereby granted, free
of charge, to any person obtaining a copy of this software and associated
documentation files (the "Software"), to deal in the Software without
restriction, including without limitation the rights to use, copy, modify, merge,
publish, distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to the
following conditions:

The above copyright notice and this permission notice
(including the next paragraph) shall be included in all copies or substantial
portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF
ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO
EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR
OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```