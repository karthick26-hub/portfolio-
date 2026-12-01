# Telegram visitor notifications (Vercel)

This portfolio is a React + Vite single-page app. The implementation sends
one Telegram notification for each page load (including refreshes).

## 1. Create a Telegram bot
1. Open Telegram and message `@BotFather`.
2. Send `/newbot` and follow the prompts.
3. Copy the bot token. Keep it private.
4. Open your new bot and press **Start** (or send `/start`).

## 2. Get your Telegram chat ID
1. In a browser, open this URL after replacing `<BOT_TOKEN>`:
   `https://api.telegram.org/bot<BOT_TOKEN>/getUpdates`
2. Find `message.chat.id` in the response.
3. If the response is empty, send another message to your bot and refresh.

## 3. Add Vercel environment variables
In Vercel: Project -> Settings -> Environment Variables, add:

- `TELEGRAM_BOT_TOKEN` = your BotFather token
- `TELEGRAM_CHAT_ID` = your personal chat ID
- `PORTFOLIO_ORIGIN` = your exact deployed origin, e.g. `https://your-site.vercel.app`

Add them to Production (and Preview only if you want preview deployments
to send messages). Redeploy after saving the variables.

Do not put these values in `VITE_` variables, React code, or GitHub.

## 4. Deploy
Commit and push the updated project to the GitHub repository connected to
Vercel. Vercel automatically deploys the `/api/visitor.js` serverless function.

## 5. Test
Open the deployed portfolio in a fresh tab or refresh it. You should receive
a Telegram message containing the page path, time (IST), referrer, and
browser user-agent.

## Notes
- The frontend sends a notification on every actual page load. React
  StrictMode's development effect replay is guarded against duplicate sends.
- The current portfolio is a single-page site without a router, so this
  tracks page loads, not clicks between sections.
- The function does not intentionally collect or send visitor IP addresses.
- A small in-memory rate limit reduces bursts, but it is per serverless
  instance and is not a global abuse-prevention system.
- Browser extensions, ad blockers, network failures, and notification
  provider outages can prevent a notification.
- Set `PORTFOLIO_ORIGIN` to your exact deployed origin. Origin checks are
  a basic safeguard, not authentication; a public endpoint can still be
  called by non-browser clients.
