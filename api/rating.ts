import type { VercelRequest, VercelResponse } from '@vercel/node';

const SUCCESS_HTML = `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Danke für deine Bewertung</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #eef2f7;
      color: #172033;
      font-family: Arial, Helvetica, sans-serif;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px 12px;
    }
    .card { width: 100%; max-width: 480px; background: #fff; border-radius: 16px; overflow: hidden; }
    .header { background: #0b1220; padding: 28px 32px; color: #fff; }
    .header-label { font-size: 11px; letter-spacing: 2px; color: #7dd3fc; font-weight: bold; }
    .header-title { font-size: 22px; font-weight: bold; margin-top: 8px; line-height: 1.3; }
    .body { padding: 36px 32px 40px; text-align: center; }
    .check {
      width: 52px; height: 52px; background: #f0fdf4; border-radius: 50%;
      display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;
    }
    .check svg { width: 26px; height: 26px; stroke: #16a34a; stroke-width: 2.5; fill: none; stroke-linecap: round; stroke-linejoin: round; }
    .title { font-size: 20px; font-weight: bold; color: #172033; }
    .subtitle { font-size: 14px; color: #64748b; margin-top: 8px; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div class="header-label">TECH RADAR · NANOGIANTS</div>
      <div class="header-title">Tech Newsletter</div>
    </div>
    <div class="body">
      <div class="check">
        <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <div class="title">Danke für deine Bewertung!</div>
      <div class="subtitle">Dein Feedback hilft uns, den Newsletter kontinuierlich zu verbessern.</div>
    </div>
  </div>
</body>
</html>`;

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).send('Method Not Allowed');
    return;
  }

  const ratingRaw = req.query['rating'];
  const idRaw = req.query['id'];

  if (!ratingRaw || Array.isArray(ratingRaw)) {
    res.status(400).send('Ungültige Bewertungsdaten');
    return;
  }

  const rating = Number(ratingRaw);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    res.status(400).send('Ungültige Bewertungsdaten');
    return;
  }

  if (!idRaw || Array.isArray(idRaw)) {
    res.status(400).send('Ungültige Bewertungsdaten');
    return;
  }
  const id = idRaw;

  const webhookUrl = process.env['LANGDOCK_WEBHOOK_URL'] ?? null;
  if (!webhookUrl) {
    res.status(500).send('Server configuration error');
    return;
  }

  const webhookSecret = process.env['LANGDOCK_WEBHOOK_SECRET'] ?? null;

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (webhookSecret) {
    headers['X-Webhook-Secret'] = webhookSecret;
  }

  const payload = {
    id,
    rating: String(rating),
  };

  let langdockResponse: Response;
  try {
    langdockResponse = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
  } catch {
    res.status(502).send('Webhook nicht erreichbar');
    return;
  }

  if (!langdockResponse.ok) {
    res.status(502).send('Bewertung konnte nicht verarbeitet werden');
    return;
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send(SUCCESS_HTML);
}
