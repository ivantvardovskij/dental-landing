"""POST /api/lead: checks a call request and sends it to the owner by email, Telegram or both.

Runs as a Vercel Python function and, through dev.py, on a local computer.
Environment variables:
  RESEND_API_KEY  key from resend.com
  LEAD_EMAIL      address that receives the requests
  MAIL_FROM       sender, optional: needs your own domain in Resend
  BOT_TOKEN       token from @BotFather
  CHAT_ID         Telegram chat that receives the requests
Without a full pair (key and address, or token and chat) the form works in demo mode: data is checked but not sent or stored.
"""
import json
import os
import re
import time
import urllib.request
from html import escape, unescape
from http.server import BaseHTTPRequestHandler

SERVICES = {
    "1": ("Check-up", "Огляд", "$30"),
    "2": ("A tooth that hurts", "Зуб, який болить", "$40"),
    "3": ("Cleaning", "Чистка", "$60"),
    "4": ("Filling", "Пломба", "$70+"),
    "5": ("Children's check-up", "Дитячий огляд", "$25"),
}
WHEN = {
    "soon": ("As soon as possible", "Якнайшвидше"),
    "morning": ("9:00–12:00", "9:00–12:00"),
    "day": ("12:00–16:00", "12:00–16:00"),
    "evening": ("16:00–19:00", "16:00–19:00"),
}
# FDI tooth numbers: the first digit is the quarter, the second is the tooth.
QUARTERS = {
    "1": ("Upper right", "Верхній правий"),
    "2": ("Upper left", "Верхній лівий"),
    "3": ("Lower left", "Нижній лівий"),
    "4": ("Lower right", "Нижній правий"),
}
KINDS = {
    "1": ("front tooth", "передній зуб"),
    "2": ("second front tooth", "другий передній зуб"),
    "3": ("canine", "ікло"),
    "4": ("first premolar", "перший премоляр"),
    "5": ("second premolar", "другий премоляр"),
    "6": ("first molar", "перший моляр"),
    "7": ("second molar", "другий моляр"),
    "8": ("wisdom tooth", "зуб мудрості"),
}
MAX_BODY = 4096
LIMIT, WINDOW = 5, 60  # requests per IP address, seconds
_recent: dict[str, list[float]] = {}


def build_message(data: dict) -> str:
    """Return the message text. Raises ValueError if a field is not valid."""

    def get(key: str) -> str:
        return str(data.get(key, "")).strip()

    name, phone = " ".join(get("name").split()), get("phone")
    if not 1 <= len(name) <= 60:
        raise ValueError("name")
    if not re.fullmatch(r"[+\d\s().-]{9,24}", phone) or not 9 <= len(re.sub(r"\D", "", phone)) <= 15:
        raise ValueError("phone")
    service, when, tooth = get("service"), get("when"), get("tooth")
    if service not in SERVICES or when not in WHEN:
        raise ValueError("request")
    if tooth and not re.fullmatch(r"[1-4][1-8]", tooth):
        raise ValueError("tooth")

    uk = get("lang") == "uk"
    title, tooth_word, call = (
        ("Нова заявка на дзвінок", "Зуб", "Дзвінок") if uk else ("New call request", "Tooth", "Call")
    )
    lines = [f"🦷 <b>{title}</b>", "", f"{escape(SERVICES[service][uk])}, {SERVICES[service][2]}"]
    if tooth:
        lines.append(f"📍 {tooth_word} {tooth}: {QUARTERS[tooth[0]][uk]} {KINDS[tooth[1]][uk]}")
    lines += [f"📞 {call}: {WHEN[when][uk]}", f"👤 {escape(name)}, {escape(phone)}"]
    return "\n".join(lines)


def send_to_telegram(text: str, token: str, chat_id: str) -> None:
    base = os.getenv("TELEGRAM_API", "https://api.telegram.org")
    body = json.dumps({"chat_id": chat_id, "text": text, "parse_mode": "HTML"}).encode()
    request = urllib.request.Request(
        f"{base}/bot{token}/sendMessage", body, {"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(request, timeout=8) as response:
        if not json.load(response).get("ok"):
            raise RuntimeError("Telegram rejected the message")


def send_email(text: str, key: str, to: str) -> None:
    """Send the request through resend.com. `text` is the Telegram text: escaped, with <b> tags."""
    plain = unescape(re.sub(r"</?b>", "", text))
    lines = [line for line in plain.split("\n") if line]
    body = json.dumps({
        "from": os.getenv("MAIL_FROM") or "Website <onboarding@resend.dev>",
        "to": [to],
        "subject": f"{lines[0]}: {lines[1]}",
        "text": plain,
        "html": '<div style="font:16px/1.6 sans-serif">' + text.replace("\n", "<br>") + "</div>",
    }).encode()
    request = urllib.request.Request(
        os.getenv("RESEND_API", "https://api.resend.com") + "/emails",
        body,
        {"Content-Type": "application/json", "Authorization": f"Bearer {key}", "User-Agent": "landing-form/1.0"},
    )
    with urllib.request.urlopen(request, timeout=8) as response:
        response.read()


def too_many(ip: str) -> bool:
    """Basic per-instance limit. For a busy site use a shared store."""
    now = time.time()
    if len(_recent) > 5000:
        _recent.clear()
    hits = [moment for moment in _recent.get(ip, []) if now - moment < WINDOW]
    if len(hits) >= LIMIT:
        return True
    _recent[ip] = hits + [now]
    return False


class handler(BaseHTTPRequestHandler):
    def reply(self, status: int, data: dict) -> None:
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self) -> None:
        try:
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size <= MAX_BODY:
                raise ValueError("size")
            data = json.loads(self.rfile.read(size))
            if not isinstance(data, dict):
                raise ValueError("format")
            if data.get("website"):  # hidden field, only spam bots fill it in
                return self.reply(200, {"ok": True})
            text = build_message(data)
        except ValueError:
            return self.reply(400, {"ok": False, "error": "invalid"})

        if too_many(self.headers.get("x-real-ip") or self.client_address[0]):
            return self.reply(429, {"ok": False, "error": "limit"})

        channels = [
            ("Email", send_email, os.getenv("RESEND_API_KEY"), os.getenv("LEAD_EMAIL")),
            ("Telegram", send_to_telegram, os.getenv("BOT_TOKEN"), os.getenv("CHAT_ID")),
        ]
        channels = [channel for channel in channels if channel[2] and channel[3]]
        if not channels:
            return self.reply(200, {"ok": True, "demo": True})
        delivered = False
        for label, send, secret, target in channels:
            try:
                send(text, secret, target)
                delivered = True
            except Exception as error:  # the error text can contain a secret, so log only the type
                print(f"{label} error:", type(error).__name__, getattr(error, "code", ""))
        # One delivered copy is enough: the client should not have to send it again.
        if not delivered:
            return self.reply(502, {"ok": False, "error": "delivery"})
        self.reply(200, {"ok": True})
