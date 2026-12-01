const WINDOW_MS = 10 * 60 * 1000;
const MAX_NOTIFICATIONS_PER_WINDOW = 10;
const recentVisits = new Map();

function clean(value, maxLength = 300) {
  return String(value ?? "").replace(/[<>]/g, "").slice(0, maxLength);
}

function isAllowedOrigin(req) {
  const configuredOrigin = process.env.PORTFOLIO_ORIGIN;
  const requestOrigin = req.headers.origin;

  // If configured, accept only the exact deployed portfolio origin.
  if (configuredOrigin) {
    try {
      return new URL(requestOrigin).origin === new URL(configuredOrigin).origin;
    } catch {
      return false;
    }
  }

  // Fallback: require same-host origin. Set PORTFOLIO_ORIGIN in Vercel
  // for the strongest practical origin check.
  const host = req.headers.host;
  try {
    return Boolean(requestOrigin) && new URL(requestOrigin).host === host;
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  if (!isAllowedOrigin(req)) {
    return res.status(403).json({ ok: false, error: "Origin not allowed" });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    return res.status(500).json({ ok: false, error: "Notification service is not configured" });
  }

  // Lightweight per-instance abuse protection. This is not a globally
  // shared rate limiter; use a managed rate-limit service for high traffic.
  const forwardedFor = req.headers["x-forwarded-for"];
  const clientKey = String(forwardedFor || "unknown").split(",")[0].trim();
  const now = Date.now();
  const previous = recentVisits.get(clientKey) || [];
  const active = previous.filter((time) => now - time < WINDOW_MS);

  if (active.length >= MAX_NOTIFICATIONS_PER_WINDOW) {
    return res.status(429).json({ ok: false, error: "Too many visits from this source" });
  }

  active.push(now);
  recentVisits.set(clientKey, active);

  const page = clean(req.body?.page || "/", 200);
  const referrer = clean(req.body?.referrer || "Direct / Unknown", 300);
  const userAgent = clean(req.headers["user-agent"] || "Unknown", 220);
  const timestamp = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "medium",
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  const message = [
    "🚀 <b>New Portfolio Visit</b>",
    "",
    `🌐 <b>Page:</b> <code>${page}</code>`,
    `🕒 <b>Time:</b> ${timestamp} IST`,
    `🔗 <b>Referrer:</b> ${referrer}`,
    `💻 <b>Browser:</b> ${userAgent}`,
  ].join("\\n");

  try {
    const telegramResponse = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
    });

    const result = await telegramResponse.json();

    if (!telegramResponse.ok || !result.ok) {
      console.error("Telegram notification failed:", result.description || telegramResponse.status);
      return res.status(502).json({ ok: false, error: "Unable to send notification" });
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Visitor notification error:", error);
    return res.status(502).json({ ok: false, error: "Notification request failed" });
  }
}
