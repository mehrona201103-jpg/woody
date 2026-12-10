// Gram Trainer — тренажёр операторов такси. Один файл, Bun.
import { CITIES } from "./streets";
declare const ASSETS: Record<string, string>; // подставляется сборкой

const PORT = Number(Bun.env.PORT || 3000);
const DB_URL = Bun.env.DATABASE_URL || "";
const ADMIN_LOGIN = Bun.env.ADMIN_LOGIN || "admin";
const ADMIN_PASSWORD = Bun.env.ADMIN_PASSWORD || "admin";

// ---------- Хранилище ----------
type Any = any;
let db: Any = {
  seq: 1, users: [], tokens: {}, calls: [], orders: [], violations: [], chat: [], queues: [], breaks: [],
  work: [], customStreets: [], audit: [], announcements: [],
  settings: { ready: 70, talk: 40, weeklyTarget: 20, ringSeconds: 25 },
};
const sql: Any = DB_URL ? new (Bun as Any).SQL(DB_URL) : null;
const FILE = "./trainer-data.json";
const REC_DIR = "./trainer-rec";

async function load() {
  if (sql) {
    await sql`CREATE TABLE IF NOT EXISTS trainer_state (id int PRIMARY KEY, data jsonb NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS trainer_rec (id text PRIMARY KEY, data bytea NOT NULL, created timestamptz DEFAULT now())`;
    const r = await sql`SELECT data FROM trainer_state WHERE id = 1`;
    if (r.length) db = { ...db, ...(typeof r[0].data === "string" ? JSON.parse(r[0].data) : r[0].data) };
  } else {
    const f = Bun.file(FILE);
    if (await f.exists()) db = { ...db, ...(await f.json()) };
  }
  db.settings = { ready: 70, talk: 40, weeklyTarget: 20, ringSeconds: 25, ...db.settings };
  if (!db.users.find((u: Any) => u.role === "admin")) {
    db.users.push({ id: id(), role: "admin", last: "Главный", first: "Админ", middle: "", phone: "", login: ADMIN_LOGIN, password: ADMIN_PASSWORD, created: Date.now() });
  }
  if (!db.queues.length) db.queues.push({ id: id(), name: "Удаленка, Пауза", minutes: 10, slots: 2 }, { id: id(), name: "Обед", minutes: 30, slots: 1 });
  // закрыть «висящие» рабочие сессии после рестарта
  for (const w of db.work) if (!w.end) w.end = w.last || w.start;
  for (const b of db.breaks) if (!b.end) b.end = Date.now();
  save();
}
let saveTimer: Any = null;
function save() {
  if (saveTimer) return;
  saveTimer = setTimeout(async () => {
    saveTimer = null;
    const json = JSON.stringify(db);
    try {
      if (sql) await sql`INSERT INTO trainer_state (id, data) VALUES (1, ${json}::jsonb) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`;
      else await Bun.write(FILE, json);
    } catch (e) { console.error("save failed", e); }
  }, 800);
}
async function putRec(key: string, data: Uint8Array) {
  if (sql) await sql`INSERT INTO trainer_rec (id, data) VALUES (${key}, ${Buffer.from(data)}) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`;
  else await Bun.write(`${REC_DIR}/${key}.wav`, data);
}
async function getRec(key: string): Promise<Uint8Array | null> {
  if (sql) { const r = await sql`SELECT data FROM trainer_rec WHERE id = ${key}`; return r.length ? new Uint8Array(r[0].data) : null; }
  const f = Bun.file(`${REC_DIR}/${key}.wav`); return (await f.exists()) ? new Uint8Array(await f.arrayBuffer()) : null;
}
async function delRec(key: string) {
  if (sql) await sql`DELETE FROM trainer_rec WHERE id = ${key}`;
  else { try { (await import("node:fs")).unlinkSync(`${REC_DIR}/${key}.wav`); } catch {} }
}

function id() { return db.seq++; }
function audit(uid: number, action: string) { db.audit.push({ at: Date.now(), uid, action }); if (db.audit.length > 3000) db.audit.splice(0, 500); save(); }

// ---------- Транслит и логины ----------
const TR: Record<string, string> = { а:"a",б:"b",в:"v",г:"g",ғ:"gh",д:"d",е:"e",ё:"yo",ж:"zh",з:"z",и:"i",ӣ:"i",й:"y",к:"k",қ:"q",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ӯ:"u",ф:"f",х:"kh",ҳ:"h",ц:"ts",ч:"ch",ҷ:"j",ш:"sh",щ:"sch",ъ:"",ы:"y",ь:"",э:"e",ю:"yu",я:"ya" };
function translit(s: string) { return [...s.toLowerCase()].map(c => TR[c] ?? (/[a-z0-9]/.test(c) ? c : "")).join(""); }
function makeLogin(last: string, first: string, middle: string) {
  const base = translit(first) + "_" + translit(last).slice(0, 1) + translit(middle).slice(0, 1);
  let login = base, n = 2;
  while (db.users.find((u: Any) => u.login === login)) login = base + n++;
  return login;
}
const fio = (u: Any) => [u.last, u.first, u.middle].filter(Boolean).join(" ");
const pub = (u: Any, full = false) => {
  const o: Any = { id: u.id, role: u.role, last: u.last, first: u.first, middle: u.middle, fio: fio(u), phone: u.phone, login: u.login, created: u.created, blocked: !!u.blocked, shift: u.shift || "18:00-02:00", daysOff: u.daysOff || [5], graduated: !!u.graduated, online: online.has(u.id), telephony: !!state(u.id).tel, inCall: !!state(u.id).call, onBreak: !!activeBreak(u.id) };
  if (full) { o.password = u.password; o.realLogin = u.realLogin || ""; o.realPassword = u.realPassword || ""; }
  return o;
};

// ---------- Адреса ----------
function hash(s: string) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }
function streets() {
  const out: Any[] = [];
  for (const [city, c] of Object.entries(CITIES)) for (const name of c.items) {
    out.push({ city, name, lat: +(c.center[0] + (hash(city + name) - 0.5) * 2 * c.r).toFixed(5), lng: +(c.center[1] + (hash(name + city) - 0.5) * 2 * c.r * 1.3).toFixed(5) });
  }
  for (const s of db.customStreets) out.push(s);
  return out;
}

// ---------- Онлайн-состояние ----------
type St = { tel?: boolean; call?: number | null; ws?: Set<Any> };
const online = new Map<number, St>();
const state = (uid: number): St => online.get(uid) || {};
const live: Map<number, Any> = new Map(); // активные звонки: callId -> {modId, opId, chunks, start, listeners, timer}
function send(uid: number, msg: Any) { const s = online.get(uid); if (s?.ws) for (const w of s.ws) try { w.send(JSON.stringify(msg)); } catch {} }
function sendRole(roles: string[], msg: Any) { for (const [uid] of online) { const u = user(uid); if (u && roles.includes(u.role)) send(uid, msg); } }
function broadcast(msg: Any) { for (const [uid] of online) send(uid, msg); }
const user = (uid: number) => db.users.find((u: Any) => u.id === uid);
function presence() { sendRole(["admin", "moderator"], { t: "presence" }); }

// ---------- Перерывы ----------
function activeBreak(uid: number) { return db.breaks.find((b: Any) => b.uid === uid && !b.end); }
function queueInfo(q: Any) {
  const act = db.breaks.filter((b: Any) => b.qid === q.id && !b.end);
  const busy = act.filter((b: Any) => b.start).length, waiting = act.filter((b: Any) => !b.start);
  return { ...q, busy, free: Math.max(0, q.slots - busy), waiting: waiting.length, waitList: waiting.map((b: Any) => b.uid) };
}
function promoteQueue(qid: number) {
  const q = db.queues.find((x: Any) => x.id === qid); if (!q) return;
  const act = db.breaks.filter((b: Any) => b.qid === qid && !b.end);
  let busy = act.filter((b: Any) => b.start).length;
  for (const b of act.filter((b: Any) => !b.start).sort((a: Any, c: Any) => a.queued - c.queued)) {
    if (busy >= q.slots) break;
    b.start = Date.now(); busy++;
    send(b.uid, { t: "toast", text: "Ваш перерыв начался" });
  }
  save(); broadcast({ t: "breaks" });
}
setInterval(() => { // контроль превышения перерыва
  for (const b of db.breaks) if (b.start && !b.end && !b.over) {
    const q = db.queues.find((x: Any) => x.id === b.qid);
    if (q && Date.now() - b.start > (q.minutes + 2) * 60000) {
      b.over = true;
      db.violations.push({ id: id(), uid: b.uid, type: "Превышение перерыва", note: `Перерыв «${q.name}» больше ${q.minutes} мин`, by: 0, at: Date.now(), auto: true });
      send(b.uid, { t: "toast", text: "Время перерыва истекло! Вернитесь на линию.", bad: true }); save();
    }
  }
  for (const [uid] of online) { const w = db.work.findLast((w: Any) => w.uid === uid && !w.end); if (w) w.last = Date.now(); }
}, 15000);

// ---------- Звонки ----------
function pickOperator(exclude: number[]) {
  const cands = [...online.entries()].filter(([uid, s]) => {
    const u = user(uid); return u?.role === "trainee" && !u.blocked && s.tel && !s.call && !activeBreak(uid) && !exclude.includes(uid);
  }).map(([uid]) => uid);
  return cands.length ? cands[Math.floor(Math.random() * cands.length)] : null;
}
function randPhone() { const p = ["92", "93", "90", "88", "98", "55", "50", "77"]; return "992" + p[Math.floor(Math.random() * p.length)] + String(Math.floor(1000000 + Math.random() * 8999999)); }
function startCall(modId: number, from: string) {
  if (state(modId).call) return send(modId, { t: "toast", text: "Вы уже в звонке", bad: true });
  const c: Any = { id: id(), modId, opId: null, from: from || randPhone(), ring: Date.now(), answered: null, end: null, status: "ringing", duration: 0, rating: null, comment: "", orderIds: [], tried: [] };
  db.calls.push(c); save();
  online.get(modId)!.call = c.id;
  live.set(c.id, { chunks: { m: [], o: [] }, listeners: new Set<number>() });
  route(c);
}
function route(c: Any) {
  const op = pickOperator(c.tried);
  const L = live.get(c.id);
  if (!op) {
    c.opId = null;
    if (!c.tried.length) { c.status = "nooperator"; finishCall(c, "Нет свободных операторов (включённая телефония)"); }
    else { c.status = "missed"; finishCall(c, "Никто не ответил"); }
    return;
  }
  c.opId = op; c.tried.push(op);
  online.get(op)!.call = c.id;
  send(op, { t: "incoming", callId: c.id, from: c.from });
  send(c.modId, { t: "call", phase: "ringing", callId: c.id, op: pub(user(op)) });
  presence();
  L.timer = setTimeout(() => { // не ответил
    if (c.status !== "ringing" || c.opId !== op) return;
    db.calls.push({ ...c, id: id(), status: "missed", end: Date.now(), parent: c.id, tried: undefined });
    online.get(op) && (online.get(op)!.call = null);
    send(op, { t: "callEnd", callId: c.id, reason: "missed" });
    route(c);
  }, db.settings.ringSeconds * 1000);
}
function declineCall(c: Any, uid: number) {
  if (c.status !== "ringing" || c.opId !== uid) return;
  clearTimeout(live.get(c.id)?.timer);
  db.calls.push({ ...c, id: id(), status: "declined", end: Date.now(), parent: c.id, tried: undefined });
  online.get(uid) && (online.get(uid)!.call = null);
  route(c);
}
function answerCall(c: Any, uid: number) {
  if (c.status !== "ringing" || c.opId !== uid) return;
  clearTimeout(live.get(c.id)?.timer);
  c.status = "answered"; c.answered = Date.now(); save();
  const L = live.get(c.id); L.start = Date.now();
  send(uid, { t: "call", phase: "talk", callId: c.id, from: c.from });
  send(c.modId, { t: "call", phase: "talk", callId: c.id, op: pub(user(uid)) });
  presence(); sendRole(["admin", "moderator"], { t: "liveCalls" });
}
async function finishCall(c: Any, reason = "") {
  const L = live.get(c.id); if (!L) return;
  live.delete(c.id); clearTimeout(L.timer);
  c.end = Date.now();
  if (c.answered) c.duration = Math.round((c.end - c.answered) / 1000);
  for (const uid of [c.modId, c.opId]) if (uid && online.get(uid)?.call === c.id) online.get(uid)!.call = null;
  send(c.modId, { t: "callEnd", callId: c.id, reason, call: c });
  if (c.opId) send(c.opId, { t: "callEnd", callId: c.id, reason: "end" });
  for (const l of L.listeners) send(l, { t: "listenEnd", callId: c.id });
  if (c.answered && L.start) {
    try { await putRec(String(c.id), mixWav(L, c.end)); c.rec = true; } catch (e) { console.error("rec", e); }
  }
  delete c.tried; save(); presence(); sendRole(["admin", "moderator"], { t: "liveCalls" });
}
// Аудио: кадры Int16 16 кГц; запись — моно 8 кГц WAV
function mixWav(L: Any, end: number) {
  const total = Math.min(Math.ceil(((end - L.start) / 1000) * 8000) + 8000, 8000 * 60 * 40);
  const mix = new Float32Array(total);
  for (const side of ["m", "o"]) {
    let cur = 0;
    for (const ch of L.chunks[side]) {
      let pos = Math.max(cur, Math.round(((ch.at - L.start) / 1000) * 8000) - ch.data.length / 2);
      if (pos < 0) pos = 0;
      for (let i = 0; i + 1 < ch.data.length && pos < total; i += 2, pos++) mix[pos] += ((ch.data[i] + ch.data[i + 1]) / 2) / 32768;
      cur = pos;
    }
  }
  const pcm = new Int16Array(total);
  for (let i = 0; i < total; i++) pcm[i] = Math.max(-1, Math.min(1, mix[i])) * 32767;
  const buf = new ArrayBuffer(44 + pcm.byteLength), v = new DataView(buf);
  const w = (o: number, s: string) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + pcm.byteLength, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, pcm.byteLength, true);
  new Int16Array(buf, 44).set(pcm);
  return new Uint8Array(buf);
}
function onAudio(uid: number, data: Uint8Array) {
  const cid = state(uid).call; if (!cid) return;
  const c = db.calls.find((x: Any) => x.id === cid); if (!c || c.status !== "answered") return;
  const L = live.get(cid); if (!L) return;
  const side = uid === c.modId ? "m" : "o";
  const pcm = new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
  L.chunks[side].push({ at: Date.now(), data: pcm });
  const frame = new Uint8Array(data.byteLength + 1); frame[0] = side === "m" ? 0 : 1; frame.set(data, 1);
  const peer = side === "m" ? c.opId : c.modId;
  for (const w of online.get(peer)?.ws || []) try { w.send(frame); } catch {}
  for (const l of L.listeners) for (const w of online.get(l)?.ws || []) try { w.send(frame); } catch {}
}

// ---------- Оценка готовности ----------
const DAY = 86400000;
function stats(uid: number, days = 7) {
  const now = Date.now(), from = now - days * DAY;
  const mine = db.calls.filter((c: Any) => c.opId === uid && c.status !== "ringing" && c.status !== "nooperator");
  const inRange = mine.filter((c: Any) => c.ring >= from);
  const answered = inRange.filter((c: Any) => c.status === "answered");
  const rated = answered.filter((c: Any) => c.rating);
  const viol = db.violations.filter((v: Any) => v.uid === uid && v.at >= from);
  const answerRate = inRange.length ? answered.length / inRange.length : 0;
  const rating = rated.length ? rated.reduce((s: number, c: Any) => s + c.rating, 0) / rated.length / 5 : (answered.length ? 0.5 : 0);
  const orderRate = answered.length ? answered.filter((c: Any) => c.orderIds?.length).length / answered.length : 0;
  const volume = Math.min(1, answered.length / (db.settings.weeklyTarget || 20));
  const avgTalk = answered.length ? answered.reduce((s: number, c: Any) => s + (c.duration || 0), 0) / answered.length : 0;
  const talk = !answered.length ? 0 : avgTalk >= 25 && avgTalk <= 240 ? 1 : avgTalk < 25 ? avgTalk / 25 : Math.max(0, 1 - (avgTalk - 240) / 240);
  let score = inRange.length ? 100 * (0.2 * answerRate + 0.35 * rating + 0.2 * orderRate + 0.15 * volume + 0.1 * talk) - 5 * viol.length : 0;
  score = Math.max(0, Math.min(100, Math.round(score)));
  const verdict = score >= db.settings.ready ? "ready" : score > db.settings.talk ? "talk" : "retrain";
  // дневная / месячная статистика
  const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const m0 = new Date(d0); m0.setDate(1);
  const ansAll = mine.filter((c: Any) => c.status === "answered");
  const today = ansAll.filter((c: Any) => c.ring >= +d0).length;
  const monthCalls = ansAll.filter((c: Any) => c.ring >= +m0);
  const daysWithCalls = new Set(monthCalls.map((c: Any) => new Date(c.ring).toDateString())).size;
  const monthTalk = monthCalls.length ? Math.round(monthCalls.reduce((s: number, c: Any) => s + (c.duration || 0), 0) / monthCalls.length) : 0;
  return {
    score, verdict, parts: { answerRate: Math.round(answerRate * 100), rating: Math.round(rating * 100), orderRate: Math.round(orderRate * 100), volume: Math.round(volume * 100), talk: Math.round(talk * 100) },
    week: { offered: inRange.length, answered: answered.length, missed: inRange.filter((c: Any) => c.status === "missed").length, declined: inRange.filter((c: Any) => c.status === "declined").length, avgTalk: Math.round(avgTalk), avgRating: rated.length ? +(rated.reduce((s: number, c: Any) => s + c.rating, 0) / rated.length).toFixed(1) : null, violations: viol.length },
    today, month: monthCalls.length, avgPerDay: daysWithCalls ? +(monthCalls.length / daysWithCalls).toFixed(1) : 0, monthAvgTalk: monthTalk,
    orders: db.orders.filter((o: Any) => o.by === uid).length, violationsTotal: db.violations.filter((v: Any) => v.uid === uid).length,
  };
}

// ---------- Симуляция исполнения заказов ----------
const DRIVERS = ["Абдуллоев Фаррух", "Каримов Шерзод", "Рахимов Далер", "Назаров Бахтиёр", "Юсупов Сухроб", "Шарипов Аброр", "Холов Фирдавс", "Мирзоев Комрон"];
const CARS = ["Opel Astra 1234 02TJ", "Daewoo Matiz 5521 02TJ", "Toyota Camry 7788 02TJ", "Hyundai Sonata 4410 02TJ", "Chevrolet Cobalt 9012 02TJ", "Mercedes E-class 3030 02TJ"];
function simulate(o: Any) {
  const step = (status: string, ms: number, fn?: () => void) => setTimeout(() => {
    const cur = db.orders.find((x: Any) => x.id === o.id); if (!cur || ["Выполнен", "Отменён"].includes(cur.status)) return;
    cur.status = status; fn?.(cur); save(); broadcast({ t: "orders" });
  }, ms);
  const k = Math.floor(Math.random() * DRIVERS.length);
  step("Назначен", 15000, (c: Any) => { c.driver = DRIVERS[k]; c.car = CARS[k % CARS.length]; c.driverLogin = translit(DRIVERS[k].split(" ")[1]) + "_" + (100 + k); c.driverPhone = randPhone(); });
  step("На месте", 60000); step("В пути", 90000); step("Выполнен", 180000);
}

// ---------- HTTP ----------
const json = (d: Any, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json; charset=utf-8" } });
const err = (m: string, s = 400) => json({ error: m }, s);
function auth(req: Request) {
  const t = (req.headers.get("authorization") || "").replace("Bearer ", "") || new URL(req.url).searchParams.get("token") || "";
  const uid = db.tokens[t]; const u = uid && user(uid);
  return u && !u.blocked ? u : null;
}
function newToken(uid: number) { const t = crypto.randomUUID(); db.tokens[t] = uid; save(); return t; }

async function api(req: Request, url: URL): Promise<Response> {
  const p = url.pathname.slice(4), m = req.method;
  const body: Any = m === "GET" ? {} : await req.json().catch(() => ({}));
  if (p === "/register" && m === "POST") {
    const last = String(body.last || "").trim(), first = String(body.first || "").trim(), middle = String(body.middle || "").trim();
    const phone = String(body.phone || "").replace(/\D/g, ""), password = String(body.password || "");
    if (!last || !first) return err("Введите фамилию и имя");
    if (phone.length < 9) return err("Введите номер телефона");
    if (!password) return err("Введите пароль");
    if (db.users.find((u: Any) => u.phone === phone && u.role === "trainee")) return err("Этот номер уже зарегистрирован");
    const u = { id: id(), role: "trainee", last, first, middle, phone, login: makeLogin(last, first, middle), password, created: Date.now(), shift: "18:00-02:00", daysOff: [5] };
    db.users.push(u); audit(u.id, "Регистрация"); sendRole(["admin", "moderator"], { t: "presence" });
    return json({ token: newToken(u.id), user: pub(u), login: u.login });
  }
  if (p === "/login" && m === "POST") {
    const u = db.users.find((u: Any) => u.login === String(body.login || "").trim().toLowerCase() && u.password === String(body.password || ""));
    if (!u) return err("Неверный логин или пароль", 401);
    if (u.blocked) return err("Ваш доступ заблокирован администратором", 403);
    return json({ token: newToken(u.id), user: pub(u) });
  }
  if (p === "/streets") return json(streets());
  const me = auth(req);
  if (!me) return err("Нужна авторизация", 401);
  const isAdmin = me.role === "admin", isStaff = isAdmin || me.role === "moderator";

  if (p === "/me") return json({ user: { ...pub(me), realLogin: me.realLogin || "", realPassword: me.graduated ? me.realPassword : "" }, stats: me.role === "trainee" ? stats(me.id) : null, settings: db.settings, announcements: db.announcements.slice(-5) });
  if (p === "/logout") { for (const [t, uid] of Object.entries(db.tokens)) if (uid === me.id && req.headers.get("authorization")?.endsWith(t)) delete db.tokens[t]; save(); return json({ ok: 1 }); }
  if (p === "/password" && m === "POST") { if (body.old !== me.password) return err("Старый пароль неверный"); if (!body.new) return err("Пустой пароль"); me.password = String(body.new); save(); return json({ ok: 1 }); }

  // заказы
  if (p === "/orders" && m === "GET") {
    const mine = url.searchParams.get("all") && isStaff ? db.orders : db.orders.filter((o: Any) => o.by === me.id);
    return json(mine.slice(-500).reverse().map((o: Any) => ({ ...o, creator: fio(user(o.by) || {}), creatorLogin: user(o.by)?.login })));
  }
  if (p === "/orders" && m === "POST") {
    if (!body.phone) return err("Введите телефон"); if (!body.from?.name) return err("Укажите адрес подачи"); if (!body.meet) return err("Заполните «Информация о встрече»");
    const cid = state(me.id).call;
    const o = { ...body, id: id(), num: 150000 + db.orders.length + 1, by: me.id, created: Date.now(), status: body.onTime ? "Предварительный" : "Поиск исполнителя", callId: cid || null, payType: body.payType || "Наличные" };
    db.orders.push(o);
    if (cid) { const c = db.calls.find((x: Any) => x.id === cid); if (c) { c.orderIds.push(o.id); send(c.modId, { t: "callOrder", order: o }); } }
    save(); simulate(o); broadcast({ t: "orders" }); return json(o);
  }
  const om = p.match(/^\/orders\/(\d+)$/);
  if (om && m === "PATCH") {
    const o = db.orders.find((x: Any) => x.id === +om[1]); if (!o || (o.by !== me.id && !isStaff)) return err("Нет доступа", 403);
    Object.assign(o, body); save(); broadcast({ t: "orders" }); return json(o);
  }
  if (om && m === "DELETE") { const i = db.orders.findIndex((x: Any) => x.id === +om[1] && (x.by === me.id || isStaff)); if (i >= 0) db.orders.splice(i, 1); save(); broadcast({ t: "orders" }); return json({ ok: 1 }); }

  // перерывы
  if (p === "/breaks" && m === "GET") return json({ queues: db.queues.map(queueInfo), mine: activeBreak(me.id) || null });
  if (p === "/breaks/take" && m === "POST") {
    if (activeBreak(me.id)) return err("Вы уже на перерыве или в очереди");
    if (state(me.id).call) return err("Сначала завершите звонок");
    const q = db.queues.find((x: Any) => x.id === body.qid); if (!q) return err("Очередь не найдена");
    db.breaks.push({ id: id(), uid: me.id, qid: q.id, queued: Date.now(), start: null, end: null });
    promoteQueue(q.id); presence(); return json({ ok: 1 });
  }
  if (p === "/breaks/end" && m === "POST") { const b = activeBreak(me.id); if (b) { b.end = Date.now(); promoteQueue(b.qid); } presence(); return json({ ok: 1 }); }

  // график
  if (p.startsWith("/schedule")) {
    const uid = isStaff && url.searchParams.get("uid") ? +url.searchParams.get("uid")! : me.id;
    const u = user(uid); if (!u) return err("Нет пользователя", 404);
    return json({ user: pub(u), work: db.work.filter((w: Any) => w.uid === uid && w.start > Date.now() - 62 * DAY), breaks: db.breaks.filter((b: Any) => b.uid === uid && b.start), violations: db.violations.filter((v: Any) => v.uid === uid) });
  }

  // чат
  if (p === "/chat" && m === "GET") return json(db.chat.filter((c: Any) => !c.to || c.to === me.id || c.from === me.id).slice(-300).map((c: Any) => ({ ...c, name: fio(user(c.from) || {}), role: user(c.from)?.role })));
  if (p === "/chat" && m === "POST") {
    const text = String(body.text || "").trim().slice(0, 2000); if (!text) return err("Пусто");
    const msg = { id: id(), from: me.id, to: body.to || null, text, at: Date.now() };
    db.chat.push(msg); if (db.chat.length > 5000) db.chat.splice(0, 1000); save();
    const out = { t: "chat", msg: { ...msg, name: fio(me), role: me.role } };
    if (msg.to) { send(msg.to, out); send(me.id, out); } else broadcast(out);
    return json({ ok: 1 });
  }
  if (p === "/contacts") return json(db.users.filter((u: Any) => u.id !== me.id && !u.blocked).map((u: Any) => pub(u)));

  // ====== Персонал (модератор + админ) ======
  if (!isStaff) return err("Нет доступа", 403);
  if (p === "/trainees") return json(db.users.filter((u: Any) => u.role === "trainee").map((u: Any) => ({ ...pub(u, isAdmin), stats: stats(u.id) })));
  const tm = p.match(/^\/trainees\/(\d+)$/);
  if (tm && m === "GET") {
    const u = user(+tm[1]); if (!u) return err("Нет", 404);
    return json({ user: pub(u, isAdmin), stats: stats(u.id), month: stats(u.id, 30), calls: db.calls.filter((c: Any) => c.opId === u.id).slice(-100).reverse().map(callView), violations: db.violations.filter((v: Any) => v.uid === u.id).reverse().map((v: Any) => ({ ...v, byName: v.by ? fio(user(v.by) || {}) : "Система" })) });
  }
  if (p === "/calls" && m === "GET") return json(db.calls.filter((c: Any) => c.status !== "ringing").slice(-400).reverse().map(callView));
  if (p === "/calls/live") return json([...live.keys()].map(k => callView(db.calls.find((c: Any) => c.id === k))).filter(Boolean));
  const cm = p.match(/^\/calls\/(\d+)$/);
  if (cm && m === "PATCH") {
    const c = db.calls.find((x: Any) => x.id === +cm[1]); if (!c) return err("Нет", 404);
    if (body.rating !== undefined) c.rating = Math.max(1, Math.min(5, +body.rating));
    if (body.comment !== undefined) c.comment = String(body.comment);
    save(); presence(); return json(callView(c));
  }
  if (cm && m === "DELETE" && isAdmin) { const c = db.calls.find((x: Any) => x.id === +cm[1]); if (c) { await delRec(String(c.id)); c.rec = false; save(); } return json({ ok: 1 }); }
  if (p === "/violations" && m === "GET") return json(db.violations.slice().reverse().map((v: Any) => ({ ...v, name: fio(user(v.uid) || {}), byName: v.by ? fio(user(v.by) || {}) : "Система" })));
  if (p === "/violations" && m === "POST") {
    if (!user(+body.uid)) return err("Выберите стажёра");
    const v = { id: id(), uid: +body.uid, type: String(body.type || "Другое"), note: String(body.note || ""), by: me.id, at: Date.now() };
    db.violations.push(v); save(); send(v.uid, { t: "toast", text: `Вам выставлено нарушение: ${v.type}`, bad: true }); presence(); return json(v);
  }
  const vm = p.match(/^\/violations\/(\d+)$/);
  if (vm && m === "DELETE") { db.violations = db.violations.filter((v: Any) => v.id !== +vm[1]); save(); presence(); return json({ ok: 1 }); }
  if (p === "/dashboard") {
    const tr = db.users.filter((u: Any) => u.role === "trainee");
    const st = tr.map((u: Any) => stats(u.id));
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const today = db.calls.filter((c: Any) => c.ring >= +d0);
    return json({
      trainees: tr.length, online: tr.filter((u: Any) => online.has(u.id)).length, ready: tr.filter((u: Any) => state(u.id).tel && !state(u.id).call && !activeBreak(u.id)).length,
      inCall: live.size, callsToday: today.filter((c: Any) => c.status === "answered").length, missedToday: today.filter((c: Any) => c.status === "missed").length,
      ordersToday: db.orders.filter((o: Any) => o.created >= +d0).length, graduated: tr.filter((u: Any) => u.graduated).length,
      verdicts: { ready: st.filter(s => s.verdict === "ready" && s.week.offered).length, talk: st.filter(s => s.verdict === "talk").length, retrain: st.filter(s => s.verdict === "retrain" && s.week.offered).length, nodata: st.filter(s => !s.week.offered).length },
      top: tr.map((u: Any, i: number) => ({ id: u.id, fio: fio(u), login: u.login, score: st[i].score })).sort((a: Any, b: Any) => b.score - a.score).slice(0, 5),
    });
  }

  // ====== Только админ ======
  if (!isAdmin) return err("Только для главного админа", 403);
  if (tm && m === "PATCH") {
    const u = user(+tm[1]); if (!u) return err("Нет", 404);
    if (body.login !== undefined) { const l = String(body.login).trim().toLowerCase(); if (!l) return err("Пустой логин"); if (db.users.find((x: Any) => x.login === l && x.id !== u.id)) return err("Логин занят"); u.login = l; }
    for (const k of ["password", "last", "first", "middle", "phone", "shift", "realLogin", "realPassword"]) if (body[k] !== undefined) u[k] = String(body[k]);
    if (body.daysOff !== undefined) u.daysOff = body.daysOff;
    if (body.blocked !== undefined) { u.blocked = !!body.blocked; if (u.blocked) for (const [t, x] of Object.entries(db.tokens)) if (x === u.id) delete db.tokens[t]; }
    if (body.graduated !== undefined) { u.graduated = !!body.graduated; if (u.graduated) send(u.id, { t: "graduated" }); }
    audit(me.id, `Изменён пользователь ${u.login}`); presence(); return json(pub(u, true));
  }
  if (tm && m === "DELETE") { db.users = db.users.filter((u: Any) => u.id !== +tm[1] || u.role === "admin"); audit(me.id, `Удалён пользователь #${tm[1]}`); presence(); return json({ ok: 1 }); }
  if (p === "/staff" && m === "GET") return json(db.users.filter((u: Any) => u.role !== "trainee").map((u: Any) => pub(u, true)));
  if (p === "/staff" && m === "POST") {
    const last = String(body.last || "").trim(), first = String(body.first || "").trim();
    if (!last || !first || !body.password) return err("ФИО и пароль обязательны");
    const login = body.login ? String(body.login).trim().toLowerCase() : makeLogin(last, first, body.middle || "");
    if (db.users.find((u: Any) => u.login === login)) return err("Логин занят");
    const u = { id: id(), role: body.role === "admin" ? "admin" : "moderator", last, first, middle: body.middle || "", phone: body.phone || "", login, password: String(body.password), created: Date.now() };
    db.users.push(u); audit(me.id, `Создан ${u.role} ${login}`); return json(pub(u, true));
  }
  if (p === "/queues" && m === "POST") { db.queues.push({ id: id(), name: String(body.name || "Перерыв"), minutes: +body.minutes || 10, slots: +body.slots || 1 }); save(); broadcast({ t: "breaks" }); return json({ ok: 1 }); }
  const qm = p.match(/^\/queues\/(\d+)$/);
  if (qm && m === "PATCH") { const q = db.queues.find((x: Any) => x.id === +qm[1]); if (q) Object.assign(q, { name: body.name ?? q.name, minutes: +(body.minutes ?? q.minutes), slots: +(body.slots ?? q.slots) }); promoteQueue(+qm[1]); return json({ ok: 1 }); }
  if (qm && m === "DELETE") { db.queues = db.queues.filter((q: Any) => q.id !== +qm[1]); for (const b of db.breaks) if (b.qid === +qm[1] && !b.end) b.end = Date.now(); save(); broadcast({ t: "breaks" }); return json({ ok: 1 }); }
  if (p === "/streets" && m === "POST") {
    const city = String(body.city || ""), name = String(body.name || "").trim(); if (!CITIES[city] || !name) return err("Город и название обязательны");
    const c = CITIES[city]; db.customStreets.push({ city, name, lat: +body.lat || c.center[0] + (Math.random() - 0.5) * c.r, lng: +body.lng || c.center[1] + (Math.random() - 0.5) * c.r, custom: true }); save(); return json({ ok: 1 });
  }
  if (p === "/streets" && m === "DELETE") { db.customStreets = db.customStreets.filter((s: Any) => !(s.city === body.city && s.name === body.name)); save(); return json({ ok: 1 }); }
  if (p === "/settings" && m === "POST") { for (const k of ["ready", "talk", "weeklyTarget", "ringSeconds"]) if (body[k] !== undefined) db.settings[k] = +body[k]; save(); return json(db.settings); }
  if (p === "/announce" && m === "POST") { const a = { id: id(), text: String(body.text || ""), at: Date.now() }; db.announcements.push(a); save(); broadcast({ t: "announce", a }); return json(a); }
  if (p === "/audit") return json(db.audit.slice(-300).reverse().map((a: Any) => ({ ...a, name: fio(user(a.uid) || {}) })));
  if (p === "/export") {
    const rows = [["ФИО", "Телефон", "Логин", "Пароль", "Готовность %", "Вердикт", "Звонков за месяц", "Средний разговор (сек)", "Нарушений", "Выпущен", "Рабочий логин"]];
    for (const u of db.users.filter((u: Any) => u.role === "trainee")) { const s = stats(u.id); rows.push([fio(u), u.phone, u.login, u.password, s.score, { ready: "Готов", talk: "Беседа", retrain: "Переобучение" }[s.verdict], s.month, s.monthAvgTalk, s.violationsTotal, u.graduated ? "Да" : "Нет", u.realLogin || ""]); }
    const csv = "﻿" + rows.map(r => r.map(x => `"${String(x ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
    return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": "attachment; filename=stazhery.csv" } });
  }
  return err("Не найдено", 404);
}
function callView(c: Any) {
  if (!c) return null;
  const op = user(c.opId), mod = user(c.modId);
  return { id: c.id, from: c.from, ring: c.ring, answered: c.answered, end: c.end, status: c.status, duration: c.duration, rating: c.rating, comment: c.comment, rec: !!c.rec, orderIds: c.orderIds || [], opId: c.opId, opName: op ? fio(op) : "—", opLogin: op?.login, modName: mod ? fio(mod) : "—" };
}

// ---------- Сервер ----------
await load();
Bun.serve({
  port: PORT,
  async fetch(req, server) {
    const url = new URL(req.url);
    if (url.pathname === "/ws") {
      const u = auth(req); if (!u) return new Response("unauthorized", { status: 401 });
      return server.upgrade(req, { data: { uid: u.id } }) ? undefined : new Response("upgrade failed", { status: 400 });
    }
    const rm = url.pathname.match(/^\/rec\/(\d+)\.wav$/);
    if (rm) {
      const u = auth(req); if (!u || u.role === "trainee") return new Response("forbidden", { status: 403 });
      const d = await getRec(rm[1]); if (!d) return new Response("нет записи", { status: 404 });
      return new Response(d, { headers: { "content-type": "audio/wav", ...(url.searchParams.get("dl") ? { "content-disposition": `attachment; filename=zvonok_${rm[1]}.wav` } : {}) } });
    }
    if (url.pathname.startsWith("/api/")) { try { return await api(req, url); } catch (e) { console.error(e); return err("Ошибка сервера", 500); } }
    if (url.pathname === "/health") return new Response("ok");
    const name = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    const a = ASSETS[name] ?? ASSETS["index.html"];
    const type = name.endsWith(".js") ? "text/javascript" : name.endsWith(".css") ? "text/css" : "text/html";
    return new Response(a, { headers: { "content-type": type + "; charset=utf-8", "cache-control": "no-cache" } });
  },
  websocket: {
    maxPayloadLength: 1 << 20,
    open(ws: Any) {
      const uid = ws.data.uid; const s = online.get(uid) || { tel: false, call: null, ws: new Set() };
      const wasOff = !online.has(uid);
      s.ws!.add(ws); online.set(uid, s);
      if (wasOff && user(uid)?.role === "trainee") { db.work.push({ uid, start: Date.now(), end: null }); save(); }
      ws.send(JSON.stringify({ t: "hello", tel: s.tel }));
      presence();
    },
    message(ws: Any, msg: Any) {
      const uid = ws.data.uid, u = user(uid); if (!u) return;
      if (typeof msg !== "string") return onAudio(uid, new Uint8Array(msg));
      let m: Any; try { m = JSON.parse(msg); } catch { return; }
      const s = online.get(uid)!;
      if (m.t === "tel" && u.role === "trainee") { s.tel = !!m.on; presence(); }
      if (m.t === "dial" && u.role !== "trainee") {
        if (String(m.number).replace(/\D/g, "") !== "777") return send(uid, { t: "toast", text: "Номер не обслуживается. Наберите 777", bad: true });
        startCall(uid, String(m.from || "").replace(/\D/g, ""));
      }
      const c = m.callId && db.calls.find((x: Any) => x.id === m.callId);
      if (m.t === "answer" && c) answerCall(c, uid);
      if (m.t === "decline" && c) declineCall(c, uid);
      if (m.t === "hangup" && c && (c.modId === uid || c.opId === uid)) {
        if (c.status === "ringing") { if (c.modId === uid) { c.status = "cancelled"; if (c.opId) send(c.opId, { t: "callEnd", callId: c.id }); finishCall(c, "Отменён"); } else declineCall(c, uid); }
        else finishCall(c, uid === c.opId ? "Оператор завершил звонок" : "");
      }
      if (m.t === "listen" && u.role !== "trainee") { const L = live.get(m.callId); if (L) { m.on ? L.listeners.add(uid) : L.listeners.delete(uid); } }
    },
    close(ws: Any) {
      const uid = ws.data.uid, s = online.get(uid); if (!s) return;
      s.ws!.delete(ws);
      if (s.ws!.size) return;
      setTimeout(() => { // даём 5 сек на переподключение
        const cur = online.get(uid); if (!cur || cur.ws!.size) return;
        if (cur.call) { const c = db.calls.find((x: Any) => x.id === cur.call); if (c) { if (c.status === "ringing" && c.opId === uid) declineCall(c, uid); else finishCall(c, "Связь прервалась"); } }
        online.delete(uid);
        const w = db.work.findLast((w: Any) => w.uid === uid && !w.end); if (w) w.end = Date.now();
        save(); presence();
      }, 5000);
    },
  },
});
console.log("Gram Trainer on :" + PORT, sql ? "(postgres)" : "(file)");
