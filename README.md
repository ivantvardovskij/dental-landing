# Dental clinic landing page with a tooth map

A patient taps the tooth that hurts and leaves a number. The clinic gets the request by email, in Telegram or both, with the tooth already named. Demo project: Quiet Tooth is not a real clinic.

- Interactive map of 32 teeth, drawn with SVG, plus a regular list for keyboards and screen readers
- English and Ukrainian
- Works on phones and computers
- No frameworks: HTML, CSS, JavaScript and one Python function
- API keys and tokens stay on the server
- Input checks, a spam trap and a basic request limit

## Run locally

    python dev.py

Open http://localhost:8766. Without keys the form runs in demo mode and sends nothing.

## Connect email

1. Create an account at resend.com and an API key with sending access.
2. Copy `.env.example` to `.env` and fill in `RESEND_API_KEY` and `LEAD_EMAIL`.
3. Without your own domain, Resend delivers only to the address of your Resend account. To send to any address, verify a domain there and set `MAIL_FROM`.

## Connect Telegram (optional)

1. Create a bot with @BotFather and send it any message.
2. Find your chat id, for example with @userinfobot.
3. Copy `.env.example` to `.env` and fill in `BOT_TOKEN` and `CHAT_ID`.

## Deploy to Vercel

Import the repository (no build step is needed) and add the same environment variables.

## Tests

    python -m unittest discover tests

## Change the content

Texts are in `public/index.html` (English) and `public/app.js` (Ukrainian). Services and prices are in `public/app.js` and `api/lead.py`: keep both in step. The map is in `public/teeth.js`.
