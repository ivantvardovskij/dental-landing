// Services, teeth and call times must match api/lead.py.
const SERVICES = [
  { id: 1, en: "Check-up", uk: "Огляд", price: 30, time: 40,
    about: { en: "Examination, camera photos and a written plan", uk: "Огляд, фото з камери й письмовий план" } },
  { id: 2, en: "A tooth that hurts", uk: "Зуб, який болить", price: 40, time: 40,
    about: { en: "We find the cause and ease the pain", uk: "Знаходимо причину й знімаємо біль" } },
  { id: 3, en: "Cleaning", uk: "Чистка", price: 60, time: 60,
    about: { en: "Tartar, stains and polishing", uk: "Камінь, наліт і полірування" } },
  { id: 4, en: "Filling", uk: "Пломба", price: 70, time: 60,
    about: { en: "White filling, anaesthetic included", uk: "Біла пломба, знеболення входить у ціну" } },
  { id: 5, en: "Children’s check-up", uk: "Дитячий огляд", price: 25, time: 30,
    about: { en: "A gentle first look for ages 3 and up", uk: "Лагідне знайомство для дітей від 3 років" } },
];
const WHEN = [
  { id: "soon", en: "As soon as possible", uk: "Якнайшвидше" },
  { id: "morning", en: "9:00–12:00", uk: "9:00–12:00" },
  { id: "day", en: "12:00–16:00", uk: "12:00–16:00" },
  { id: "evening", en: "16:00–19:00", uk: "16:00–19:00" },
];
const QUARTER = {
  en: { 1: "Upper right", 2: "Upper left", 3: "Lower left", 4: "Lower right" },
  uk: { 1: "Верхній правий", 2: "Верхній лівий", 3: "Нижній лівий", 4: "Нижній правий" },
};
const KIND = {
  en: { 1: "front tooth", 2: "second front tooth", 3: "canine", 4: "first premolar", 5: "second premolar", 6: "first molar", 7: "second molar", 8: "wisdom tooth" },
  uk: { 1: "передній зуб", 2: "другий передній зуб", 3: "ікло", 4: "перший премоляр", 5: "другий премоляр", 6: "перший моляр", 7: "другий моляр", 8: "зуб мудрості" },
};

// English texts live in index.html; only messages that are not on the page are here.
const EN = {
  title: document.title, min: "min", from: "from",
  pick: "Tap a tooth", unsure: "Not sure which one",
  eName: "Enter your name.", ePhone: "Enter a phone number with the code, like +1 202 555 0143.",
  sending: "Sending…", ok: "Request sent. We’ll call you at the time you chose.",
  demo: "The form works. This is a demo, so no message was sent.",
  fail: "The request didn’t go through. Check your connection and try again.",
  limit: "Too many requests in a row. Try again in a minute.",
  msg: "New call request", phName: "Name", phPhone: "phone", call: "Call", tooth: "Tooth",
};
document.querySelectorAll("[data-t]").forEach((el) => { EN[el.dataset.t] = el.textContent; });

const UK = {
  title: "Quiet Tooth: спокійна стоматологія, замовте дзвінок", min: "хв", from: "від",
  skip: "До форми", navPrices: "Ціни", navFirst: "Перший візит", navVisit: "Як нас знайти",
  h1: "Покажіть, де болить",
  lead: "Торкніться зуба й залиште номер. Ми зателефонуємо, пояснимо, що робити далі, і назвемо ціну ще до візиту.",
  noHurt: "Нічого не болить, хочу на огляд", go: "Запитати", left: "Ваша ліва", right: "Ваша права",
  pick: "Торкніться зуба", unsure: "Не знаю, який саме",
  pricesH: "Ціни, які ви знаєте ще до крісла",
  pricesP: "Якщо зуб потребує більшого, ніж ми очікували, ми зупиняємося і спершу погоджуємо з вами нову ціну.",
  firstH: "Ваші перші 40 хвилин",
  s1t: "5 хв", s1: "Говоримо", s1p: "Ви розповідаєте, що турбує. Сидячи, а не лежачи.",
  s2t: "10 хв", s2: "Оглядаємо", s2p: "Маленька камера показує вам на екрані те, що бачимо ми.",
  s3t: "15 хв", s3: "Перевіряємо глибше", s3p: "Робимо знімок, якщо він потрібен, і пояснюємо його простими словами.",
  s4t: "10 хв", s4: "Ви вирішуєте", s4p: "Отримуєте письмовий план із цінами. Починати зараз, потім чи взагалі ні, вирішуєте ви.",
  handH: "Підніміть руку, і ми зупинимося",
  handP: "Будь-якої миті й з будь-якої причини. Багато хто хвилюється в кріслі, тому про цей знак ми домовляємося ще до початку.",
  bookH: "Коли вам зателефонувати?", fWhen: "Час для дзвінка", fService: "Що вам потрібно?", fTooth: "Який зуб?",
  fName: "Ваше ім’я", fPhone: "Телефон", send: "Замовити дзвінок",
  urgent: "Набрякло обличчя, піднялася температура чи важко дихати? Не чекайте на наш дзвінок, одразу звертайтеся по невідкладну допомогу.",
  tgH: "Що отримує клініка в Telegram",
  tgP: "Змініть будь-що у формі, і повідомлення теж зміниться. Воно приходить одразу, щойно пацієнт надішле заявку.",
  visitH: "Як нас знайти", vAddr: "Адреса", vAddrV: "пров. Прикладний, 8, перший поверх",
  vHours: "Години", vHoursV: "З понеділка до суботи, 9:00–19:00",
  vAccess: "Вхід", vAccessV: "Без сходів, а візок поміститься в холі",
  foot: "Демонстраційний проєкт. Quiet Tooth не є справжньою клінікою, а ця сторінка не є медичною порадою.",
  eName: "Вкажіть ім’я.", ePhone: "Вкажіть номер із кодом, наприклад +380 67 123 45 67.",
  sending: "Надсилаємо…", ok: "Заявку надіслано. Ми зателефонуємо в обраний час.",
  demo: "Форма працює. Це демо, тому повідомлення нікому не надіслано.",
  fail: "Не вдалося надіслати заявку. Перевірте з’єднання й спробуйте ще раз.",
  limit: "Забагато заявок поспіль. Спробуйте за хвилину.",
  msg: "Нова заявка на дзвінок", phName: "Ім’я", phPhone: "телефон", call: "Дзвінок", tooth: "Зуб",
};

const $ = (id) => document.getElementById(id);
const form = $("form");

let lang = new URLSearchParams(location.search).get("lang");
try { lang = lang || localStorage.getItem("lang"); } catch { /* storage is blocked */ }
if (lang !== "uk") lang = "en";
const t = (key) => (lang === "uk" ? UK : EN)[key];
const toothName = (id) => `${QUARTER[lang][id[0]]} ${KIND[lang][id[1]]}`;
const price = (s) => `${s.id === 4 ? `${t("from")} ` : ""}$${s.price}`;

function options(select, items) {
  const old = select.value;
  select.replaceChildren(...items.map(([value, label]) => new Option(label, value)));
  if (old) select.value = old;
}

function drawWhen() {
  const old = form.querySelector("[name=when]:checked")?.value || WHEN[0].id;
  $("when").replaceChildren(...WHEN.map((w) => {
    const label = document.createElement("label");
    const input = document.createElement("input");
    const span = document.createElement("span");
    Object.assign(input, { type: "radio", name: "when", value: w.id, checked: w.id === old });
    span.textContent = w[lang];
    label.append(input, span);
    return label;
  }));
}

function drawMenu() {
  $("menu").replaceChildren(...SERVICES.map((s) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    const cells = [["what", s[lang]], ["about", s.about[lang]], ["time", `${s.time} ${t("min")}`], ["cost", price(s)]];
    for (const [cls, text] of cells) {
      const span = document.createElement("span");
      span.className = cls;
      span.textContent = text;
      btn.append(span);
    }
    btn.onclick = () => { $("service").value = s.id; update(); goForm(); };
    li.append(btn);
    return li;
  }));
}

// Keeps the map, the readout and the Telegram preview in step with the form.
function update() {
  const tooth = $("tooth").value;
  document.querySelectorAll(".tooth").forEach((el) => el.classList.toggle("on", el.dataset.id === tooth));
  $("picked").textContent = tooth ? toothName(tooth) : t("pick");
  $("go").hidden = !tooth;
  const s = SERVICES.find((x) => x.id === +$("service").value);
  const w = WHEN.find((x) => x.id === form.querySelector("[name=when]:checked").value);
  $("bubble").textContent =
    `🦷 ${t("msg")}\n\n${s[lang]}, ${price(s)}\n${tooth ? `📍 ${t("tooth")} ${tooth}: ${toothName(tooth)}\n` : ""}`
    + `📞 ${t("call")}: ${w[lang]}\n👤 ${$("name").value.trim() || t("phName")}, ${$("phone").value.trim() || t("phPhone")}`;
}

function pickTooth(id) {
  $("tooth").value = $("tooth").value === id ? "" : id;
  if ($("tooth").value) $("service").value = 2;
  setStatus("");
  update();
}

function goForm() {
  $("book").scrollIntoView();
  $("name").focus({ preventScroll: true });
}

function showError(id, text) {
  $(`e-${id}`).textContent = text;
  if (text) $(id).setAttribute("aria-invalid", "true");
  else $(id).removeAttribute("aria-invalid");
}

function setStatus(text, kind = "") {
  $("status").textContent = text;
  $("status").className = `status ${kind}`;
}

function render() {
  document.documentElement.lang = lang;
  document.title = t("title");
  document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
  drawMenu();
  drawWhen();
  options($("service"), SERVICES.map((s) => [s.id, `${s[lang]}, ${price(s)}`]));
  options($("tooth"), [["", t("unsure")], ...TEETH.map((x) => [x.id, `${toothName(x.id)} (${x.id})`])]);
  showError("name", "");
  showError("phone", "");
  setStatus("");
  update();
}

// --- Events ---
document.querySelectorAll("[data-lang]").forEach((b) => {
  b.onclick = () => {
    lang = b.dataset.lang;
    try { localStorage.setItem("lang", lang); } catch { /* storage is blocked */ }
    render();
  };
});
$("go").onclick = goForm;
$("nohurt").onclick = () => { $("tooth").value = ""; $("service").value = 1; update(); goForm(); };

form.addEventListener("input", (e) => {
  if (["name", "phone"].includes(e.target.id)) showError(e.target.id, "");
  setStatus("");
  update();
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const digits = data.phone.replace(/\D/g, "").length;
  const bad = [];
  if (!data.name.trim()) { showError("name", t("eName")); bad.push("name"); }
  if (digits < 9 || digits > 15) { showError("phone", t("ePhone")); bad.push("phone"); }
  if (bad.length) { $(bad[0]).focus(); return; }

  $("send").disabled = true;
  setStatus(t("sending"));
  try {
    const res = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, lang }),
    });
    const out = await res.json().catch(() => ({}));
    if (res.ok && out.ok) {
      $("name").value = "";
      $("phone").value = "";
      update();
      setStatus(t(out.demo ? "demo" : "ok"), "ok");
    } else {
      setStatus(t(res.status === 429 ? "limit" : "fail"), "bad");
    }
  } catch {
    setStatus(t("fail"), "bad");
  }
  $("send").disabled = false;
});

drawTeeth($("map"), pickTooth);
render();
