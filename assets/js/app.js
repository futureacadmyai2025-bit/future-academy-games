/* منصة العوالم التعليمية — أكاديمية المستقبل بقوص | محرك التطبيق v2
   بنية: بيانات (data-*.js) + محرك موحد للعوالم + مزامنة سحابية اختيارية + لوحة معلم.
   لا توجد أي أسرار في هذا الملف؛ الإعدادات السرية تُدخل من لوحة المعلم فقط. */
(function () {
"use strict";

/* ---------- أدوات ---------- */
const $ = (id) => document.getElementById(id);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
function fmtNum(n, gradeKey) {
  const s = String(n);
  return (gradeKey === "g4" || gradeKey === "g5" || gradeKey === "g6") ? s : s.replace(/[0-9]/g, (d) => AR_DIGITS[+d]);
}
function gradeBand(g) { return g === "g1" || g === "g2" ? "early" : g === "g3" || g === "g4" ? "mid" : "upper"; }
function isHindiGrade(g) { return g === "g1" || g === "g2" || g === "g3"; }
function fmtMine(n) { const p = me(); return fmtNum(n, p ? p.gradeKey : "g4"); }
function convDigits(s, hindi) {
  const str = String(s == null ? "" : s);
  return hindi ? str.replace(/[0-9]/g, (d) => AR_DIGITS[+d]) : str.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
}
function fmtClock(sec, gradeKey) {
  const s = Math.max(0, Math.floor(sec || 0));
  const str = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  return convDigits(str, isHindiGrade(gradeKey));
}
function gradeWorldAllowed(worldId, gradeKey) {
  if ((worldId === "science" || worldId === "social") && isHindiGrade(gradeKey)) return false;
  return true;
}
function normalizeQuestionForGrade(q, gradeKey, worldId) {
  if (!q || !gradeKey) return q;
  const hindi = isHindiGrade(gradeKey);
  const conv = (s) => convDigits(s, hindi);
  if (worldId === "english") { const o = Object.assign({}, q); o.exp = conv(q.exp || ""); o.hint = conv(q.hint || ""); return o; }
  if (q.kind === "type") { const o = Object.assign({}, q); o.q = conv(q.q || ""); o.exp = conv(q.exp || ""); o.hint = conv(q.hint || ""); return o; }
  if (q.kind === "order") return { kind: "order", q: q.q, parts: (q.parts || []).map(conv), exp: conv(q.exp || ""), skills: q.skills || "" };
  if (q.kind === "match" || q.kind === "memory") return Object.assign({}, q, { kind: "match", q: conv(q.q || ""), pairs: (q.pairs || []).map((pr) => [conv(pr[0]), conv(pr[1])]), exp: conv(q.exp || "") });
  if (q.kind === "sort") return Object.assign({}, q, { q: conv(q.q || ""), categories: (q.categories || []).map(conv), items: (q.items || []).map((it) => ({ t: conv(it.t), cat: it.cat })), exp: conv(q.exp || "") });
  if (q.kind === "pic") return Object.assign({}, q, { q: conv(q.q || ""), a: conv(q.a || ""), picOpts: (q.picOpts || []).map((o) => ({ t: conv(o.t), emoji: o.emoji })), exp: conv(q.exp || ""), hint: conv(q.hint || "") });
  return Object.assign({}, q, { q: conv(q.q || ""), a: conv(q.a != null ? q.a : ""), opts: (q.opts || []).map(conv), exp: conv(q.exp || ""), hint: conv(q.hint || "") });
}

function hashStr(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function mulberry(seed) { let a = seed >>> 0; return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function seededShuffle(arr, seedStr) {
  const rnd = mulberry(hashStr(seedStr)); const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const shuffle = (arr) => seededShuffle(arr, String(Math.random()));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function toast(msg) {
  const box = $("toastBox"); const el = document.createElement("div");
  el.className = "toast"; el.textContent = msg; box.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

/* ---------- تشفير PIN (تجزئة ممتدة محليًا — لحماية الملف المحلي فقط) ---------- */
async function hashPin(pin) {
  const salt = "fa.games.2027:";
  let data = new TextEncoder().encode(salt + pin);
  if (window.crypto && crypto.subtle) {
    let buf = data;
    for (let i = 0; i < 1000; i++) buf = new Uint8Array(await crypto.subtle.digest("SHA-256", buf));
    return "s256$" + Array.from(buf).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  let h = hashStr(salt + pin);
  for (let i = 0; i < 1000; i++) h = hashStr(h + ":" + pin);
  return "fnv$" + h.toString(16);
}

/* ---------- الحالة والتخزين ---------- */
const STORE_KEY = "fa_games_platform_v2";
const DEFAULT_STATE = {
  profiles: {}, activeId: "", adminUnlocked: false, adminPinHash: "",
  customQuestions: [], pendingSync: [],
  visibility: { worlds: {}, grades: {} },
  settings: { theme: "day", sound: true, reducedMotion: false, webhookUrl: "", syncToken: "", adminToken: "", geminiProxyUrl: "", geminiKey: "" },
  pinFailures: 0, pinLockUntil: 0
};
let S = null;
function loadState() {
  try { const raw = localStorage.getItem(STORE_KEY); if (raw) { const p = JSON.parse(raw); S = Object.assign({}, DEFAULT_STATE, p); S.settings = Object.assign({}, DEFAULT_STATE.settings, p.settings || {}); return; } } catch (e) {}
  S = JSON.parse(JSON.stringify(DEFAULT_STATE));
  if (window.FA_CONFIG) { S.settings.webhookUrl = FA_CONFIG.deployWebhookUrl || ""; S.settings.geminiProxyUrl = FA_CONFIG.deployGeminiProxyUrl || ""; }
}
function saveState() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) {} updateSyncBadge(); }
function newProfile(name, gradeKey, avatar, pinHash) {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return {
    studentId: "FA-" + gradeKey.toUpperCase() + "-" + suffix + "-" + Math.random().toString(36).slice(2, 6).toUpperCase(),
    name, gradeKey, avatar, pinHash, starsBy: { math: 0, arabic: 0, english: 0, science: 0, social: 0, higher: 0, mental: 0, discover: 0 },
    coins: 50, attempts: 0, mistakes: 0, lessonMastery: {}, lessonStars: {}, errorLog: [],
    rewardedKeys: {}, adventureBaseline: {}, seenQs: {}, academyId: "", lastActivity: null, createdAt: Date.now(), updatedAt: Date.now()
  };
}
const me = () => S.profiles[S.activeId] || null;
const totalStars = (p) => Object.values(p.starsBy || {}).reduce((a, b) => a + (Number(b) || 0), 0);
function touch(p) { p.updatedAt = Date.now(); }
function award(p, worldId, stars, coins, onceKey) {
  if (!p) return false;
  if (onceKey) { if (p.rewardedKeys[onceKey]) return false; p.rewardedKeys[onceKey] = 1; }
  if (stars) p.starsBy[worldId] = (p.starsBy[worldId] || 0) + stars;
  if (coins) p.coins += coins;
  touch(p); return true;
}

/* ---------- عوالم المنصة ---------- */
const WORLDS = [
  { id: "math", kind: "math", title: "الرياضيات المدرسية", icon: "🧮", color: "#0284C7", desc: "منهج الرياضيات المطور بترميمه ودرسه كاملًا: تشخيصي وتدريب واختبار إتقان ومغامرة تفاعلية لكل صف." },
  { id: "arabic", kind: "subject", subjectId: "arabic", title: "اللغة العربية", icon: "📖", color: "#0F766E", desc: "قراءة وكتابة وإملاء ونحو مبسط من الحروف الأولى حتى إعراب الصف السادس." },
  { id: "english", kind: "subject", subjectId: "english", title: "اللغة الإنجليزية", icon: "🔤", color: "#DB2777", desc: "مفردات وتراكيب Connect وConnect Plus بمطابقة الصورة والكلمة والمعنى." },
  { id: "science", kind: "subject", subjectId: "science", title: "العلوم", icon: "🔬", color: "#4F46E5", desc: "اكتشف الظواهر من حولك: مادة وطاقة وكائنات حية، من الملاحظة إلى التجربة." },
  { id: "social", kind: "subject", subjectId: "social", title: "الدراسات الاجتماعية", icon: "🗺️", color: "#92400E", desc: "وطني مصر تاريخًا وجغرافيا ومواطنة: من الحي والمحافظة إلى الفراعنة وحرب أكتوبر." },
  { id: "higher", kind: "higher", title: "المهارات العليا والأولمبياد", icon: "🧠", color: "#7C3AED", desc: "10 مسارات ذكاء رياضي: ميزان ومنطق وأنماط وألغاز هندسية بأربعة مستويات صعوبة." },
  { id: "mental", kind: "mental", title: "الحساب الذهني والسوروبان", icon: "🧮", color: "#D97706", desc: "عدّاد ياباني تفاعلي ورياضيات فيدا فورية وتحديات سرعة تنمّي الذاكرة البصرية." },
  { id: "discover", kind: "discover", title: "اكتشف والمهارات الحياتية", icon: "🌱", color: "#059669", desc: "12 تطبيقًا لبناء الشخصية: ثقة وتواصل وتعاون وإدارة مشاعر ووقت وسلامة رقمية." },
  { id: "finals", kind: "finals", title: "المراجعات النهائية ونماذج الامتحانات", icon: "🏆", color: "#B45309", desc: "تلخيص ومراجعات ونماذج امتحانات مولّدة تغطي منهج الترم كله في كل المواد — بمؤقت ودرجة وتقرير أخطاء، ونموذج جديد في كل مرة." }
];
const worldById = (id) => WORLDS.find((w) => w.id === id);
const gradeVisible = (g) => S.visibility.grades[g] !== false;
const worldVisible = (id) => S.visibility.worlds[id] !== false;
const GRADE_KEYS = ["g1", "g2", "g3", "g4", "g5", "g6"];

/* إحصائيات عالم مدرسي للبطاقات */
function schoolStats(world, gradeKey) {
  let units = 0, lessons = 0;
  ["term1", "term2"].forEach((t) => { unitsOf(world, gradeKey, t).forEach((u) => { units++; lessons += u.lessons.length; }); });
  return { units, lessons };
}
function unitsOf(world, gradeKey, termKey) {
  if (world.kind === "math") {
    const list = (SCHOOL_CURRICULUM_TREE[termKey] || {})[gradeKey] || [];
    return list.map((u) => ({
      unitId: u.unitId, gameUnitIdx: (typeof u.gameUnitIdx === "number" ? u.gameUnitIdx : 0),
      title: u.unit,
      lessons: (u.lessons || []).map((s) => { const i = s.indexOf("::"); return { id: i > -1 ? s.slice(0, i) : s, title: i > -1 ? s.slice(i + 2) : s }; })
    }));
  }
  const subj = SUBJECT_WORLDS[world.subjectId]; if (!subj) return [];
  const g = subj.grades[gradeKey]; if (!g) return [];
  return (g.units[termKey] || []).map((u, ui) => ({
    unitId: world.subjectId + "-" + gradeKey + "-" + termKey + "-u" + (ui + 1),
    gameUnitIdx: ui,
    title: u.t,
    lessons: u.l.map((title, li) => ({ id: world.subjectId + "-" + gradeKey + "-" + termKey + "-u" + (ui + 1) + "-l" + (li + 1), title }))
  }));
}

/* ---------- الصوت ---------- */
let audioCtx = null;
function beep(kind) {
  if (!S.settings.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = "sine"; o.frequency.value = kind === "ok" ? 880 : 220;
    g.gain.setValueAtTime(0.12, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (kind === "ok" ? 0.35 : 0.22));
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + 0.4);
  } catch (e) {}
}
function speak(text) {
  try {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text).replace(/<[^>]+>/g, ""));
    u.lang = "ar-EG"; u.rate = 0.92; speechSynthesis.speak(u);
  } catch (e) {}
}

/* ---------- المزامنة السحابية ---------- */
function updateSyncBadge() {
  const badge = $("syncBadge"), foot = $("footerSyncState");
  if (!badge) return;
  const n = (S.pendingSync || []).length;
  const configured = !!(S.settings.webhookUrl && S.settings.syncToken);
  if (n > 0) { badge.hidden = false; badge.className = "sync-badge warn"; badge.textContent = "⏳ بانتظار مزامنة " + n + " عملية مع جدول الإنجازات… بياناتك محفوظة على جهازك ولن تضيع."; }
  else if (configured) { badge.hidden = false; badge.className = "sync-badge"; badge.textContent = "✅ المزامنة السحابية مفعّلة — إنجازاتك محفوظة في جدول الأكاديمية."; }
  else badge.hidden = true;
  if (foot) foot.textContent = configured ? (n ? "مزامنة معلّقة: " + n : "متصل بجدول الإنجازات ✓") : "الوضع المحلي (فعّل المزامنة من لوحة المعلم)";
}
function studentPayload(p) {
  return {
    action: "SAVE_STUDENT", token: S.settings.syncToken, studentId: p.studentId, academyId: p.academyId || "", name: p.name,
    gradeKey: p.gradeKey, grade: (GRADE_META[p.gradeKey] || {}).label || p.gradeKey,
    avatar: p.avatar, starsBy: p.starsBy, totalStars: totalStars(p), coins: p.coins,
    attempts: p.attempts, mistakes: p.mistakes, masteryCount: Object.keys(p.lessonMastery || {}).length,
    updatedAt: p.updatedAt
  };
}
function enqueueSync(payload) {
  if (!S.settings.webhookUrl || !S.settings.syncToken) return;
  S.pendingSync = (S.pendingSync || []).filter((x) => !(x.studentId && x.studentId === payload.studentId && x.action === payload.action));
  payload.syncEventId = "sync_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
  S.pendingSync.push(payload);
  if (S.pendingSync.length > 500) S.pendingSync.shift();
  saveState(); flushSync();
}
let syncing = false;
function flushSync() {
  if (syncing || !S.pendingSync.length || !S.settings.webhookUrl) return;
  syncing = true;
  const item = S.pendingSync[0];
  fetch(S.settings.webhookUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(item) })
    .then((r) => r.json()).then((resp) => {
      if (resp && (resp.status === "ok" || resp.status === "inserted" || resp.status === "updated" || resp.status === "config_saved")) {
        S.pendingSync.shift(); saveState();
        if (S.pendingSync.length) setTimeout(flushSync, 350);
      }
    }).catch(() => {}).finally(() => { syncing = false; updateSyncBadge(); });
}
function pullStudent() {
  const p = me(); if (!p || !S.settings.webhookUrl || !S.settings.syncToken) return;
  fetch(S.settings.webhookUrl + "?token=" + encodeURIComponent(S.settings.syncToken) + "&studentId=" + encodeURIComponent(p.studentId))
    .then((r) => r.json()).then((data) => {
      const remote = data && data.student; if (!remote) return;
      if (Number(remote.updatedAt || 0) >= Number(p.updatedAt || 0)) {
        if (remote.academyId && !p.academyId) p.academyId = remote.academyId;
        p.starsBy = Object.assign({}, p.starsBy, remote.starsBy || {});
        p.coins = Math.max(p.coins || 0, Number(remote.coins || 0));
        p.attempts = Math.max(p.attempts || 0, Number(remote.attempts || 0));
        p.mistakes = Math.max(p.mistakes || 0, Number(remote.mistakes || 0));
        saveState(); renderStudentPill();
      }
    }).catch(() => {});
}
window.addEventListener("online", flushSync);

/* ---------- بوابة الطالب ---------- */
const AVATARS = ["🦊", "🐰", "🦁", "🐼", "🚀", "🦉", "🐬", "🦄"];
let gateMode = "existing", gateAvatar = AVATARS[0];
function fillGradeSelect(sel, includePlaceholder) {
  sel.innerHTML = (includePlaceholder ? '<option value="">-- اختر الصف الدراسي --</option>' : "") +
    GRADE_KEYS.filter(gradeVisible).map((g) => '<option value="' + g + '">' + esc(GRADE_META[g].label) + "</option>").join("");
}
function gateError(msg) { const e = $("gateError"); e.hidden = !msg; e.textContent = msg || ""; }
function renderGateSuggestions() {
  const box = $("gateSuggestions"); const g = $("gateGrade").value; const name = $("gateName").value.trim();
  const list = Object.values(S.profiles).filter((p) => gradeVisible(p.gradeKey) && (!g || p.gradeKey === g) && (!name || p.name.includes(name))).slice(0, 6);
  if (!list.length || (name && list.every((p) => p.name !== name))) { box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = list.map((p) => '<div class="sug-item" data-pid="' + esc(p.studentId) + '"><span>' + esc(p.avatar) + " " + esc(p.name) + '</span><span>⭐ ' + fmtNum(totalStars(p), p.gradeKey) + "</span></div>").join("");
  $$(".sug-item", box).forEach((el) => el.addEventListener("click", () => {
    const p = S.profiles[el.dataset.pid]; if (!p) return;
    $("gateName").value = p.name; $("gateGrade").value = p.gradeKey; box.hidden = true;
    $("gatePin").focus();
  }));
}
async function gateEnter() {
  gateError("");
  const name = $("gateName").value.trim();
  const gradeKey = $("gateGrade").value;
  const pin = $("gatePin").value.trim();
  if (!gradeKey) return gateError("اختر صفك الدراسي أولًا يا بطل.");
  if (name.length < 2) return gateError("اكتب اسمك الكامل من فضلك.");
  if (gateMode === "new") {
    if (!/^[0-9٠-٩]{4}$/.test(pin)) return gateError("اختر رقمًا سريًّا من 4 أرقام لحفظ حسابك.");
    const pinHash = await hashPin(pin.replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d)));
    const p = newProfile(name, gradeKey, gateAvatar, pinHash);
    S.profiles[p.studentId] = p; S.activeId = p.studentId; saveState();
    enqueueSync(studentPayload(p));
    toast("🎉 أهلًا بك يا " + name.split(" ")[0] + "! تم إنشاء حسابك بنجاح");
    enterApp();
  } else {
    const found = Object.values(S.profiles).find((p) => p.name === name && p.gradeKey === gradeKey);
    if (!found) return gateError("لم أجد حسابًا بهذا الاسم والصف. جرّب «طالب جديد» أو صحّح الاسم.");
    if (!/^[0-9٠-٩]{4}$/.test(pin)) return gateError("أدخل الرقم السري المكوّن من 4 أرقام.");
    const h = await hashPin(pin.replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d)));
    if (!found.pinHash) {
      // حساب مستورد من السحابة لأول مرة على هذا الجهاز: الرقم المدخل يصبح رقم هذا الجهاز له
      found.pinHash = h; touch(found);
      toast("🔗 تم ربط هذا الجهاز بحسابك السحابي بنجاح");
    } else if (h !== found.pinHash) return gateError("الرقم السري غير صحيح. اسأل المعلم إن نسيته.");
    S.activeId = found.studentId; saveState();
    toast("👋 أهلًا بعودتك يا " + found.name.split(" ")[0]);
    enterApp(); pullStudent();
  }
}
function renderResumeBanner() {
  const p = me(); const box = $("resumeBanner");
  if (!p || !p.lastActivity || !p.lastActivity.title) { box.hidden = true; return; }
  box.hidden = false;
  $("resumeBannerText").textContent = p.lastActivity.title;
}

/* ---------- دخول التطبيق والتنقل ---------- */
let currentView = "hub", currentWorldId = "math";
let subjectCtx = { worldId: "math", termKey: "term1", gradeKey: "g1", unitIdx: 0, mode: "formative" };
function enterApp() {
  const p = me(); if (!p) return;
  $("gateScreen").hidden = true; $("appShell").hidden = false;
  subjectCtx.gradeKey = p.gradeKey;
  document.body.dataset.band = gradeBand(p.gradeKey);
  renderStudentPill(); buildRibbon(); showView("hub");
  setTimeout(flushSync, 600);
}
function renderStudentPill() {
  const p = me(); if (!p) return;
  $("studentPill").innerHTML =
    '<span class="student-pill">' + esc(p.avatar) + " " + esc(p.name) + "</span>" +
    '<span class="student-pill">🎓 ' + esc((GRADE_META[p.gradeKey] || {}).label || "") + "</span>" +
    '<span class="student-pill">⭐ ' + fmtNum(totalStars(p), p.gradeKey) + "</span>" +
    '<span class="student-pill">🪙 ' + fmtNum(p.coins || 0, p.gradeKey) + "</span>";
}
function buildRibbon() {
  const items = [{ id: "hub", title: "البوابة", icon: "🏠", color: "#123A63" }].concat(
    WORLDS.filter((w) => worldVisible(w.id) && (S.adminUnlocked || gradeWorldAllowed(w.id, (me() || {}).gradeKey || "g4"))).map((w) => ({ id: w.id, title: w.title, icon: w.icon, color: w.color })));
  if (S.adminUnlocked) items.push({ id: "admin", title: "لوحة المعلم", icon: "⚙️", color: "#B42338" });
  $("worldRibbon").innerHTML = items.map((w) =>
    '<button type="button" class="qwr-btn" data-world="' + w.id + '" style="--w:' + w.color + '">' + w.icon + " " + esc(w.title) + "</button>").join("");
  $$("#worldRibbon .qwr-btn").forEach((b) => b.addEventListener("click", () => openWorld(b.dataset.world)));
  markRibbon();
}
function markRibbon() {
  const active = currentView === "hub" ? "hub" : (currentView === "subject" ? currentWorldId : currentView);
  $$("#worldRibbon .qwr-btn").forEach((b) => b.classList.toggle("active", b.dataset.world === active));
}
function openWorld(id) {
  if (id === "hub") return showView("hub");
  if (id === "admin") return renderAdmin(), showView("admin");
  if (id === "finals") { renderFinalsHub(); return showView("finals"); }
  currentWorldId = id;
  const w = worldById(id);
  if (!w) return;
  const ctxGrade = subjectCtx.gradeKey || (me() || {}).gradeKey;
  if (!gradeWorldAllowed(id, ctxGrade) && !S.adminUnlocked) { toast("🌟 عالم " + w.title + " يبدأ من الصف الرابع — عوالم صفك بانتظارك في البوابة!"); showView("hub"); return; }
  if (w.kind === "math" || w.kind === "subject") { showView("subject"); renderSubjectWorld(); }
  else if (w.kind === "higher") { showView("higher"); renderHigher(); }
  else if (w.kind === "mental") { showView("mental"); renderMental(); }
  else if (w.kind === "discover") { showView("discover"); renderDiscover(); }
}
function showView(name) {
  currentView = name;
  ["hub", "subject", "higher", "mental", "discover", "leaderboard", "profile", "admin", "finals"].forEach((v) => { $("view-" + v).hidden = v !== name; });
  markRibbon(); window.scrollTo({ top: 0, behavior: S.settings.reducedMotion ? "auto" : "smooth" });
  if (name === "hub") renderHub();
}

/* ---------- البوابة الرئيسية ---------- */
function schoolWorldsProgress(p) {
  return WORLDS.filter((w) => (w.kind === "math" || w.kind === "subject") && gradeWorldAllowed(w.id, p.gradeKey)).map((w) => {
    let total = 0, done = 0;
    ["term1", "term2"].forEach((t) => unitsOf(w, p.gradeKey, t).forEach((u) => u.lessons.forEach((l) => {
      total++;
      if (((p.lessonMastery || {})[l.id] || {}).pct >= 70) done++;
    })));
    return { world: w, total: total, done: done, pct: total ? Math.round((done / total) * 100) : 0 };
  });
}
function findLessonForTopic(worldId, gradeKey, termKey, keyword) {
  const w = worldById(worldId); if (!w || !keyword) return null;
  const tryGrade = (g) => {
    const units = unitsOf(w, g, termKey);
    for (let ui = 0; ui < units.length; ui++) {
      const les = units[ui].lessons.find((l) => (l.title || "").includes(keyword));
      if (les) return { unit: units[ui], unitIdx: ui, lesson: les, gradeKey: g };
    }
    for (let ui = 0; ui < units.length; ui++) {
      if ((units[ui].title || "").includes(keyword) && units[ui].lessons.length) return { unit: units[ui], unitIdx: ui, lesson: units[ui].lessons[0], gradeKey: g };
    }
    return null;
  };
  const first = tryGrade(gradeKey); if (first) return first;
  const band = gradeBand(gradeKey);
  const others = (band === "early" ? ["g1", "g2"] : band === "mid" ? ["g3", "g4"] : ["g5", "g6"]).filter((g) => g !== gradeKey);
  for (const g of others) { const f = tryGrade(g); if (f) return f; }
  return null;
}
function openLessonDirect(worldId, termKey, unit, lesson, gradeKeyOverride) {
  const p = me(); if (!p) return;
  const w = worldById(worldId); if (!w) return;
  const useGrade = gradeKeyOverride || p.gradeKey;
  const units = unitsOf(w, useGrade, termKey);
  const ui = units.findIndex((u) => u.unitId === unit.unitId);
  subjectCtx = { worldId: worldId, termKey: termKey, gradeKey: useGrade, unitIdx: ui >= 0 ? ui : 0, mode: "formative" };
  document.body.dataset.band = gradeBand(useGrade);
  currentWorldId = worldId;
  openWorld(worldId);
  setTimeout(() => { if (currentWorldId === worldId) launchLesson(w, useGrade, termKey, unit, lesson); }, 450);
}
function openLinkedLesson(link) {
  const p = me(); if (!p || !link) return;
  const found = findLessonForTopic(link.world, p.gradeKey, link.term || "term1", link.lessonKeyword || "");
  if (!found) { toast("🔗 الدرس المرتبط سيظهر في منهج صفك قريبًا — تصفح عوالم المواد"); openWorld(link.world); return; }
  openLessonDirect(link.world, link.term || "term1", found.unit, found.lesson, found.gradeKey);
}

function dailyMission(p) {
  const today = new Date().toDateString();
  const rnd = mulberry(hashStr(p.studentId + "|" + today));
  const candidates = [];
  WORLDS.filter((w) => (w.kind === "math" || w.kind === "subject") && gradeWorldAllowed(w.id, p.gradeKey)).forEach((w) => {
    ["term1", "term2"].forEach((t) => unitsOf(w, p.gradeKey, t).forEach((u, ui) => u.lessons.forEach((l) => {
      const m = (p.lessonMastery || {})[l.id];
      if (!m || m.pct < 70) candidates.push({ worldId: w.id, worldTitle: w.title, worldIcon: w.icon, termKey: t, unitIdx: ui, unit: u, lesson: l, weak: !!m && m.pct >= 40 });
    })));
  });
  if (!candidates.length) return null;
  const weak = candidates.filter((c) => c.weak);
  const pool = weak.length ? weak : candidates;
  const pickL = pool[Math.floor(rnd() * pool.length)];
  let life = null;
  const LS = window.FA_LIFESKILLS;
  if (LS && LS.apps) {
    const bandApps = LS.apps.filter((a) => a.band === gradeBand(p.gradeKey));
    const notDone = bandApps.filter((a) => !(p.rewardedKeys || {})["life::" + a.id]);
    if (notDone.length) life = notDone[Math.floor(rnd() * notDone.length)];
  }
  return { lesson: pickL, life: life };
}
function renderHub() {
  const p = me(); if (!p) return;
  const visible = WORLDS.filter((w) => worldVisible(w.id) && gradeWorldAllowed(w.id, p.gradeKey));
  let totalLessons = 0;
  visible.forEach((w) => {
    if (w.kind === "math" || w.kind === "subject") totalLessons += schoolStats(w, p.gradeKey).lessons;
  });
  const resume = p.lastActivity && p.lastActivity.title
    ? '<div class="panel" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div style="flex:1"><strong>▶️ أكمل من حيث توقفت</strong><div style="color:var(--muted);font-weight:700;font-size:13px">' + esc(p.lastActivity.title) + '</div></div><button type="button" class="btn btn-gold btn-sm" id="hubResumeBtn">أكمل الآن</button></div>' : "";
  const mission = dailyMission(p);
  window.__faMission = mission;
  const missionCard = mission ? '<div class="panel mission-card"><h3 style="margin-top:0">🎯 مهمة اليوم يا ' + esc(p.name.split(" ")[0]) + '!</h3>' +
    '<p style="font-weight:700;color:var(--muted);margin:4px 0 12px">اختر مغامرتك اليوم: أكمل درسًا قريبًا من إتقانك، أو تحدَّ نفسك في تطبيق حياتي جديد لصفك.</p>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
    '<button type="button" class="btn btn-primary btn-sm" data-mission-lesson>📚 ' + esc(mission.lesson.worldIcon + " " + mission.lesson.lesson.title) + (mission.lesson.weak ? " (قريب من الإتقان!)" : "") + "</button>" +
    (mission.life ? '<button type="button" class="btn btn-world btn-sm" style="--w:#059669" data-mission-life>🌱 ' + esc(mission.life.icon + " " + mission.life.title) + "</button>" : "") +
    "</div></div>" : "";
  const prog = schoolWorldsProgress(p);
  const progPanel = '<div class="panel"><h3 style="margin-top:0">🗺️ خريطة تقدمك في مواد ' + esc((GRADE_META[p.gradeKey] || {}).label || "") + "</h3>" +
    prog.map((x) => '<div class="bar-row"><span>' + x.world.icon + " " + esc(x.world.title) + '</span><span class="bar-track"><span class="bar-fill" style="--w:' + x.world.color + ";display:block;width:" + x.pct + '%"></span></span><span>' + fmtNum(x.done, p.gradeKey) + "/" + fmtNum(x.total, p.gradeKey) + " (" + fmtNum(x.pct, p.gradeKey) + "%)</span></div>").join("") + "</div>";
  $("view-hub").innerHTML =
    '<div class="hub-hero"><h2>🌍 اختر عالمك التعليمي وانطلق يا ' + esc(p.name.split(" ")[0]) + '!</h2>' +
    "<p>عوالم متكاملة مربوطة بمنهج صفك درسًا بدرس، مع نجوم وكوينز وشهادات إتقان لكل وحدة تكملها.</p>" +
    '<div class="hub-stats"><span class="hub-stat">⭐ نجومي: ' + fmtNum(totalStars(p), p.gradeKey) + '</span><span class="hub-stat">🪙 كوينز: ' + fmtNum(p.coins || 0, p.gradeKey) + "</span>" +
    '<span class="hub-stat">🎓 ' + esc((GRADE_META[p.gradeKey] || {}).label || "") + "</span>" +
    (totalLessons ? '<span class="hub-stat">📚 ' + fmtNum(totalLessons, p.gradeKey) + " درسًا في صفك</span>" : "") + "</div></div>" +
    missionCard + resume + progPanel +
    '<div class="worlds-grid">' + visible.map((w) => {
      let meta = "";
      if (w.kind === "math" || w.kind === "subject") { const s = schoolStats(w, p.gradeKey); meta = "<span>📚 " + fmtNum(s.units, p.gradeKey) + " وحدة</span><span>🎯 " + fmtNum(s.lessons, p.gradeKey) + " درسًا</span>"; }
      else if (w.id === "higher") meta = "<span>🧩 10 مسارات</span><span>🎚️ 4 مستويات</span>";
      else if (w.id === "mental") meta = "<span>🧮 سوروبان</span><span>⚡ فيدا وسرعة</span>";
      else if (w.id === "discover") meta = "<span>🌱 مهارات لصفك</span><span>🎭 مواقف تفاعلية</span>";
      else if (w.id === "finals") meta = "<span>🏆 نماذج مولّدة</span><span>⏱️ بمؤقت</span><span>📊 تقرير أخطاء</span>";
      return '<article class="world-card" style="--w:' + w.color + '">' +
        '<div class="world-card-icon">' + w.icon + "</div><h3>" + esc(w.title) + "</h3><p>" + esc(w.desc) + "</p>" +
        (meta ? '<div class="world-meta">' + meta + "</div>" : "") +
        '<div class="world-stars">⭐ نجومي هنا: ' + fmtNum(p.starsBy[w.id] || 0, p.gradeKey) + "</div>" +
        '<button type="button" class="btn btn-world" data-open-world="' + w.id + '" style="--w:' + w.color + '">ادخل عالم ' + esc(w.title.replace("الرياضيات المدرسية", "الرياضيات")) + " 🚀</button></article>";
    }).join("") + "</div>";
  $$("#view-hub [data-open-world]").forEach((b) => b.addEventListener("click", () => openWorld(b.dataset.openWorld)));
  const rb = $("hubResumeBtn");
  if (rb) rb.addEventListener("click", () => {
    const la = p.lastActivity;
    if (la && la.worldId && worldById(la.worldId)) { currentWorldId = la.worldId; subjectCtx = Object.assign({}, subjectCtx, { worldId: la.worldId, termKey: la.termKey || "term1", gradeKey: la.gradeKey || p.gradeKey, unitIdx: la.unitIdx || 0, mode: la.mode || "formative" }); openWorld(la.worldId); }
    else openWorld("math");
  });
  const mBtn = $("#view-hub [data-mission-lesson]");
  if (mBtn && mission) mBtn.addEventListener("click", () => openLessonDirect(mission.lesson.worldId, mission.lesson.termKey, mission.lesson.unit, mission.lesson.lesson));
  const lBtn = $("#view-hub [data-mission-life]");
  if (lBtn && mission && mission.life) lBtn.addEventListener("click", () => {
    openWorld("discover");
    setTimeout(() => { const c = document.querySelector('[data-life-app="' + mission.life.id + '"]'); if (c) c.click(); }, 500);
  });
}

/* ---------- محرك أسئلة الدروس (مواد ورياضيات) ---------- */
function customQsFor(worldId, gradeKey, termKey, diff) {
  return (S.customQuestions || []).filter((c) => c.world === worldId && (!c.grade || c.grade === gradeKey) && (!termKey || !c.term || c.term === termKey) && (!diff || !c.diff || c.diff === diff))
    .map((c) => ({ q: c.q, opts: c.opts.slice(), a: c.correct, exp: c.exp, hint: c.hint, custom: true }));
}
/* تصنيف مهارات الرياضيات حسب عنوان الدرس (نواتج تعلم + مثال + خطأ شائع + علاج) */
function mathLessonMeta(lessonTitle, gradeKey) {
  const lt = String(lessonTitle || "");
  const cat = (m, outcome, example, err, qs) => ({ match: m, outcome, example, commonError: err, remediation: "راجِع المثال المحلول ثم حاول سؤالًا مشابهًا بأرقام مختلفة قبل الانتقال للسؤال التالي.", qs });
  const cats = [
    cat(["العد", "الخمس خانات", "إطار العشرة", "الآحاد والعشرات", "القيمة المكانية", "الأعداد حتى", "المئات", "الألوف", "الملايين"], "يقرأ الطالب الأعداد ويحدّد القيمة المكانية لكل رقم ويعدّ ويقارن ويرتّب بثقة.", "مثال محلول: قيمة الرقم ٧ في العدد ٧٤٠ هي ٧٠٠ لأنها في خانة المئات.", "الخلط بين اسم الخانة (مئات) وقيمة الرقم فيها (٧٠٠).", [
      { q: "ما قيمة الرقم ٥ في العدد ٥٢٤؟", opts: ["٥٠٠", "٥٠", "٥", "٥٠٠٠"], a: "٥٠٠", exp: "الرقم ٥ في خانة المئات فقيمته ٥٠٠.", hint: "حدّد خانة الرقم أولًا ثم اضرب في قيمتها." },
      { q: "أيُّ الأعداد التالية هو الأكبر؟", opts: ["٧٨٩", "٧٩٨", "٧٨٠", "٧٠٠"], a: "٧٩٨", exp: "قارن خانة العشرات: ٩ أكبر من ٨ ومن ٠." },
      { q: "العدد السابق مباشرة للعدد ٣٠٠ هو…", opts: ["٢٩٩", "٣٠١", "٢٩٠", "٣١٠"], a: "٢٩٩", exp: "قبل ٣٠٠ مباشرة يأتي ٢٩٩." }
    ]),
    cat(["الجمع", "الطرح", "إعادة التجميع", "تكـوين العشرة", "النماذج الشريطية"], "يجمع ويطرح الطالب الأعداد باستراتيجيات مفهومة ويتحقق من إجابته بتقدير الناتج.", "مثال محلول: ٤٨ + ٢٥ = ٤٨ + ٢٠ + ٥ = ٧٣.", "جمع الآحاد مع العشرات مباشرة دون تجميع.", [
      { q: "احسب: ٣٧ + ٢٥ = ؟", opts: ["٦٢", "٥٢", "٧٢", "٦١"], a: "٦٢", exp: "٧+٥=١٢ اكتب ٢ واجمع ١ مع العشرات: ٣+٢+١=٦." },
      { q: "تقدير ناتج ٤٩ + ٢١ قريب من…", opts: ["٧٠", "٦٠", "٨٠", "٥٠"], a: "٧٠", exp: "قرّب ٤٩ إلى ٥٠ فيكون الناتج حوالي ٧٠." },
      { q: "ناتج طرح: ٦٣ − ٢٨ = ؟", opts: ["٣٥", "٤٥", "٢٥", "٩١"], a: "٣٥", exp: "استلف عشرة: ١٣−٨=٥ و٥−٢=٣." }
    ]),
    cat(["الضرب", "المصفوفات", "التجميع", "التوزيع", "الخاصية"], "يفهم الطالب الضرب جمعًا متكررًا ومصفوفات ويستخدم الخواص (الإبدال والتجميع والتوزيع).", "مثال محلول: مصفوفة ٣ صفوف × ٥ أعمدة = ١٥ عنصرًا.", "الخلط بين عدد الصفوف وعدد الأعمدة في المصفوفة.", [
      { q: "مصفوفة بها ٤ صفوف وفي كل صف ٣ عناصر، جملة الضرب هي…", opts: ["٤ × ٣ = ١٢", "٤ + ٣ = ٧", "٣ + ٣ = ٦", "٤ ÷ ٣"], a: "٤ × ٣ = ١٢", exp: "عدد الصفوف × عدد الأعمدة = ١٢." },
      { q: "بخاصية التوزيع: ٧ × ٨ = ٧ × (٥+٣) = ؟", opts: ["٥٦", "٤٨", "٦٤", "٥٤"], a: "٥٦", exp: "٧×٥=٣٥ و٧×٣=٢١ والمجموع ٥٦." },
      { q: "خاصية الإبدال تعني أن ٥ × ٦ تساوي…", opts: ["٦ × ٥", "٥ + ٦", "٦ ÷ ٥", "٥ × ٥"], a: "٦ × ٥", exp: "تبديل العوامل لا يغيّر الناتج: ٣٠." }
    ]),
    cat(["القسمة", "المشاركة", "خارج القسمة", "الباقي"], "يتقن الطالب القسمة مشاركةً عادلة وعلاقتها العكسية بالضرب والتحقق منها.", "مثال محلول: ٢٧ ÷ ٤ = ٦ والباقي ٣ لأن ٦×٤=٢٤ و٢٤+٣=٢٧.", "أن يكون الباقي أكبر من المقسوم عليه وهو مستحيل.", [
      { q: "وزّع معلم ١٨ قلمًا بالتساوي على ٣ طلاب، نصيب كل طالب…", opts: ["٦ أقلام", "٥ أقلام", "٩ أقلام", "٣ أقلام"], a: "٦ أقلام", exp: "١٨ ÷ ٣ = ٦." },
      { q: "أوجد خارج وباقي: ٢٧ ÷ ٤", opts: ["خارج ٦ وباقي ٣", "خارج ٥ وباقي ٧", "خارج ٧ وباقي ٠", "خارج ٦ وباقي ١"], a: "خارج ٦ وباقي ٣", exp: "٤×٦=٢٤ والباقي ٣ وهو أصغر من المقسوم عليه." },
      { q: "جملة الضرب التي تتحقق من ٧٢ ÷ ٨ = ٩ هي…", opts: ["٨ × ٩ = ٧٢", "٨ + ٩ = ١٧", "٧٢ − ٨ = ٦٤", "٧٢ × ٨"], a: "٨ × ٩ = ٧٢", exp: "الضرب عملية عكسية للقسمة." }
    ]),
    cat(["الكسور", "الأعداد الكسرية", "خط الأعداد", "المتكافئة", "النصف", "الربع", "المقام", "البسط"], "يمثّل الطالب الكسور ويكافئها ويقارنها ويجمعها ويطرحها متحدة المقام بثقة.", "مثال محلول: ٢/٥ + ١/٥ = ٣/٥ (نجمع البسطين ويبقى المقام).", "جمع المقامات مع البسطين (٣/١٠) وهذا خطأ شائع.", [
      { q: "الكسر المكافئ لـ ١/٢ هو…", opts: ["٣/٦", "١/٤", "٢/٣", "٣/٤"], a: "٣/٦", exp: "ضرب البسط والمقام في ٣ يعطي ٣/٦." },
      { q: "اجمع: ٢/٧ + ٣/٧ = ؟", opts: ["٥/٧", "٥/١٤", "١/٧", "٦/٧"], a: "٥/٧", exp: "نجمع البسطين والمقام ثابت." },
      { q: "أي كسر يقع بين ٠ و ١؟", opts: ["٣/٤", "٥/٤", "٧/٧", "٩/٣"], a: "٣/٤", exp: "الكسر الحقيقي (بسطه أصغر من مقامه) بين الصفر والواحد." }
    ]),
    cat(["الوقت", "الساعة", "الدقيقة", "المدة", "المنقضي"], "يقرأ الطالب الساعة ويحسب المدة المنقضية بين وقتين بدقة.", "مثال محلول: بدأت ٣:٠٠ وانتهت ٣:٤٥ ⟵ المدة ٤٥ دقيقة.", "الخلط بين عقرب الساعات القصير وعقرب الدقائق الطويل.", [
      { q: "عقرب الساعات عند ٤ وعقرب الدقائق عند ١٢، الوقت هو…", opts: ["٤:٠٠ تمامًا", "١٢:٠٠", "٤:٣٠", "١٢:٤٥"], a: "٤:٠٠ تمامًا", exp: "عقرب الدقائق عند ١٢ يعني تمام الساعة." },
      { q: "كم دقيقة في نصف الساعة؟", opts: ["٣٠ دقيقة", "١٥ دقيقة", "٦٠ دقيقة", "٤٥ دقيقة"], a: "٣٠ دقيقة", exp: "الساعة ٦٠ دقيقة ونصفها ٣٠." },
      { q: "بدأ اللعب ٢:١٥ وانتهى ٣:٠٠، المدة هي…", opts: ["٤٥ دقيقة", "٦٠ دقيقة", "٣٠ دقيقة", "١٥ دقيقة"], a: "٤٥ دقيقة", exp: "من ٢:١٥ إلى ٣:٠٠ = ٤٥ دقيقة." }
    ]),
    cat(["المحيط", "المساحة", "الطول", "العرض", "المتر", "السعة", "الكتلة", "القياس", "الحجم"], "يقيس الطالب الأطوال والسعة والكتلة ويحسب المحيط والمساحة للاشكال البسيطة.", "مثال محلول: محيط مستطيل ٦×٤ هو (٦+٤)×٢ = ٢٠ سم.", "الخلط بين المحيط (حدود الشكل) والمساحة (ما بداخله).", [
      { q: "محيط مستطيل طوله ٦ سم وعرضه ٤ سم هو…", opts: ["٢٠ سم", "٢٤ سم", "١٠ سم", "١٢ سم"], a: "٢٠ سم", exp: "(٦+٤)×٢ = ٢٠ سم." },
      { q: "مساحة مربع طول ضلعه ٥ سم هي…", opts: ["٢٥ سم²", "٢٠ سم", "١٠ سم²", "٢٥ سم"], a: "٢٥ سم²", exp: "٥×٥ = ٢٥ سم² ووحدة المساحة مربعة." },
      { q: "وحدة قياس طول القلم المناسبة هي…", opts: ["السنتيمتر", "المتر", "الكيلومتر", "اللتر"], a: "السنتيمتر", exp: "الأطوال الصغيرة بالسنتيمتر والكبيرة بالمتر." }
    ]),
    cat(["البيانات", "التمثيل البياني", "الأعمدة", "المصور", "الوسيط", "المنوال", "المدى", "الوسط"], "يقرأ الطالب الجداول والرسوم ويحسب مقاييس النزعة المركزية والمدى.", "مثال محلول: وسط (٤،٦،٨) هو (٤+٦+٨)÷٣ = ٦.", "الخلط بين الوسط الحسابي والوسيط والمنوال.", [
      { q: "المدى للقيم (١٥،٨،٢٢،٤،١٩) هو…", opts: ["١٨", "٢٢", "١٥", "١٤"], a: "١٨", exp: "المدى = أكبر − أصغر = ٢٢ − ٤ = ١٨." },
      { q: "القيمة الأكثر تكرارًا تُسمى…", opts: ["المنوال", "الوسط الحسابي", "الوسيط", "المدى"], a: "المنوال", exp: "المنوال هو الأكثر شيوعًا وتكرارًا." },
      { q: "المتوسط الحسابي للأعداد ١٠ و٢٠ و٣٠ هو…", opts: ["٢٠", "١٥", "٢٥", "٣٠"], a: "٢٠", exp: "المجموع ٦٠ ÷ ٣ = ٢٠." }
    ]),
    cat(["الأشكال", "الهندسة", "المجسمات", "المثلث", "الزوايا", "المتوازي", "المتعامد", "التماثل", "المستوى الإحداثي", "الأزواج المرتبة"], "يتعرّف الطالب الأشكال ويصنّفها ويحلّل خواصها ويمثّل النقاط على المستوى.", "مثال محلول: المربع له ٤ أضلاع متساوية و٤ زوايا قائمة.", "الخلط بين خصائص الأشكال المتشابهة كالمربع والمعين.", [
      { q: "أي شكل له ٣ أضلاع و٣ رؤوس؟", opts: ["المثلث", "المربع", "الدائرة", "المستطيل"], a: "المثلث", exp: "المثلث ثلاثة أضلاع وثلاث رؤوس." },
      { q: "مجموع قياسات زوايا المثلث دائمًا…", opts: ["١٨٠°", "٣٦٠°", "٩٠°", "٢٧٠°"], a: "١٨٠°", exp: "قاعدة ثابتة في كل مثلث." },
      { q: "في الزوج المرتب (٤،٧) الإحداثي السيني x يساوي…", opts: ["٤", "٧", "١١", "٢٨"], a: "٤", exp: "السيني أولًا دائمًا (x,y)." }
    ]),
    cat(["النسبة", "المعدل", "المئوية", "العوامل", "المضاعفات", "الأولية", "القاسم", "ع.م.أ", "م.م.أ", "المعادلات", "الجبر", "القيمة المطلقة", "الأعداد الصحيحة", "الأسس", "المتغيرات"], "يستخدم الطالب العوامل والنسب والمعادلات في حل مسائل من الحياة اليومية.", "مثال محلول: ٣٠٪ من ٢٠٠ هو ٣٠×٢ = ٦٠.", "الخلط بين العامل المشترك الأكبر والمضاعف المشترك الأصغر.", [
      { q: "العامل المشترك الأكبر للعددين ٨ و١٢ هو…", opts: ["٤", "٢", "٦", "٢٤"], a: "٤", exp: "أكبر قاسم مشترك يقبل القسمة عليه العددان هو ٤." },
      { q: "٣٠٪ من العدد ٢٠٠ يساوي…", opts: ["٦٠", "٣٠", "٩٠", "١٢٠"], a: "٦٠", exp: "(٣٠÷١٠٠)×٢٠٠ = ٦٠." },
      { q: "حل المعادلة ٤y = ٢٨ قيمة y هي…", opts: ["٧", "٢٤", "٣٢", "١١٢"], a: "٧", exp: "بالقسمة على ٤: y = ٢٨÷٤ = ٧." }
    ]),
    cat(["النقود", "الجنيه", "الشراء", "الباقي", "الأوراق النقدية"], "يتعرّف الطالب فئات النقود المصرية ويجمعها ويحسب الباقي عند الشراء.", "مثال محلول: اشتريت بـ٦٥ ودفعت ١٠٠ فالباقي ٣٥.", "الخلط بين قيمة الورقة النقدية وعدد الأوراق.", [
      { q: "معك ورقة ٥٠ جنيهًا وورقة ٢٠ جنيهًا، المجموع…", opts: ["٧٠ جنيهًا", "٦٠ جنيهًا", "٣٠ جنيهًا", "٨٠ جنيهًا"], a: "٧٠ جنيهًا", exp: "٥٠ + ٢٠ = ٧٠." },
      { q: "اشترى رامي لعبة بـ٦٥ ودفع ١٠٠، الباقي…", opts: ["٣٥ جنيهًا", "٤٥ جنيهًا", "٢٥ جنيهًا", "١٦٥ جنيهًا"], a: "٣٥ جنيهًا", exp: "١٠٠ − ٦٥ = ٣٥." },
      { q: "أي فئة نقدية مصرية موجودة؟", opts: ["٢٠٠ جنيه", "٣ جنيهات", "٧٥ قرشًا ورقية", "٥ جنيهات معدنية"], a: "٢٠٠ جنيه", exp: "الفئات الورقية: ٢٠٠، ١٠٠، ٥٠، ٢٠، ١٠، ٥، ١." }
    ])
  ];
  for (const c of cats) if (c.match.some((k) => lt.includes(k))) return c;
  const isUpper = gradeKey === "g4" || gradeKey === "g5" || gradeKey === "g6";
  return {
    outcome: "يتدرّب الطالب على مهارة هذا الدرس بأسئلة إتقان متدرجة من بنك صفه.",
    example: "نصيحة ذهبية: اقرأ السؤال مرتين، وحدّد المطلوب، ثم تحقق من إجابتك بعملية عكسية.",
    commonError: "التسرّع في الإجابة دون فهم المطلوب.",
    remediation: "ارجع للمثال المحلول في لوحة الدرس، ثم أعد المحاولة بتركيز.",
    qs: [], fallbackGenerated: true, isUpper
  };
}
function generatedMathQs(lessonTitle, gradeKey) {
  const a = 2 + Math.floor(Math.random() * 8), b = 2 + Math.floor(Math.random() * 8);
  const sum = a + b, prod = a * b;
  const upper = gradeKey === "g4" || gradeKey === "g5" || gradeKey === "g6";
  if (upper) return [
    { q: "تطبيق دعم حسابي لدرس «" + lessonTitle + "»: احسب " + a + " × " + b + " = ؟", opts: [String(prod), String(prod + a), String(prod - b), String(prod + 2)], a: String(prod), exp: prod + " هو حاصل ضرب " + a + " في " + b + "." },
    { q: "ما العدد الذي إذا قسمناه على " + a + " كان الناتج " + b + "؟", opts: [String(prod), String(a + b), String(prod - a), String(b)], a: String(prod), exp: prod + " ÷ " + a + " = " + b + " لأن " + a + " × " + b + " = " + prod + "." }
  ];
  return [
    { q: "تدريب دعم حسابي لدرس «" + lessonTitle + "»: احسب " + a + " + " + b + " = ؟", opts: [String(sum), String(sum + 1), String(Math.max(1, sum - 1)), String(sum + 2)], a: String(sum), exp: a + " + " + b + " = " + sum + "." },
    { q: "مع زياد " + sum + " قطع بسكويت، أكل منها " + b + " قطع، كم قطعة بقيت؟", opts: [String(a), String(a + 1), String(Math.max(0, a - 1)), String(a + 2)], a: String(a), exp: sum + " − " + b + " = " + a + "." }
  ];
}
function buildMathLesson(worldId, gradeKey, termKey, lesson) {
  const meta = mathLessonMeta(lesson.title, gradeKey);
  const bank = (LESSON_MASTERY_BANKS[termKey + "_" + gradeKey] || LESSON_MASTERY_BANKS.term1_g1 || []).map((q) => ({ q: q.q, opts: q.opts.slice(), a: q.a, exp: q.exp }));
  const extraMathRoot = (window.FA_EXTRA_BANKS && window.FA_EXTRA_BANKS.math) || {};
  const extraMathBank = ((extraMathRoot.bank || {})[gradeKey] || {})[termKey] || [];
  const mathLessonWords = String(lesson.title || "").split(/[^\u0621-\u064A A-Za-z]+/).filter((w) => w.length >= 3);
  const extraMathScored = extraMathBank.filter((q) => q && q.q && Array.isArray(q.opts)).map((q) => {
    let sc = 0; const hay = (q.skills || "") + " " + q.q;
    mathLessonWords.forEach((w) => { if (hay.includes(w)) sc++; });
    return { q: q, sc: sc };
  }).sort((a, b) => b.sc - a.sc).map((x) => x.q);
  let pool = extraMathScored.concat(meta.qs, bank);
  if (meta.fallbackGenerated || pool.length < 6) pool = pool.concat(generatedMathQs(lesson.title, gradeKey));
  pool = customQsFor(worldId, gradeKey, termKey, null).concat(pool);
  const seen = new Set(); pool = pool.filter((q) => !seen.has(q.q) && seen.add(q.q));
  const rndT = mulberry(hashStr(lesson.id + ":type"));
  const tn = (max) => 2 + Math.floor(rndT() * max);
  const isUpT = gradeKey === "g4" || gradeKey === "g5" || gradeKey === "g6";
  const ta = tn(isUpT ? 12 : 9), tb = tn(9);
  if (isUpT) pool.push({ kind: "type", inputMode: "digits", q: "اكتب الناتج: " + ta + " × " + tb + " = ؟", a: String(ta * tb), exp: ta + " × " + tb + " = " + (ta * tb) + ".", skills: "ضرب كتابة" });
  else if (gradeKey === "g1" || gradeKey === "g2") pool.push({ kind: "type", inputMode: "digits", q: "اكتب الناتج: " + (ta + 3) + " + " + tb + " = ؟", a: String(ta + 3 + tb), exp: (ta + 3) + " + " + tb + " = " + (ta + 3 + tb) + ".", skills: "جمع كتابة" });
  else pool.push({ kind: "type", inputMode: "digits", q: "اكتب الناتج: " + (ta + 4) + " − " + tb + " = ؟", a: String(ta + 4 - tb), exp: (ta + 4) + " − " + tb + " = " + (ta + 4 - tb) + ".", skills: "طرح كتابة" });
  const actMath = (window.FA_ACTIVITIES && window.FA_ACTIVITIES.math && window.FA_ACTIVITIES.math.sortSets && window.FA_ACTIVITIES.math.sortSets[gradeKey]) || [];
  if (actMath.length) { const ss = actMath[hashStr(lesson.id + ":sort") % actMath.length]; pool.push({ kind: "sort", q: ss.q || "صنّف كل عنصر في مكانه الصحيح", categories: ss.categories.slice(), items: ss.items.map((it) => ({ t: it.t, cat: it.cat })), exp: ss.exp || "", skills: "" }); }
  return { questions: pool, meta };
}

/* أسئلة المواد (عربي/إنجليزي/علوم/دراسات) */
function buildSubjectLesson(world, gradeKey, termKey, lesson, unitIdx) {
  const subj = SUBJECT_WORLDS[world.subjectId];
  const g = subj.grades[gradeKey] || subj.grades.g1;
  const extraRoot = (window.FA_EXTRA_BANKS && window.FA_EXTRA_BANKS[world.subjectId]) || {};
  const seed = lesson.id;
  const pickN = (arr, n, s) => seededShuffle(arr, seed + ":" + (s || n)).slice(0, n);
  const dedupeWords = (lists) => { const seen = new Set(); const out = []; lists.forEach((w) => { if (w && !seen.has(w[0])) { seen.add(w[0]); out.push(w); } }); return out; };

  let generated = [];
  if (subj.cardType === "vocab") {
    const words = dedupeWords([].concat(g.words || [], extraRoot.vocabExtra && extraRoot.vocabExtra[gradeKey] || []));
    pickN(words, 2, "m").forEach((w) => {
      const others = words.filter((x) => x[1] !== w[1]);
      generated.push({ q: "ما معنى كلمة «" + w[0] + "»؟", opts: seededShuffle([w[1]].concat(pickN(others, 3, "mo").map((x) => x[1])), seed + w[0] + "m"), a: w[1], exp: "«" + w[0] + "» تعني: " + w[1] + ".", hint: "تذكّر الصورة " + w[2], skills: w[0] });
    });
    pickN(words, 1, "r").forEach((w) => {
      const others = words.filter((x) => x[0] !== w[0]);
      generated.push({ q: "أي كلمة إنجليزية تعني «" + w[1] + "» " + w[2] + "؟", opts: seededShuffle([w[0]].concat(pickN(others, 3, "ro").map((x) => x[0])), seed + w[0] + "r"), a: w[0], exp: "«" + w[1] + "» بالإنجليزية: " + w[0] + ".", skills: w[0] });
    });
    const wp = pickN(words, 1, "pic")[0];
    if (wp) generated.push({ q: "أي كلمة إنجليزية تعني " + wp[2] + "؟", opts: seededShuffle([wp[0]].concat(pickN(words.filter((x) => x[0] !== wp[0]), 3, "po").map((x) => x[0])), seed + "pic"), a: wp[0], exp: wp[2] + " هي «" + wp[0] + "» أي " + wp[1] + ".", skills: wp[0] });
    if (gradeBand(gradeKey) === "early") {
      const pw = pickN(words, 3, "pic3");
      if (pw.length >= 3) generated.push({ kind: "pic", q: "أيُّ صورة تعني «" + pw[0][1] + "»؟", picOpts: pw.map((w) => ({ t: w[0], emoji: w[2] })), a: pw[0][0], exp: "«" + pw[0][1] + "» هي " + pw[0][2] + " أي: " + pw[0][0] + ".", skills: pw[0][0] });
    }
    if (gradeKey !== "g1" && gradeKey !== "g2") {
      const tw = pickN(words, 1, "typew")[0];
      if (tw) generated.push({ kind: "type", inputMode: "latin", q: "اكتب بالحروف الإنجليزية كلمة تعني «" + tw[1] + "» " + tw[2], a: tw[0].toLowerCase(), exp: "الكلمة الصحيحة: " + tw[0] + " أي " + tw[1] + ".", skills: tw[0] });
    }
  } else if (g.words) {
    const words = dedupeWords([].concat(g.words, extraRoot.wordsExtra && extraRoot.wordsExtra[gradeKey] || []));
    const letters = ["ا", "ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ع", "ف", "ق", "ك", "ل", "م", "ن", "هـ", "و", "ي"];
    pickN(words, 1, "w").forEach((w) => {
      const others = words.filter((x) => x[0] !== w[0]);
      generated.push({ q: "أي كلمة تعني: " + w[1] + "؟", opts: seededShuffle([w[0]].concat(pickN(others, 3, "wo").map((x) => x[0])), seed + w[0]), a: w[0], exp: "«" + w[0] + "» هي: " + w[1] + ".", skills: w[0] });
      const distract = seededShuffle(letters.filter((L) => L !== w[2]), seed + "L" + w[0]).slice(0, 3);
      generated.push({ q: "كلمة «" + w[0] + "» تبدأ بحرف…", opts: seededShuffle([w[2]].concat(distract), seed + "lt" + w[0]), a: w[2], exp: "أول حروف «" + w[0] + "» هو «" + w[2] + "-»", skills: w[0] });
    });
  } else {
    const cards = g.cards || [];
    pickN(cards, 2, "c").forEach((c) => {
      const others = cards.filter((x) => x[1] !== c[1]);
      generated.push({ q: "ما المقصود بـ«" + c[0] + "»؟", opts: seededShuffle([c[1]].concat(pickN(others, 3, "co").map((x) => x[1])), seed + c[0]), a: c[1], exp: c[1] + ".", hint: "اربط المصطلح بمعناه الحياتي.", skills: c[0] });
    });
  }

  // البنك الإضافي المنهجي مرتبًا بمطابقة مهاراته مع عنوان الدرس
  const extraBank = ((extraRoot.bank || {})[gradeKey] || {})[termKey] || [];
  const lessonWords = String(lesson.title || "").split(/[^\u0621-\u064A A-Za-z]+/).filter((w) => w.length >= 3);
  const normArTxt = (s) => String(s || "").replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "").replace(/\s+/g, " ").trim();
  const lessonKeyNorm = normArTxt(lesson.title);
  const hitsLesson = (q) => !!(q && q.lesson && lessonKeyNorm.includes(normArTxt(q.lesson)));
  const scored = extraBank.filter((q) => q && q.q && Array.isArray(q.opts)).map((q) => {
    let sc = 0; const hay = (q.skills || "") + " " + q.q;
    if (hitsLesson(q)) sc += 100;
    lessonWords.forEach((w) => { if (hay.includes(w)) sc++; });
    if (typeof q.unit === "number" && q.unit === (unitIdx || 0) + 1) sc += 2;
    return { q: q, sc: sc };
  }).sort((a, b) => b.sc - a.sc).map((x) => x.q);

  // نشاط مطابقة
  let matchQ = null;
  const pairsPool = [];
  if (extraRoot.pairsExtra && extraRoot.pairsExtra[gradeKey]) extraRoot.pairsExtra[gradeKey].forEach((pr) => pairsPool.push([pr[0], pr[1]]));
  if (g.cards) g.cards.forEach((c) => pairsPool.push([c[0], c[1]]));
  if (subj.cardType === "vocab") {
    const words = dedupeWords([].concat(g.words || [], extraRoot.vocabExtra && extraRoot.vocabExtra[gradeKey] || []));
    if (words.length >= 4) { const chosen = pickN(words, 4, "vmatch"); matchQ = { kind: "match", q: "Match each English word with its Arabic meaning — طابِق كل كلمة بمعناها", pairs: chosen.map((w) => [w[0], w[1] + " " + w[2]]), exp: "أحسنت! طابقت الكلمات الإنجليزية بمعانيها العربية.", skills: "" }; }
  } else if (pairsPool.length >= 4) {
    const chosen = pickN(pairsPool, 4, "match");
    matchQ = { kind: "match", q: "طابِق كل مصطلح بتعريفه الصحيح", pairs: chosen, exp: "رائع! وصلت كل مصطلح بتعريفه الصحيح.", skills: "" };
  }

  // نشاط ترتيب كلمات
  let orderQ = null;
  const orderPool = (extraRoot.order || {})[gradeKey] || [];
  if (orderPool.length) {
    const o = orderPool[hashStr(seed) % orderPool.length];
    if (o && Array.isArray(o.parts) && o.parts.length >= 2) orderQ = { kind: "order", q: "رتّب الكلمات لتكوين جملة صحيحة", parts: o.parts.slice(), exp: o.exp || "", skills: "" };
  }

  let sortQ = null;
  const actRoot = (window.FA_ACTIVITIES && window.FA_ACTIVITIES[world.subjectId]) || null;
  const sortSets = (actRoot && actRoot.sortSets && actRoot.sortSets[gradeKey]) || [];
  if (sortSets.length) { const ss = sortSets[hashStr(seed + ":sort") % sortSets.length]; sortQ = { kind: "sort", q: ss.q || "صنّف كل عنصر في مكانه الصحيح", categories: ss.categories.slice(), items: ss.items.map((it) => ({ t: it.t, cat: it.cat })), exp: ss.exp || "", skills: "" }; }
  const bank = (subj.bank[gradeKey] || []).map((q) => ({ q: q.q, opts: q.opts.slice(), a: q.a, exp: q.exp, hint: q.hint || "" }));
  const genScored = generated.map((q) => {
    let sc = 0; const hay = (q.skills || "") + " " + q.q;
    lessonWords.forEach((w) => { if (hay.includes(w)) sc++; });
    return { q: q, sc: sc };
  }).sort((a, b) => b.sc - a.sc);
  const extraHit = scored.filter((q) => hitsLesson(q) || lessonWords.some((w) => (((q.skills || "") + " " + q.q).includes(w))));
  const extraMiss = scored.filter((q) => !extraHit.includes(q));
  const genHit = genScored.filter((x) => x.sc > 0).map((x) => x.q);
  const genMiss = genScored.filter((x) => x.sc === 0).map((x) => x.q);
  let pool = [].concat(
    customQsFor(world.id, gradeKey, termKey, null),
    matchQ ? [matchQ] : [],
    orderQ ? [orderQ] : [],
    sortQ ? [sortQ] : [],
    extraHit,
    genHit,
    extraMiss,
    bank,
    genMiss
  );
  const seenQ = new Set();
  pool = pool.filter((q) => { const s = qSignature(q); if (seenQ.has(s)) return false; seenQ.add(s); return true; });

  const tips = {
    arabic: "اقرأ الجملة كاملة بصوت واضح، وحدّد ركنيها (المبتدأ والخبر أو الفعل وفاعله) قبل الإجابة.",
    english: "تذكّر الكلمة مع صورتها، واقرأ الجملة كاملة قبل اختيار المعنى.",
    science: "اربط كل مصطلح بمثال من حياتك اليومية يحدث فعلًا.",
    social: "اربط المعلومة بمكان تعرفه على الخريطة أو بموقف من تاريخ بلادك."
  };
  return {
    questions: pool,
    meta: {
      outcome: "يتقن الطالب مهارة درس «" + lesson.title + "» ويطبّقها في أسئلة إتقان قصيرة مربوطة بمنهج " + world.title + ".",
      example: tips[world.subjectId] || "",
      commonError: "التسرّع والإجابة قبل قراءة المطلوب كاملًا.",
      remediation: "راجع بطاقة الإتقان في هذا الدرس ثم أعد المحاولة بهدوء."
    }
  };
}
function qSignature(q) {
  if (!q) return "";
  if (q.kind === "order") return "order:" + (q.parts || []).join("|");
  if (q.kind === "match") return "match:" + (q.pairs || []).map((p) => p[0]).join("|");
  return "q:" + (q.q || "");
}

/* ---------- مشغل الاختبار الموحد ---------- */
let quizTimer = null, quizCleanup = null;
function runQuiz(container, cfg) {
  if (quizCleanup) { try { quizCleanup(); } catch (e) {} quizCleanup = null; }
  const p = me(); if (!p) return;
  const mode = cfg.mode || "formative";
  const isExam = mode === "finalExam";
  const examLog = [];
  let examDone = false;
  const examDeadline = isExam && cfg.durationSec ? Date.now() + cfg.durationSec * 1000 : 0;
  const band = document.body.dataset.band || "mid";
  let qs = cfg.questions.slice();
  if (mode === "diagnostic") qs = qs.slice(0, 5);
  let idx = 0, correct = 0, sessionStars = 0, sessionCoins = 0, busy = false, startAt = Date.now();
  let streak = 0, bestStreak = 0;
  const PRAISE = ["أحسنت يا بطل! 🌟", "رائع! إجابة ذكية 🎉", "عبقري! واصل التقدم 🚀", "ممتاز! أنت نجم لامع ✨", "برافو! عقل سريع وفاهم 💡"];
  const ENCOURAGE = ["لا بأس! فكّر مرة أخرى، أنت تقدر 💪", "قريب جدًا! راجِع التلميح وحاول مجددًا 🌱", "كل خطأ خطوة نحو الصواب يا بطل 🌟"];
  let firstAttempts = 0, firstCorrect = 0; const seenFirstTry = new Set();
  function registerFirstTryOnce(isCorrect) {
    if (seenFirstTry.has(idx)) return;
    seenFirstTry.add(idx); firstAttempts++; if (isCorrect) firstCorrect++;
  }
  const tick = setInterval(() => {
    const el = container.querySelector("[data-hud-timer]"); if (!el) return;
    if (isExam && examDeadline) {
      const rem = Math.max(0, Math.ceil((examDeadline - Date.now()) / 1000));
      el.textContent = fmtClock(rem, cfg.gradeKey);
      if (rem <= 0 && !examDone) { idx = qs.length; renderQ(); }
    } else el.textContent = fmtNum(Math.floor((Date.now() - startAt) / 1000), cfg.gradeKey);
  }, 1000);
  quizCleanup = () => clearInterval(tick);
  function mastery() { return firstAttempts ? Math.round((firstCorrect / firstAttempts) * 100) : 100; }
  function setMascot(kind) {
    const msg = container.querySelector("[data-mascot-msg]"); if (!msg) return;
    if (kind === "correct") msg.textContent = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    else if (kind === "wrong") msg.textContent = ENCOURAGE[Math.floor(Math.random() * ENCOURAGE.length)];
  }
  function renderHead() {
    return '<div class="player-head"><h3>' + esc(cfg.title) + '</h3><button type="button" class="btn btn-ghost btn-sm" data-quiz-close>✕ إغلاق</button></div>' +
      (cfg.meta && cfg.meta.outcome ? '<div class="outcome-box">📌 ناتج التعلم: ' + esc(cfg.meta.outcome) + (cfg.meta.example ? "<br><span>📖 " + esc(cfg.meta.example) + "</span>" : "") + "</div>" : "") +
      (cfg.meta && cfg.meta.lifeTip ? '<button type="button" class="life-tip-chip" data-goto-life>🌱 ' + esc(cfg.meta.lifeTip) + "</button>" : "") +
      '<div class="progress-bar"><i style="width:' + Math.round((idx / Math.max(1, qs.length)) * 100) + '%"></i></div>' +
      '<div class="hud"><span class="hud-pill">⭐ <span data-hud-stars>' + fmtNum(sessionStars, cfg.gradeKey) + '</span></span>' +
      '<span class="hud-pill">🔥 سلسلة: <span data-hud-streak>' + fmtNum(streak, cfg.gradeKey) + '</span></span>' +
      '<span class="hud-pill">📊 الإتقان <span data-hud-mastery>' + fmtNum(mastery(), cfg.gradeKey) + '</span>%</span>' +
      '<span class="hud-pill" data-hud-timer-pill>⏱️ <span data-hud-timer>٠</span> ث</span>' +
      '<span class="hud-pill">🏅 السؤال <span data-hud-pos>' + fmtNum(Math.min(idx + 1, qs.length), cfg.gradeKey) + "</span> / " + fmtNum(qs.length, cfg.gradeKey) + "</span></div>" +
      '<div class="mascot-row"><span class="mascot-face" data-mascot-face>' + esc(p.avatar || "🦊") + '</span><span class="mascot-bubble" data-mascot-msg>' + (isExam ? "⏱️ نموذج بمؤقت وكشف درجات في النهاية — أجب بهدوء دون تلميحات!" : "هيا بنا يا بطل! 🎯 ركّز واختر الإجابة الصحيحة") + '</span></div>';
  }
  function showFeedback(text, cls) {
    const f = container.querySelector("[data-feedback]"); if (!f) return;
    f.hidden = false; f.className = "feedback-box " + cls; f.textContent = text;
  }
  function hideFeedback() { const f = container.querySelector("[data-feedback]"); if (f) f.hidden = true; }
  function updateHud() {
    const s = container.querySelector("[data-hud-stars]"); if (s) s.textContent = fmtNum(sessionStars, cfg.gradeKey);
    const st = container.querySelector("[data-hud-streak]"); if (st) st.textContent = fmtNum(streak, cfg.gradeKey);
    const m = container.querySelector("[data-hud-mastery]"); if (m) m.textContent = fmtNum(mastery(), cfg.gradeKey);
    const pr = container.querySelector("[data-hud-pos]"); if (pr) pr.textContent = fmtNum(Math.min(idx + 1, qs.length), cfg.gradeKey);
  }
  function submitAnswer(isCorrect, q, els) {
    els = els || {};
    if (busy) return; busy = true;
    p.attempts++;
    if (isExam) {
      registerFirstTryOnce(isCorrect);
      if (isCorrect) correct++;
      examLog.push({ q: q, correct: !!isCorrect, chosenText: els.chosenText || "", unitIdx: q._unitIdx, unitTitle: q._unitTitle || "", lessonId: q._lessonId || "", lessonTitle: q._lessonTitle || "", lessonObj: q._lessonObj || null, unitObj: q._unitObj || null });
      touch(p); saveState();
      idx++; renderQ();
      return;
    }
    registerFirstTryOnce(isCorrect);
    if (isCorrect) {
      correct++; streak++; bestStreak = Math.max(bestStreak, streak);
      let comboTxt = "";
      if (mode !== "diagnostic") {
        const capLeft = 24 - (p.lessonStars[cfg.lessonId] || 0);
        const gain = Math.max(0, Math.min(3, capLeft));
        p.lessonStars[cfg.lessonId] = (p.lessonStars[cfg.lessonId] || 0) + gain;
        sessionStars += gain; sessionCoins += 10;
        award(p, cfg.worldId, gain, 10);
        if (streak >= 3) { sessionCoins += 5; award(p, cfg.worldId, 0, 5); comboTxt = " 🔥 سلسلة ×" + fmtNum(streak, cfg.gradeKey) + " (+" + fmtNum(5, cfg.gradeKey) + " كوينز حماس!)"; }
      }
      showFeedback("✅ " + PRAISE[Math.floor(Math.random() * PRAISE.length)] + " " + (q.exp || "") + comboTxt, "ok");
      setMascot("correct");
      beep("ok"); touch(p); saveState(); updateHud();
      idx++;
      setTimeout(renderQ, S.settings.reducedMotion ? 700 : 1350);
    } else {
      streak = 0;
      p.mistakes++;
      p.errorLog.unshift({ q: q.q || cfg.lessonTitle, lesson: cfg.lessonTitle, date: new Date().toLocaleDateString("ar-EG") });
      p.errorLog = p.errorLog.slice(0, 50);
      showFeedback("🩺 " + (q.exp || "راجِع الفكرة وحاول مرة أخرى.") + (cfg.meta && cfg.meta.remediation ? " | 💡 العلاج: " + cfg.meta.remediation : ""), "bad");
      setMascot("wrong");
      beep("bad"); touch(p); saveState(); updateHud();
      const delay = els.retryDelay != null ? els.retryDelay : (S.settings.reducedMotion ? 900 : 1500);
      setTimeout(() => { busy = false; if (els.resetWrong) els.resetWrong(); }, delay);
    }
  }
  function bindCommon(q) {
    container.querySelector("[data-quiz-close]").addEventListener("click", () => { container.hidden = true; container.innerHTML = ""; if (quizCleanup) quizCleanup(); if (cfg.onClose) cfg.onClose(); });
    const tts = container.querySelector("[data-tts]");
    if (tts) tts.addEventListener("click", () => speak(q.q || cfg.lessonTitle));
    const hintBtn = container.querySelector("[data-hint]");
    if (hintBtn) hintBtn.addEventListener("click", () => {
      const hintText = q.hint || (q.kind === "order" ? "ابدأ بأول كلمة في الجملة الصحيحة ثم أكمل المعنى." : q.kind === "match" ? "اربط كل بطاقة بما يشبهها من مثال في حياتك." : q.kind === "sort" ? "اسأل نفسك: هذا العنصر من أي مجموعة؟" : q.kind === "type" ? "احسب على مهل خطوة خطوة ثم راجِع الناتج قبل التحقق." : "اقرأ السؤال مرة أخرى وحدّد المطلوب خطوة خطوة.");
      showFeedback("💡 تلميح: " + hintText, "ok");
    });
    const exBtn = container.querySelector("[data-explain]");
    if (exBtn) exBtn.addEventListener("click", () => openTutor({ question: q.q, options: q.opts || [], exp: q.exp, hint: q.hint, lesson: cfg.lessonTitle }));
    const lifeBtn = container.querySelector("[data-goto-life]");
    if (lifeBtn) lifeBtn.addEventListener("click", () => openWorld("discover"));
  }
  function controlsRow() {
    return '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">' +
      '<button type="button" class="btn btn-ghost btn-sm" data-tts>🔊 اقرأ السؤال</button>' +
      (!isExam && mode !== "summative" ? '<button type="button" class="btn btn-ghost btn-sm" data-hint>💡 تلميح</button>' : "") +
      (isExam ? "" : '<button type="button" class="btn btn-ghost btn-sm" data-explain>💬 اشرح لي</button>') + "</div>";
  }
  function bindMcq(q, btnSel) {
    const sel = btnSel || ".opt-btn";
    $$(sel, container).forEach((btn) => btn.addEventListener("click", () => {
      if (busy) return;
      const isCorrect = btn.dataset.opt === q.a;
      if (isExam) {
        $$(sel, container).forEach((b) => { b.disabled = true; });
        btn.style.outline = "3px solid var(--w,#123A63)"; btn.style.outlineOffset = "2px";
      } else {
        $$(sel, container).forEach((b) => { b.disabled = true; if (b.dataset.opt === q.a) b.classList.add("correct"); });
        if (!isCorrect) btn.classList.add("wrong");
      }
      submitAnswer(isCorrect, q, {
        chosenText: btn.dataset.opt,
        resetWrong: () => { hideFeedback(); $$(sel, container).forEach((b) => { b.disabled = false; b.classList.remove("wrong"); }); }
      });
    }));
  }
  function bindOrder(q) {
    let sel = [];
    const pool = seededShuffle(q.parts.map((txt, i) => ({ t: txt, i: i })), "order:" + idx + ":" + q.parts.join("|"));
    const poolBox = container.querySelector("[data-order-pool]");
    const seqBox = container.querySelector("[data-order-seq]");
    const checkBtn = container.querySelector("[data-order-check]");
    const clearBtn = container.querySelector("[data-order-clear]");
    poolBox.innerHTML = pool.map((x) => '<button type="button" class="order-chip" data-order-chip="' + x.i + '">' + esc(x.t) + "</button>").join("");
    function paint() {
      seqBox.innerHTML = sel.length ? sel.map((x, i) => '<span class="order-chip picked">' + esc(x.t) + " <small>(" + (i + 1) + ")</small></span>").join(" ") : '<span style="color:var(--muted);font-weight:700">انقر الكلمات بالترتيب الصحيح…</span>';
      $$("[data-order-chip]", poolBox).forEach((ch) => { const used = sel.some((s) => s.i === +ch.dataset.orderChip); ch.classList.toggle("used", used); ch.disabled = used; });
      checkBtn.disabled = sel.length !== q.parts.length;
    }
    $$("[data-order-chip]", poolBox).forEach((ch) => ch.addEventListener("click", () => {
      if (busy) return;
      const item = pool.find((x) => x.i === +ch.dataset.orderChip);
      if (item && !sel.some((s) => s.i === item.i)) { sel.push(item); paint(); }
    }));
    clearBtn.addEventListener("click", () => { if (busy) return; sel = []; paint(); });
    checkBtn.addEventListener("click", () => {
      if (busy) return;
      const ok = sel.length === q.parts.length && sel.every((x, i) => x.i === i);
      if (ok && !isExam) $$("[data-order-chip]", poolBox).forEach((ch) => ch.classList.add("correct"));
      if (!ok && !isExam) seqBox.classList.add("shake");
      submitAnswer(ok, q, {
        chosenText: sel.map((x) => x.t).join(" "),
        resetWrong: () => { sel = []; seqBox.classList.remove("shake"); hideFeedback(); paint(); }
      });
    });
    paint();
  }
  function bindMatch(q) {
    const left = q.pairs.map((pr, i) => ({ t: pr[0], i: i }));
    const right = seededShuffle(q.pairs.map((pr, i) => ({ t: pr[1], i: i })), "match:" + idx + ":" + q.pairs.map((pr) => pr[0]).join("|"));
    const rightBox = container.querySelector("[data-match-right]");
    const leftBox = container.querySelector("[data-match-left]");
    let chosen = null; const done = new Set(); let allFirst = true;
    leftBox.innerHTML = left.map((x) => '<button type="button" class="match-btn" data-ml="' + x.i + '">' + esc(x.t) + "</button>").join("");
    rightBox.innerHTML = right.map((x) => '<button type="button" class="match-btn" data-mr="' + x.i + '">' + esc(x.t) + "</button>").join("");
    function paint() {
      $$("[data-ml]", leftBox).forEach((b) => { const i2 = +b.dataset.ml; b.classList.toggle("selected", chosen === i2); b.classList.toggle("correct", done.has(i2)); b.disabled = done.has(i2); });
      $$("[data-mr]", rightBox).forEach((b) => { const i2 = +b.dataset.mr; b.classList.toggle("correct", done.has(i2)); b.disabled = done.has(i2); });
    }
    $$("[data-ml]", leftBox).forEach((b) => b.addEventListener("click", () => { if (busy || done.has(+b.dataset.ml)) return; chosen = +b.dataset.ml; paint(); }));
    $$("[data-mr]", rightBox).forEach((b) => b.addEventListener("click", () => {
      if (busy || done.has(+b.dataset.mr)) return;
      const ri = +b.dataset.mr;
      if (chosen == null) { showFeedback("💡 اختر المصطلح من العمود الأول أولًا ثم اختر تعريفه.", "ok"); return; }
      if (ri === chosen) {
        done.add(ri); chosen = null; paint(); beep("ok");
        if (done.size >= q.pairs.length) { registerFirstTryOnce(allFirst); submitAnswer(true, q, {}); }
      } else {
        allFirst = false;
        p.attempts++; p.mistakes++; touch(p); saveState();
        b.classList.add("wrong"); beep("bad");
        showFeedback("🩺 ليستا زوجًا صحيحًا. راجِع معنى المصطلح ثم حاول مرة أخرى.", "bad");
        setTimeout(() => { b.classList.remove("wrong"); hideFeedback(); }, 900);
      }
    }));
    paint();
  }
  function bindSort(q) {
    let pos = 0, allFirst = true, attemptedCurrent = false;
    const itemEl = container.querySelector("[data-sort-item]");
    const progEl = container.querySelector("[data-sort-prog]");
    const catBtns = $$("[data-sort-cat]", container);
    function paint() {
      if (pos >= q.items.length) { itemEl.textContent = "🎉"; progEl.textContent = "اكتمل التصنيف!"; return; }
      attemptedCurrent = false;
      itemEl.textContent = q.items[pos].t;
      progEl.textContent = "عنصر " + (pos + 1) + " من " + q.items.length;
      catBtns.forEach((b) => { b.disabled = false; });
    }
    catBtns.forEach((btn) => btn.addEventListener("click", () => {
      if (busy || pos >= q.items.length) return;
      const chosen = +btn.dataset.sortCat; const it = q.items[pos];
      p.attempts++;
      if (chosen === it.cat) {
        beep("ok");
        btn.classList.add("correct"); btn.disabled = true;
        setTimeout(() => {
          btn.classList.remove("correct"); pos++;
          if (pos >= q.items.length) { registerFirstTryOnce(allFirst); submitAnswer(true, q, {}); }
          else paint();
        }, S.settings.reducedMotion ? 250 : 450);
      } else {
        if (!attemptedCurrent) { attemptedCurrent = true; allFirst = false; }
        p.mistakes++;
        showFeedback("🩺 " + (q.exp || "راجِع تصنيف هذا العنصر وحاول مرة أخرى."), "bad");
        setMascot("wrong");
        beep("bad"); btn.classList.add("wrong");
        setTimeout(() => { btn.classList.remove("wrong"); hideFeedback(); }, 900);
      }
      touch(p); saveState();
    }));
    paint();
  }
  function bindType(q) {
    let entered = "";
    const disp = container.querySelector("[data-type-display]");
    const keysBox = container.querySelector("[data-type-keys]");
    function paint() { disp.textContent = entered || "…"; }
    const keys = q.inputMode === "latin" ? "abcdefghijklmnopqrstuvwxyz".split("") : (q.keys && q.keys.length ? q.keys : (isHindiGrade(cfg.gradeKey) ? ["١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩", "٠"] : ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"]));
    keysBox.innerHTML = keys.map((k) => '<button type="button" class="key-btn" data-key="' + esc(k) + '">' + esc(k) + "</button>").join("") +
      '<button type="button" class="key-btn key-wide" data-key="⌫">⌫ مسح</button><button type="button" class="key-btn key-wide" data-key="C">C</button>';
    $$("[data-key]", keysBox).forEach((b) => b.addEventListener("click", () => {
      if (busy) return;
      const k = b.dataset.key;
      if (k === "⌫") entered = entered.slice(0, -1);
      else if (k === "C") entered = "";
      else if (entered.length < String(q.a || "").length + 3) entered += k;
      paint();
    }));
    container.querySelector("[data-type-check]").addEventListener("click", () => {
      if (busy) return;
      const norm = (s) => String(s || "").trim().toLowerCase().replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d)).replace(/^0+(?=\d)/, "");
      const ok = entered !== "" && norm(entered) === norm(q.a);
      submitAnswer(ok, q, { chosenText: entered, resetWrong: () => { entered = ""; paint(); hideFeedback(); } });
    });
    paint();
  }
  function renderQ() {
    if (idx >= qs.length) return finish();
    busy = false;
    const q = qs[idx];
    let body = "";
    if (q.kind === "order") {
      body = '<p class="q-text" data-q-text>🔤 رتّب الكلمات لتكوين جملة صحيحة</p>' + controlsRow() +
        '<div class="order-seq" data-order-seq></div><div class="order-pool" data-order-pool></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="btn btn-primary btn-sm" data-order-check disabled>✅ تحقق من الجملة</button><button type="button" class="btn btn-ghost btn-sm" data-order-clear>🔁 ابدأ من جديد</button></div>';
    } else if (q.kind === "match") {
      body = '<p class="q-text" data-q-text>🧩 ' + esc(q.q || "طابِق كل مصطلح بتعريفه") + "</p>" + controlsRow() +
        '<div class="match-grid"><div class="match-col" data-match-left></div><div class="match-col" data-match-right></div></div>';
    } else if (q.kind === "sort") {
      body = '<p class="q-text" data-q-text>🧺 صَنِّف كل عنصر في مكانه الصحيح</p>' + controlsRow() +
        '<div class="sort-item-card" data-sort-item>…</div><div class="sort-prog" data-sort-prog></div>' +
        '<div class="sort-cat-btns">' + (q.categories || []).map((c, i) => '<button type="button" class="sort-cat-btn" data-sort-cat="' + i + '">' + esc(c) + "</button>").join("") + "</div>";
    } else if (q.kind === "type") {
      body = '<p class="q-text" data-q-text></p>' + controlsRow() +
        '<div class="type-display" data-type-display>…</div><div class="keypad" data-type-keys></div>' +
        '<button type="button" class="btn btn-primary" data-type-check style="margin-top:10px">✅ تحقق من إجابتي</button>';
    } else if (q.kind === "pic") {
      body = '<p class="q-text" data-q-text></p>' + controlsRow() +
        '<div class="pic-grid">' + (q.picOpts || []).map((o) => '<button type="button" class="pic-btn opt-btn" data-opt="' + esc(o.t) + '"><span class="pic-emoji">' + esc(o.emoji) + "</span><span>" + esc(o.t) + "</span></button>").join("") + "</div>";
    } else {
      body = '<p class="q-text" data-q-text></p>' + controlsRow() +
        '<div class="opts-grid">' + (q.opts || []).map((o) => '<button type="button" class="opt-btn" data-opt="' + esc(o) + '">' + esc(o) + "</button>").join("") + "</div>";
    }
    container.innerHTML = renderHead() + body + '<div class="feedback-box" data-feedback hidden></div>';
    if (q.kind !== "order" && q.kind !== "match" && q.kind !== "sort") container.querySelector("[data-q-text]").textContent = q.q;
    bindCommon(q);
    if (q.kind === "order") bindOrder(q);
    else if (q.kind === "match") bindMatch(q);
    else if (q.kind === "sort") bindSort(q);
    else if (q.kind === "type") bindType(q);
    else if (q.kind === "pic") bindMcq(q, ".pic-btn");
    else bindMcq(q, ".opt-btn");
    if (band === "early" && S.settings.sound) {
      try { setTimeout(() => speak(q.q || q.kind || cfg.lessonTitle), 450); } catch (e) {}
    }
  }
  function finishExam() {
    if (examDone) return; examDone = true;
    if (quizCleanup) { clearInterval(tick); quizCleanup = null; }
    const dur = Math.floor((Date.now() - startAt) / 1000);
    const total = qs.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const rows = qs.map((qq, i) => {
      const rec = examLog[i];
      if (rec && rec.q === qq) return rec;
      return { q: qq, correct: false, chosenText: "", unitIdx: qq._unitIdx, unitTitle: qq._unitTitle || "", lessonId: qq._lessonId || "", lessonTitle: qq._lessonTitle || "", lessonObj: qq._lessonObj || null, unitObj: qq._unitObj || null };
    });
    const byLesson = {};
    rows.forEach((r) => { if (!r.lessonId) return; byLesson[r.lessonId] = byLesson[r.lessonId] || { ok: 0, n: 0, title: r.lessonTitle }; byLesson[r.lessonId].n++; if (r.correct) byLesson[r.lessonId].ok++; });
    Object.keys(byLesson).forEach((lid) => { const g = byLesson[lid]; const lp = Math.round((g.ok / Math.max(1, g.n)) * 100); p.lessonMastery[lid] = { pct: lp, best: Math.max(lp, (p.lessonMastery[lid] || {}).best || 0), mode: "finalExam", title: g.title, world: cfg.worldId, date: new Date().toLocaleDateString("ar-EG") }; });
    p.seenQs = p.seenQs || {};
    const seenKey = cfg.seenKey || ("final|" + cfg.worldId + "|" + cfg.gradeKey + "|" + cfg.termKey);
    const seenArr = new Set(p.seenQs[seenKey] || []);
    rows.forEach((r) => seenArr.add(qSignature(r.q)));
    p.seenQs[seenKey] = Array.from(seenArr).slice(-1200);
    const starsGain = pct >= 90 ? 15 : pct >= 70 ? 10 : pct >= 50 ? 5 : 2;
    const coinsGain = correct * 2;
    award(p, cfg.worldId, starsGain, coinsGain);
    p.lastActivity = { worldId: cfg.worldId, termKey: cfg.termKey, gradeKey: cfg.gradeKey, unitIdx: 0, mode: "finalExam", title: "نموذج امتحان نهائي — " + cfg.lessonTitle };
    touch(p); saveState(); enqueueSync(studentPayload(p)); renderStudentPill();
    const gw = ((window.FA_FINALS && window.FA_FINALS.gradeWords) || []).find((x) => pct >= x.min) || { word: "" };
    const byUnit = {};
    rows.forEach((r) => { const k = r.unitIdx; byUnit[k] = byUnit[k] || { ok: 0, n: 0, title: r.unitTitle, firstLesson: r }; byUnit[k].n++; if (r.correct) byUnit[k].ok++; });
    const unitKeys = Object.keys(byUnit).sort((a, b) => (+a) - (+b));
    const unitBars = unitKeys.map((k) => { const u = byUnit[k]; const up = Math.round((u.ok / Math.max(1, u.n)) * 100); return '<div class="bar-row"><span>' + esc(u.title) + '</span><span class="bar-track"><span class="bar-fill" style="--w:' + esc(cfg.color || "#B45309") + ";display:block;width:" + up + '%"></span></span><span>' + fmtNum(u.ok, cfg.gradeKey) + "/" + fmtNum(u.n, cfg.gradeKey) + " (" + fmtNum(up, cfg.gradeKey) + "%)</span></div>"; }).join("");
    const mistakes = rows.filter((r) => !r.correct);
    const correctTextOf = (qq) => qq.kind === "order" ? (qq.parts || []).join(" ") : qq.kind === "match" ? (qq.pairs || []).map((pr) => pr[0] + " ← " + pr[1]).join(" • ") : (qq.a || "");
    const mistakeHTML = mistakes.length ? unitKeys.map((k) => {
      const ms = mistakes.filter((r) => r.unitIdx === k); if (!ms.length) return "";
      return "<h4 style='margin:14px 0 6px'>" + esc(byUnit[k].title) + "</h4>" + ms.map((r) => '<div class="mini-item" style="display:block;margin-bottom:8px"><strong>' + esc(r.q.q || r.q.kind || "سؤال") + '</strong><br>إجابتك: <span style="color:var(--bad);font-weight:800">' + esc(r.chosenText || "لم تُجب") + "</span><br>الإجابة الصحيحة: " + esc(correctTextOf(r.q)) + (r.q.exp ? "<br><small>" + esc(r.q.exp) + "</small>" : "") + "</div>").join("");
    }).join("") : '<p style="font-weight:800;color:var(--ok)">🎉 لا أخطاء! ورقة كاملة بلا أي خطأ — أحسنت يا بطل!</p>';
    const weakKeys = unitKeys.filter((k) => mistakes.some((r) => r.unitIdx === k)).sort((a, b) => ((byUnit[a].ok / byUnit[a].n) - (byUnit[b].ok / byUnit[b].n)));
    const weak = weakKeys.length ? byUnit[weakKeys[0]] : null;
    container.innerHTML = renderHead() +
      '<div class="finish-box"><div class="big-emoji">' + (pct >= 50 ? "🏆" : "🌱") + '</div><h3>انتهى النموذج! درجتك: ' + fmtNum(pct, cfg.gradeKey) + '% — ' + esc(gw.word) + "</h3>" +
      '<p style="font-weight:800;color:var(--muted)">إجابات صحيحة: ' + fmtNum(correct, cfg.gradeKey) + " / " + fmtNum(total, cfg.gradeKey) + "<br>⭐ نجوم: +" + fmtNum(starsGain, cfg.gradeKey) + " &nbsp;•&nbsp; 🪙 كوينز: +" + fmtNum(coinsGain, cfg.gradeKey) + " &nbsp;•&nbsp; ⏱️ الزمن: " + fmtNum(dur, cfg.gradeKey) + " ثانية</p>" +
      '<div class="panel" style="text-align:right"><h4 style="margin-top:0">📊 نتيجتك في كل وحدة</h4>' + unitBars + "</div>" +
      '<div class="panel" style="text-align:right"><h4 style="margin-top:0">🩺 أخطاؤك للمراجعة (' + fmtNum(mistakes.length, cfg.gradeKey) + ")</h4>" + mistakeHTML + "</div>" +
      '<div class="finish-actions">' +
      '<button type="button" class="btn btn-gold" data-final-new>🎲 نموذج جديد بأسئلة مختلفة</button>' +
      (weak && weak.firstLesson && weak.firstLesson.lessonObj ? '<button type="button" class="btn btn-primary" data-final-review>📚 راجِع وحدة: ' + esc(weak.title) + "</button>" : "") +
      '<button type="button" class="btn btn-ghost" data-final-print>🖨️ طباعة النتيجة</button>' +
      '<button type="button" class="btn btn-ghost" data-final-back>عودة لقسم المراجعات</button></div></div>';
    const newBtn = container.querySelector("[data-final-new]");
    if (newBtn) newBtn.addEventListener("click", () => { if (cfg.onNewExam) cfg.onNewExam(); });
    const revBtn = container.querySelector("[data-final-review]");
    if (revBtn && weak) revBtn.addEventListener("click", () => openLessonDirect(cfg.worldId, cfg.termKey, weak.firstLesson.unitObj, weak.firstLesson.lessonObj));
    container.querySelector("[data-final-print]").addEventListener("click", () => printHTML(container.innerHTML));
    container.querySelector("[data-final-back]").addEventListener("click", () => { container.hidden = true; container.innerHTML = ""; const fh = $("finalsHome"); if (fh) { fh.hidden = false; renderFinalsHub(); } showView("finals"); });
    beep(pct >= 50 ? "ok" : "bad");
  }
  function finish() {
    if (isExam) return finishExam();
    if (quizCleanup) { clearInterval(tick); quizCleanup = null; }
    const pct = qs.length ? Math.round((correct / qs.length) * 100) : 0;
    const dur = Math.floor((Date.now() - startAt) / 1000);
    p.lessonMastery[cfg.lessonId] = { pct, best: Math.max(pct, (p.lessonMastery[cfg.lessonId] || {}).best || 0), mode, title: cfg.lessonTitle, world: cfg.worldId, date: new Date().toLocaleDateString("ar-EG") };
    p.lastActivity = { worldId: cfg.worldId, termKey: cfg.termKey, gradeKey: cfg.gradeKey, unitIdx: cfg.unitIdx || 0, mode, title: (worldById(cfg.worldId) || {}).title + " — " + cfg.lessonTitle };
    touch(p); saveState(); enqueueSync(studentPayload(p)); renderStudentPill();
    const passed = pct >= 70;
    container.innerHTML = renderHead() +
      '<div class="finish-box"><div class="big-emoji">' + (passed ? "🏆" : "🌱") + "</div>" +
      "<h3>" + (passed ? "رائع يا بطل! أتممت الدرس بنجاح" : "محاولة طيبة! واصل التدريب وستتقنه") + "</h3>" +
      '<p style="font-weight:800;color:var(--muted)">درجة الإتقان: ' + fmtNum(pct, cfg.gradeKey) + '% &nbsp;•&nbsp; إجابات صحيحة: ' + fmtNum(correct, cfg.gradeKey) + " / " + fmtNum(qs.length, cfg.gradeKey) +
      "<br>⭐ نجوم الجلسة: +" + fmtNum(sessionStars, cfg.gradeKey) + " &nbsp;•&nbsp; 🪙 كوينز: +" + fmtNum(sessionCoins, cfg.gradeKey) + " &nbsp;•&nbsp; ⏱️ " + fmtNum(dur, cfg.gradeKey) + " ثانية" +
      (bestStreak >= 3 ? "<br>🔥 أطول سلسلة إجابات صحيحة: " + fmtNum(bestStreak, cfg.gradeKey) : "") + "</p>" +
      '<div class="finish-actions">' +
      (mode === "summative" && passed ? '<button type="button" class="btn btn-gold" data-cert>🏅 شهادة الإتقان</button>' : "") +
      '<button type="button" class="btn btn-primary" data-retry>🔁 العب مرة أخرى</button>' +
      '<button type="button" class="btn btn-ghost" data-close-finish>اختر درسًا آخر</button></div></div>';
    const certBtn = container.querySelector("[data-cert]");
    if (certBtn) certBtn.addEventListener("click", () => showCertificate({ student: p, worldTitle: (worldById(cfg.worldId) || {}).title, lesson: cfg.lessonTitle, pct, stars: sessionStars }));
    container.querySelector("[data-retry]").addEventListener("click", () => runQuiz(container, cfg));
    container.querySelector("[data-close-finish]").addEventListener("click", () => { container.hidden = true; container.innerHTML = ""; if (cfg.onClose) cfg.onClose(); });
    const closeBtn = container.querySelector("[data-quiz-close]");
    if (closeBtn) closeBtn.addEventListener("click", () => { container.hidden = true; container.innerHTML = ""; if (cfg.onClose) cfg.onClose(); });
    beep(passed ? "ok" : "bad");
  }
  container.hidden = false;
  renderQ();
  container.scrollIntoView({ behavior: S.settings.reducedMotion ? "auto" : "smooth", block: "start" });
}

/* ---------- المراجعات النهائية ونماذج الامتحانات المولّدة ---------- */
let finalsCtx = { termKey: "term1", subjectId: null };
function finalSubjectWorlds(gradeKey) {
  const list = [worldById("math"), worldById("arabic"), worldById("english")];
  if (!isHindiGrade(gradeKey)) list.push(worldById("science"), worldById("social"));
  return list.filter(Boolean);
}
function finalVariantItems(subjectWorldId, gradeKey) {
  const subj = SUBJECT_WORLDS[subjectWorldId]; const g = subj && subj.grades[gradeKey];
  const items = [];
  const push = (t, d) => { if (t && d) items.push({ term: String(t), def: String(d) }); };
  if (g && g.words) g.words.forEach((w) => push(w[0], w[1]));
  if (g && g.cards) g.cards.forEach((c) => push(c[0], c[1]));
  const root = (window.FA_EXTRA_BANKS && window.FA_EXTRA_BANKS[subjectWorldId]) || {};
  (root.wordsExtra && root.wordsExtra[gradeKey] || []).forEach((w) => push(w[0], w[1]));
  (root.vocabExtra && root.vocabExtra[gradeKey] || []).forEach((w) => push(w[0], w[1]));
  (root.pairsExtra && root.pairsExtra[gradeKey] || []).forEach((pr) => push(pr[0], pr[1]));
  const seen = new Set();
  return items.filter((it) => !seen.has(it.term) && seen.add(it.term));
}
function generateMathVariants(gradeKey, termKey, seedStr, units) {
  if (!units || !units.length) return [];
  const gnum = parseInt(String(gradeKey).replace("g", ""), 10) || 1;
  const rng = mulberry(hashStr(seedStr + ":mathvar:" + gradeKey + ":" + termKey));
  const out = [];
  const names = ["أحمد", "مريم", "يوسف", "فاطمة", "عمر", "نور", "خالد", "سلمى", "ليلى", "حسن"];
  const objs = ["تفاحة", "كتابًا", "قلمًا", "كرة", "برتقالة", "لعبة", "قصّة"];
  const ri = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
  const dec = (x) => String(Math.round(x * 100) / 100);
  const pushMc = (q, a, exp, ui, skills) => {
    const aNum = typeof a === "number" ? a : parseFloat(a);
    const cand = [aNum, aNum + ri(1, 3), Math.max(0, aNum - ri(1, 3)), aNum + ri(4, 12)];
    const opts = [...new Set(cand.map((x) => dec(x)))];
    let guard = 0;
    while (opts.length < 4 && guard++ < 24) { const v = dec(aNum + ri(1, 20)); if (!opts.includes(v)) opts.push(v); }
    if (opts.length < 3) return;
    out.push({ q, opts: seededShuffle(opts, seedStr + ":mo:" + q), a: dec(aNum), exp, hint: "احسب على مهل خطوة خطوة ثم راجِع الناتج.", skills: skills || "مسائل مولّدة", _unitIdx: ui });
  };
  for (let i = 0; i < 48; i++) {
    const ui = i % units.length;
    const nm = names[ri(0, names.length - 1)], ob = objs[ri(0, objs.length - 1)];
    if (gnum <= 2) {
      const kind = i % 4;
      if (kind === 0) { const a = ri(3, 60), b = ri(2, 40); pushMc("اجمع: " + a + " + " + b + " = ؟", a + b, a + " + " + b + " = " + (a + b) + ".", ui, "جمع مولّد"); }
      else if (kind === 1) { const a = ri(20, 90), b = ri(2, a - 1); pushMc("اطرح: " + a + " − " + b + " = ؟", a - b, a + " − " + b + " = " + (a - b) + ".", ui, "طرح مولّد"); }
      else if (kind === 2) { const had = ri(2, 20), bought = ri(2, 20); pushMc("مع " + nm + " " + had + " " + ob + "، واشترى " + bought + " أخرى. كم أصبح معه؟", had + bought, had + " + " + bought + " = " + (had + bought) + ".", ui, "مسألة كلامية"); }
      else { let a = ri(11, 99), b = ri(11, 99); if (a === b) b = a + 1; pushMc("أيُّ عدد أكبر: " + a + " أم " + b + "؟", Math.max(a, b), "الأكبر هو " + Math.max(a, b) + ".", ui, "مقارنة أعداد"); }
    } else if (gnum <= 4) {
      const kind = i % 5;
      if (kind === 0) { const a = ri(2, 9), b = ri(2, 9); pushMc("احسب: " + a + " × " + b + " = ؟", a * b, a + " × " + b + " = " + (a * b) + ".", ui, "ضرب مولّد"); }
      else if (kind === 1) { const b = ri(2, 9), c = ri(2, 9); pushMc("احسب: " + (b * c) + " ÷ " + b + " = ؟", c, (b * c) + " ÷ " + b + " = " + c + " لأن " + b + " × " + c + " = " + (b * c) + ".", ui, "قسمة مولّدة"); }
      else if (kind === 2) { const groups = ri(2, 9), each = ri(2, 18); pushMc("مع " + nm + " " + groups + " علبًا، في كل علبة " + each + " " + ob + ". كم العدد الكلي؟", groups * each, groups + " × " + each + " = " + (groups * each) + ".", ui, "مسألة ضرب"); }
      else if (kind === 3) { const a = ri(102, 989); const d = String(a).split(""); const pos = ri(0, 2); const placeVal = [100, 10, 1][pos]; pushMc("ما قيمة الرقم " + d[pos] + " في العدد " + a + "؟", (+d[pos]) * placeVal, "الرقم " + d[pos] + " في خانة " + (pos === 0 ? "المئات" : pos === 1 ? "العشرات" : "الآحاد") + " فقيمته " + ((+d[pos]) * placeVal) + ".", ui, "قيمة مكانية"); }
      else { const a = ri(120, 850), b = ri(25, 180); pushMc("احسب: " + a + " + " + b + " = ؟", a + b, a + " + " + b + " = " + (a + b) + ".", ui, "جمع ثلاثي"); }
    } else {
      const kind = i % 5;
      if (kind === 0) { const a = ri(12, 480) / 10, b = ri(5, 260) / 10; pushMc("اجمع أو اطرح بدقة: " + dec(a) + " + " + dec(b) + " = ؟", Math.round((a + b) * 100) / 100, dec(a) + " + " + dec(b) + " = " + dec(a + b) + ".", ui, "كسور عشرية"); }
      else if (kind === 1) { const a = ri(2, 15), b = ri(11, 99) / 10; pushMc("احسب: " + a + " × " + dec(b) + " = ؟", Math.round(a * b * 100) / 100, a + " × " + dec(b) + " = " + dec(a * b) + ".", ui, "ضرب عشري"); }
      else if (kind === 2) { const base = ri(40, 400), pct = [10, 20, 25, 50][ri(0, 3)]; pushMc("ما قيمة " + pct + "% من " + base + "؟", base * pct / 100, pct + "% من " + base + " = " + dec(base * pct / 100) + ".", ui, "نسبة مئوية"); }
      else if (kind === 3) { const x1 = ri(2, 12), x2 = ri(2, 12); const g = (a, b) => b ? g(b, a % b) : a; const ans = g(x1 * ri(1, 4), x2 * ri(1, 4)); pushMc("ما العامل المشترك الأكبر للعددين " + (x1 * 2) + " و " + (x2 * 2) + "؟", g(x1 * 2, x2 * 2), "العوامل المشتركة الأكبر = " + g(x1 * 2, x2 * 2) + ".", ui, "عوامل أولية"); }
      else { const d = ri(3, 12), n1 = ri(1, d - 1), n2 = ri(1, d - 1); pushMc("اجمع: " + n1 + "/" + d + " + " + n2 + "/" + d + " = ؟ (اكتب البسط فقط بعد التوحيد)", n1 + n2, n1 + "/" + d + " + " + n2 + "/" + d + " = " + (n1 + n2) + "/" + d + " فالبسط " + (n1 + n2) + ".", ui, "جمع كسور"); }
    }
  }
  return out;
}
function generateFinalVariants(subjectWorldId, gradeKey, termKey, seedStr, units) {
  const seed = seedStr || "final";
  if (subjectWorldId === "math") return generateMathVariants(gradeKey, termKey, seed, units);
  const items = finalVariantItems(subjectWorldId, gradeKey);
  if (!items.length || !units || !units.length) return [];
  const rng = mulberry(hashStr(seed + ":variants:" + subjectWorldId + ":" + gradeKey + ":" + termKey));
  const pickN = (exclude, n, key, field) => {
    const r2 = mulberry(hashStr(seed + ":dist:" + key));
    const cand = items.map((i) => i[field]).filter((d) => d !== exclude);
    const out = [];
    while (out.length < n && cand.length) { const d = cand.splice(Math.floor(r2() * cand.length), 1)[0]; if (!out.includes(d)) out.push(d); }
    return out;
  };
  const unitFor = (it, idx) => {
    const hay = it.term + " " + it.def;
    for (let ui = 0; ui < units.length; ui++) {
      const hit = units[ui].lessons.some((l) => String(l.title).split(/[^\u0621-\u064A A-Za-z]+/).filter((w) => w.length >= 3).some((w) => hay.includes(w)));
      if (hit) return ui;
    }
    return idx % units.length;
  };
  const templates = [(t) => "ما معنى كلمة «" + t + "»؟", (t) => "أيُّ تعريف صحيح للمصطلح «" + t + "»؟", (t) => "اختر المعنى الصحيح لكلمة «" + t + "»:"];
  const out = [];
  items.forEach((it, idx) => {
    const ui = unitFor(it, idx);
    const lt = templates[Math.floor(rng() * templates.length)];
    const dOpts = pickDefsSafe(it.def, 3, items, seed, it.term + ":m");
    if (dOpts.length >= 2) out.push({ q: lt(it.term), opts: seededShuffle([it.def].concat(dOpts), seed + ":vm:" + it.term), a: it.def, exp: "«" + it.term + "» تعني: " + it.def + ".", hint: "فكّر في موقف من حياتك يوضح هذا المعنى.", skills: it.term, _unitIdx: ui });
    const tOpts = pickTermsSafe(it.term, 3, items, seed, it.term + ":t");
    if (tOpts.length >= 2) out.push({ q: "أيُّ مصطلح يعني: " + it.def + "؟", opts: seededShuffle([it.term].concat(tOpts), seed + ":vt:" + it.term), a: it.term, exp: "المصطلح الذي يعني «" + it.def + "» هو «" + it.term + "».", hint: "اقرأ التعريف جيدًا وابحث عن الكلمة المطابقة.", skills: it.term, _unitIdx: ui });
    const isTrue = rng() < 0.5;
    const shownDef = isTrue ? it.def : (pickDefsSafe(it.def, 1, items, seed, it.term + ":tf")[0] || it.def);
    out.push({ kind: "tf", q: "«" + it.term + "» تعني: " + shownDef + ".", opts: ["صح", "خطأ"], a: isTrue ? "صح" : "خطأ", exp: isTrue ? "عبارة صحيحة: «" + it.term + "» تعني «" + it.def + "»." : "عبارة خاطئة: «" + it.term + "» تعني «" + it.def + "».", hint: "قارن التعريف المعروض بالمعنى الحقيقي للمصطلح.", skills: it.term, _unitIdx: ui });
  });
  return out;
}
function pickDefsSafe(excludeDef, n, items, seed, key) {
  const r2 = mulberry(hashStr(seed + ":ddef:" + key));
  const cand = items.map((i) => i.def).filter((d) => d !== excludeDef);
  const out = [];
  while (out.length < n && cand.length) { const d = cand.splice(Math.floor(r2() * cand.length), 1)[0]; if (!out.includes(d)) out.push(d); }
  return out;
}
function pickTermsSafe(excludeTerm, n, items, seed, key) {
  const r2 = mulberry(hashStr(seed + ":dterm:" + key));
  const cand = items.map((i) => i.term).filter((t) => t !== excludeTerm);
  const out = [];
  while (out.length < n && cand.length) { const t = cand.splice(Math.floor(r2() * cand.length), 1)[0]; if (!out.includes(t)) out.push(t); }
  return out;
}
function buildFinalPool(subjectWorldId, gradeKey, termKey, seedStr) {
  const world = worldById(subjectWorldId); if (!world) return { pool: [], units: [] };
  const units = unitsOf(world, gradeKey, termKey);
  const pool = []; const seenSig = new Set();
  units.forEach((unit, ui) => {
    unit.lessons.forEach((lesson) => {
      let built = null;
      try { built = world.kind === "math" ? buildMathLesson(world.id, gradeKey, termKey, lesson) : buildSubjectLesson(world, gradeKey, termKey, lesson, ui); } catch (e) { built = null; }
      ((built && built.questions) || []).forEach((q) => {
        if (!q || (!q.q && q.kind !== "order" && q.kind !== "match" && q.kind !== "sort")) return;
        const kind = q.kind || "mc";
        if (!["mc", "tf", "type", "pic", "order"].includes(kind)) return;
        const sig = qSignature(q); if (!sig || seenSig.has(sig)) return; seenSig.add(sig);
        pool.push(Object.assign({}, q, { _unitIdx: ui, _unitTitle: unit.title, _lessonId: lesson.id, _lessonTitle: lesson.title, _lessonObj: lesson, _unitObj: unit }));
      });
    });
  });
  (generateFinalVariants(subjectWorldId, gradeKey, termKey, seedStr || "final", units) || []).forEach((q) => {
    const sig = qSignature(q); if (!sig || seenSig.has(sig)) return; seenSig.add(sig);
    const unit = units[q._unitIdx] || units[0];
    const lesson = unit ? (unit.lessons.find((l) => l.title === q._lessonTitle) || unit.lessons[0]) : null;
    pool.push(Object.assign({}, q, { _unitTitle: unit ? unit.title : "", _lessonId: lesson ? lesson.id : "", _lessonTitle: lesson ? lesson.title : (q._lessonTitle || ""), _lessonObj: lesson || null, _unitObj: unit || null }));
  });
  return { pool, units };
}
function sampleFinalQuestions(subjectWorldId, gradeKey, termKey, count, seedStr) {
  const p = me();
  const built = buildFinalPool(subjectWorldId, gradeKey, termKey, seedStr);
  const pool = built.pool;
  if (p) { p.seenQs = p.seenQs || {}; }
  const seenKey = "final|" + subjectWorldId + "|" + gradeKey + "|" + termKey;
  const seen = new Set(p ? (p.seenQs[seenKey] || []) : []);
  const byUnit = {};
  pool.forEach((q) => { (byUnit[q._unitIdx] = byUnit[q._unitIdx] || []).push(q); });
  const unitIdxs = Object.keys(byUnit).map(Number);
  unitIdxs.forEach((ui) => {
    const arr = byUnit[ui];
    const unseen = arr.filter((q) => !seen.has(qSignature(q)));
    const seenPart = arr.filter((q) => seen.has(qSignature(q)));
    byUnit[ui] = seededShuffle(unseen, seedStr + ":u" + ui).concat(seededShuffle(seenPart, seedStr + ":s" + ui));
  });
  const orderUnits = seededShuffle(unitIdxs.slice(), seedStr + ":units");
  const picked = []; const used = new Set();
  let round = 0;
  while (picked.length < count) {
    let progressed = false;
    for (const ui of orderUnits) {
      if (picked.length >= count) break;
      const arr = byUnit[ui];
      if (round < arr.length) { const q = arr[round]; const sg = qSignature(q); if (!used.has(sg)) { used.add(sg); picked.push(q); progressed = true; } }
    }
    round++; if (!progressed) break;
  }
  const band = gradeBand(gradeKey);
  return picked.map((q) => {
    let qq = Object.assign({}, q);
    if (band === "early" && !qq.kind && Array.isArray(qq.opts) && qq.opts.length > 3) {
      const distract = seededShuffle(qq.opts.filter((o) => o !== qq.a), seedStr + ":early:" + qq.q).slice(0, 2);
      qq.opts = seededShuffle([qq.a].concat(distract), seedStr + ":opts:" + qq.q);
    } else if (!qq.kind && Array.isArray(qq.opts) && qq.opts.length > 1) {
      qq.opts = seededShuffle(qq.opts.slice(), seedStr + ":opts:" + qq.q);
    }
    qq = normalizeQuestionForGrade(qq, gradeKey, subjectWorldId);
    return Object.assign({}, qq, { _unitIdx: q._unitIdx, _unitTitle: q._unitTitle, _lessonId: q._lessonId, _lessonTitle: q._lessonTitle, _lessonObj: q._lessonObj, _unitObj: q._unitObj });
  });
}
function buildFinalSummary(subjectWorldId, gradeKey, termKey) {
  const built = buildFinalPool(subjectWorldId, gradeKey, termKey, "summary:" + subjectWorldId + ":" + gradeKey + ":" + termKey);
  const byUnit = {};
  built.pool.forEach((q) => {
    const k = q._unitIdx; byUnit[k] = byUnit[k] || { skills: {} };
    String(q.skills || "").split(/[,\s]+/).forEach((w) => { w = w.trim(); if (w.length >= 3) byUnit[k].skills[w] = (byUnit[k].skills[w] || 0) + 1; });
  });
  return built.units.map((u, ui) => ({
    title: u.title,
    lessons: u.lessons.map((l) => l.title),
    skills: Object.keys((byUnit[ui] || {}).skills || {}).sort((a, b) => byUnit[ui].skills[b] - byUnit[ui].skills[a]).slice(0, 10)
  }));
}
function finalDetailHTML(subjectWorldId, gradeKey, termKey) {
  const w = worldById(subjectWorldId); if (!w) return "";
  const F = window.FA_FINALS || {};
  const sum = buildFinalSummary(subjectWorldId, gradeKey, termKey);
  const tip = (F.tips || {})[w.subjectId || w.id] || "";
  const unitsHTML = sum.map((u) => '<details class="panel" style="margin-bottom:10px"><summary style="cursor:pointer;font-weight:800">' + esc(u.title) + ' <span style="color:var(--muted)">(' + fmtNum(u.lessons.length, gradeKey) + ' دروس)</span></summary><div style="margin-top:8px"><strong>🎯 الدروس:</strong><br>' + u.lessons.map((x) => esc(x)).join(" • ") + (u.skills.length ? '<br><strong>🔑 مهارات مفتاحية يركز عليها النموذج:</strong><br>' + u.skills.map((x) => esc(x)).join(" • ") : "") + "</div></details>").join("");
  return '<div id="finalsDetail" style="margin-top:18px"><div class="hub-hero" style="--w:' + w.color + '"><h2>' + w.icon + " تلخيص منهج " + esc(w.title) + " — " + (termKey === "term1" ? "الترم الأول" : "الترم الثاني") + '</h2><p>' + esc((F.blueprint || {})[w.subjectId || w.id] || "") + "</p>" + (tip ? '<p style="font-weight:800">💡 ' + esc(tip) + "</p>" : "") + '<button type="button" class="btn btn-gold" data-final-exam-now="' + w.id + '">🏆 ابدأ نموذج امتحان الآن</button></div>' + unitsHTML + "</div>";
}
function renderFinalsHub() {
  const p = me(); const home = $("finalsHome"); if (!p || !home) return;
  const gradeKey = p.gradeKey; const termKey = finalsCtx.termKey || "term1";
  const F = window.FA_FINALS || {};
  const band = gradeBand(gradeKey);
  const count = (F.counts || {})[band] || 20;
  const mins = Math.round(((F.durations || {})[band] || 1800) / 60);
  const subjects = finalSubjectWorlds(gradeKey);
  if (finalsCtx.subjectId && !subjects.some((w) => w.id === finalsCtx.subjectId)) finalsCtx.subjectId = null;
  const cards = subjects.map((w) => {
    const units = unitsOf(w, gradeKey, termKey);
    const nLessons = units.reduce((a, u) => a + u.lessons.length, 0);
    return '<article class="world-card" style="--w:' + w.color + '"><div class="world-card-icon">' + w.icon + '</div><h3>' + esc(w.title) + '</h3><p>' + esc((F.blueprint || {})[w.subjectId || w.id] || w.desc) + '</p><div class="world-meta"><span>📚 ' + fmtNum(units.length, gradeKey) + ' وحدة</span><span>🎯 ' + fmtNum(nLessons, gradeKey) + ' درسًا</span><span>📝 ' + fmtNum(count, gradeKey) + ' سؤالًا • ⏱️ ' + fmtNum(mins, gradeKey) + ' دقيقة</span></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
      '<button type="button" class="btn btn-world btn-sm" data-final-summary="' + w.id + '" style="--w:' + w.color + '">📖 تلخيص المنهج</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-final-review="' + w.id + '">🔁 مراجعة سريعة</button>' +
      '<button type="button" class="btn btn-gold btn-sm" data-final-exam="' + w.id + '">🏆 نموذج امتحان</button></div></article>';
  }).join("");
  const detail = finalsCtx.subjectId ? finalDetailHTML(finalsCtx.subjectId, gradeKey, termKey) : "";
  home.innerHTML = '<div class="hub-hero"><h2>🏆 المراجعات النهائية ونماذج الامتحانات</h2><p>اختر المادة: ملخص منهج الترم كله + مراجعة سريعة + نموذج امتحان مولّد يغطي كل الوحدات بمؤقت ودرجة وتقرير أخطاء — وكل دخول بنموذج جديد بأسئلة مختلفة.</p></div>' +
    '<div class="controls-bar"><div class="ctl"><label class="fld-label">الفصل الدراسي</label><div class="seg">' +
    '<button type="button" class="seg-btn' + (termKey === "term1" ? " active" : "") + '" data-final-term="term1">☀️ الترم الأول (نصف العام)</button>' +
    '<button type="button" class="seg-btn' + (termKey === "term2" ? " active" : "") + '" data-final-term="term2">🌸 الترم الثاني</button></div></div></div>' +
    '<div class="worlds-grid">' + cards + "</div>" + detail;
  $$("#finalsHome [data-final-term]").forEach((b) => b.addEventListener("click", () => { finalsCtx.termKey = b.dataset.finalTerm; renderFinalsHub(); }));
  $$("#finalsHome [data-final-summary]").forEach((b) => b.addEventListener("click", () => { finalsCtx.subjectId = b.dataset.finalSummary; renderFinalsHub(); const d = $("finalsDetail"); if (d) d.scrollIntoView({ behavior: S.settings.reducedMotion ? "auto" : "smooth" }); }));
  $$("#finalsHome [data-final-review]").forEach((b) => b.addEventListener("click", () => startFinalReview(b.dataset.finalReview, termKey)));
  $$("#finalsHome [data-final-exam]").forEach((b) => b.addEventListener("click", () => startFinalExam(b.dataset.finalExam, termKey)));
  const exBtn = $("#finalsHome [data-final-exam-now]");
  if (exBtn) exBtn.addEventListener("click", () => startFinalExam(exBtn.dataset.finalExamNow, termKey));
}
function finalsBackHome() {
  const box = $("finalsPlayer"); if (box) { box.hidden = true; box.innerHTML = ""; }
  const fh = $("finalsHome"); if (fh) { fh.hidden = false; renderFinalsHub(); }
}
function startFinalReview(subjectWorldId, termKey) {
  const p = me(); if (!p) return;
  const gradeKey = p.gradeKey; const w = worldById(subjectWorldId); if (!w) return;
  const F = window.FA_FINALS || {}; const count = F.reviewCount || 12;
  const qs = sampleFinalQuestions(subjectWorldId, gradeKey, termKey, count, "review:" + p.studentId + ":" + Date.now());
  if (!qs.length) { toast("📭 لا توجد أسئلة مراجعة لهذه المادة في هذا الترم بعد."); return; }
  $("finalsHome").hidden = true;
  const box = $("finalsPlayer"); box.hidden = false;
  runQuiz(box, { mode: "formative", worldId: w.id, gradeKey, termKey, unitIdx: 0, lessonId: "final-review-" + subjectWorldId + "-" + gradeKey + "-" + termKey, lessonTitle: "مراجعة نهائية — " + w.title, title: "🔁 مراجعة سريعة — " + w.title, questions: qs, onClose: finalsBackHome });
}
function startFinalExam(subjectWorldId, termKey) {
  const p = me(); if (!p) return;
  const gradeKey = p.gradeKey; const w = worldById(subjectWorldId); if (!w) return;
  const F = window.FA_FINALS || {}; const band = gradeBand(gradeKey);
  const count = (F.counts || {})[band] || 20;
  const durationSec = (F.durations || {})[band] || 1800;
  const seed = "exam:" + p.studentId + ":" + subjectWorldId + ":" + gradeKey + ":" + termKey + ":" + Date.now();
  const qs = sampleFinalQuestions(subjectWorldId, gradeKey, termKey, count, seed);
  if (!qs.length) { toast("📭 لا توجد أسئلة كافية لهذا النموذج بعد."); return; }
  $("finalsHome").hidden = true;
  const box = $("finalsPlayer"); box.hidden = false;
  runQuiz(box, {
    mode: "finalExam", worldId: w.id, gradeKey, termKey, unitIdx: 0,
    lessonId: "final-exam-" + subjectWorldId, lessonTitle: "نموذج نهائي — " + w.title,
    title: "🏆 نموذج امتحان " + w.title + " — " + (termKey === "term1" ? "الترم الأول" : "الترم الثاني"),
    questions: qs, durationSec, color: w.color,
    seenKey: "final|" + w.id + "|" + gradeKey + "|" + termKey,
    meta: { outcome: "نموذج مولّد يغطي وحدات الترم كلها (" + fmtNum(qs.length, gradeKey) + " سؤالًا) بلا تلميحات، ودرجتك وأخطاؤك تظهر في النهاية." },
    onNewExam: () => startFinalExam(subjectWorldId, termKey),
    onClose: finalsBackHome
  });
}

/* ---------- الشهادات والتقارير ---------- */
function certificateHTML(d) {
  return '<div class="cert-emoji">🏅</div><p class="cert-meta">أكاديمية المستقبل بقوص</p>' +
    '<h2 id="certTitle">شهادة إتقان</h2>' +
    '<p class="cert-meta">تُمنح هذه الشهادة للطالب البطل</p><div class="cert-name">' + esc(d.student.name) + "</div>" +
    '<p class="cert-meta">' + esc((GRADE_META[d.student.gradeKey] || {}).label || "") + " — " + esc(d.worldTitle) + "</p>" +
    "<p><strong>" + esc(d.lesson) + "</strong></p>" +
    '<p class="cert-meta">درجة الإتقان: ' + fmtNum(d.pct, d.student.gradeKey) + "% &nbsp;•&nbsp; ⭐ " + fmtNum(d.stars || 0, d.student.gradeKey) + " نجوم<br>" + new Date().toLocaleDateString("ar-EG") + "</p>";
}
function showCertificate(d) {
  $("certBody").innerHTML = certificateHTML(d);
  $("certModal").hidden = false;
  $("certPrintBtn").onclick = () => printHTML('<div class="cert-box">' + certificateHTML(d) + "</div>");
}
function printHTML(html) {
  $("printArea").innerHTML = html;
  window.print();
}

/* ---------- عرض العالم المدرسي ---------- */
function renderSubjectWorld() {
  const world = worldById(currentWorldId); const p = me(); if (!world || !p) return;
  const ctx = subjectCtx; ctx.worldId = world.id;
  if (!S.adminUnlocked) ctx.gradeKey = p.gradeKey;
  const gradeKey = ctx.gradeKey, termKey = ctx.termKey;
  document.body.dataset.band = gradeBand(gradeKey);
  const units = unitsOf(world, gradeKey, termKey);
  if (!units.length) { $("unitsArea").innerHTML = '<div class="panel">لا توجد وحدات لهذا الصف في هذا الترم بعد.</div>'; return; }
  if (ctx.unitIdx >= units.length) ctx.unitIdx = 0;
  $("subjectHead").innerHTML = '<div class="subject-banner" style="--w:' + world.color + '"><h2>' + world.icon + " " + esc(world.title) + "</h2><p>" + esc(world.desc) + "</p></div>";
  document.getElementById("view-subject").style.setProperty("--w", world.color);
  const gradeCtl = S.adminUnlocked
    ? '<div class="ctl"><label class="fld-label">معاينة صف (للمعلم)</label><select id="subjGrade" class="fld">' + GRADE_KEYS.filter(gradeVisible).map((g) => '<option value="' + g + '"' + (g === gradeKey ? " selected" : "") + ">" + esc(GRADE_META[g].label) + "</option>").join("") + "</select></div>"
    : '<div class="ctl"><label class="fld-label">الصف الدراسي</label><div class="fld" style="display:flex;align-items:center;background:var(--surface-2)">' + esc(p.avatar) + " " + esc((GRADE_META[p.gradeKey] || {}).label || "") + "</div></div>";
  $("subjectControls").innerHTML = gradeCtl +
    '<div class="ctl"><label class="fld-label">الفصل الدراسي</label><div class="seg">' +
    '<button type="button" class="seg-btn' + (termKey === "term1" ? " active" : "") + '" data-term="term1" style="--w:' + world.color + '">☀️ الترم الأول 2027</button>' +
    '<button type="button" class="seg-btn' + (termKey === "term2" ? " active" : "") + '" data-term="term2" style="--w:' + world.color + '">🌸 الترم الثاني 2027</button></div></div>"';
  if (world.kind === "math") {
    const modes = [
      { id: "diagnostic", t: "🩺 التقويم التشخيصي", s: "اختبار قبلي قصير" },
      { id: "formative", t: "🎮 التدريب وعلاج الأخطاء", s: "أسئلة مع تلميحات وشرح" },
      { id: "summative", t: "🏆 اختبار الإتقان الموثق", s: "بدون تلميحات + شهادة" },
      { id: "adventure", t: "🗺️ مغامرة الصف التفاعلية", s: "لعبة عالم الصف الكاملة" }
    ];
    $("subjectModes").hidden = false;
    $("subjectModes").innerHTML = modes.map((m) => '<button type="button" class="mode-btn' + (ctx.mode === m.id ? " active" : "") + '" data-mode="' + m.id + '">' + m.t + "<small>" + m.s + "</small></button>").join("");
    $$("#subjectModes .mode-btn").forEach((b) => b.addEventListener("click", () => { ctx.mode = b.dataset.mode; renderSubjectWorld(); }));
  } else $("subjectModes").hidden = true;
  $$("#subjectControls [data-term]").forEach((b) => b.addEventListener("click", () => { ctx.termKey = b.dataset.term; ctx.unitIdx = 0; renderSubjectWorld(); }));
  const gs = $("subjGrade"); if (gs) gs.addEventListener("change", () => { ctx.gradeKey = gs.value; ctx.unitIdx = 0; renderSubjectWorld(); });

  $("unitsArea").innerHTML = '<div class="units-grid">' + units.map((u, i) => {
    const done = u.lessons.filter((l) => (p.lessonMastery[l.id] || {}).pct >= 70).length;
    return '<button type="button" class="unit-card' + (i === ctx.unitIdx ? " active" : "") + '" data-unit="' + i + '" style="--w:' + world.color + '"><span class="unit-badge">الوحدة ' + fmtNum(i + 1, gradeKey) + "</span><h4>" + esc(u.title.replace(/^الترم (الثاني|الأول) - /, "")) + "</h4><p>🎯 " + fmtNum(u.lessons.length, gradeKey) + " دروس" + (done ? " • ✅ أُتقن منها " + fmtNum(done, gradeKey) : "") + "</p></button>";
  }).join("") + "</div>";
  $$("#unitsArea .unit-card").forEach((c) => c.addEventListener("click", () => { ctx.unitIdx = +c.dataset.unit; renderSubjectWorld(); }));

  const unit = units[ctx.unitIdx];
  $("lessonsArea").innerHTML = '<div class="lessons-panel" style="--w:' + world.color + '"><h3>📖 ' + esc(unit.title) + "</h3>" +
    unit.lessons.map((l, li) => {
      const m = p.lessonMastery[l.id];
      return '<button type="button" class="lesson-row" data-lesson="' + li + '" style="--w:' + world.color + '"><span>' + (m && m.pct >= 70 ? "✅" : "🎯") + '</span><span class="grow">' + esc(l.title) + "</span>" +
        (m ? '<span class="lesson-mastery">الإتقان ' + fmtNum(m.pct, gradeKey) + "%</span>" : "") + '<span>▶️</span></button>';
    }).join("") + "</div>";
  $$("#lessonsArea .lesson-row").forEach((r) => r.addEventListener("click", () => launchLesson(world, gradeKey, termKey, unit, unit.lessons[+r.dataset.lesson])));
}
function lifeTipFor(lessonTitle) {
  const t = String(lessonTitle || "");
  const rules = [
    [["الوقت", "الساعة", "المدة", "المنقضي"], "مهارة حياتية مرتبطة: رحلة الأبطال في إدارة الوقت ⏰"],
    [["النقود", "الشراء", "الجنيه", "الباقي"], "مهارة حياتية مرتبطة: سوبرماركت الأبطال والتسوق الذكي 🛒"],
    [["البيئة", "التلوث", "النبات", "الحيوان", "الماء", "الطقس"], "مهارة حياتية مرتبطة: حماية بيئتي وصحتي 🌱"],
    [["الصحة", "المرض", "الوقاية", "النظافة"], "مهارة حياتية مرتبطة: عادات صحية كل يوم 💪"],
    [["الشارع", "السلامة", "المواصلات", "المدينة"], "مهارة حياتية مرتبطة: سلامتي في الشارع والمدرسة 🚸"],
    [["الأسرة", "الأصدقاء", "المدرسة"], "مهارة حياتية مرتبطة: التعاون ومساعدة من حولي 🤝"]
  ];
  for (const [ks, tip] of rules) { if (ks.some((k) => t.includes(k))) return tip; }
  return null;
}
function selectLessonQuestions(worldId, gradeKey, termKey, pool, lessonId, mode) {
  const p = me(); if (!p) return pool.slice(0, 8);
  p.seenQs = p.seenQs || {};
  const key = worldId + "|" + gradeKey + "|" + termKey;
  const seen = new Set(p.seenQs[key] || []);
  const band = gradeBand(gradeKey);
  const allowedKinds = band === "early" ? ["mcq", "tf", "order", "match", "pic"] : null;
  const poolFiltered = allowedKinds ? pool.filter((q) => !q.kind || allowedKinds.includes(q.kind)) : pool;
  const withSig = poolFiltered.map((q) => ({ q: q, sig: qSignature(q) })).filter((x) => x.sig);
  let ordered = withSig.filter((x) => !seen.has(x.sig));
  if (ordered.length < 5) ordered = ordered.concat(withSig.filter((x) => seen.has(x.sig)));
  const limit = mode === "diagnostic" ? 5 : 8;
  const selected = []; const used = new Set();
  const takeFirst = (pred) => { const f = ordered.find((x) => !used.has(x.sig) && pred(x.q)); if (f) { used.add(f.sig); selected.push(f.q); } };
  if (mode !== "diagnostic") {
    takeFirst((q) => q.kind === "order");
    if (band !== "early") takeFirst((q) => q.kind === "sort");
    takeFirst((q) => q.kind === "match" || q.kind === "memory");
    if (band !== "early") takeFirst((q) => q.kind === "type");
    takeFirst((q) => q.kind === "pic");
    takeFirst((q) => q.kind === "tf");
  }
  for (const x of ordered) { if (selected.length >= limit) break; if (!used.has(x.sig)) { used.add(x.sig); selected.push(x.q); } }
  const arr = new Set(p.seenQs[key] || []);
  selected.forEach((q) => arr.add(qSignature(q)));
  p.seenQs[key] = Array.from(arr).slice(-800);
  touch(p); saveState();
  return selected.map((q) => {
    const qq = q;
    if (qq.kind === "order" || qq.kind === "match" || qq.kind === "memory" || qq.kind === "sort" || qq.kind === "type" || qq.kind === "tf" || qq.kind === "pic") return normalizeQuestionForGrade(qq, gradeKey, worldId);
    let opts = (qq.opts || []).slice();
    if (band === "early" && opts.length > 3) {
      const distract = seededShuffle(opts.filter((o) => o !== qq.a), lessonId + ":early:" + qq.q).slice(0, 2);
      opts = [qq.a].concat(distract);
    }
    return normalizeQuestionForGrade(Object.assign({}, qq, { opts: seededShuffle(opts, lessonId + ":" + qq.q) }), gradeKey, worldId);
  });
}

function launchLesson(world, gradeKey, termKey, unit, lesson) {
  const box = $("playerArea");
  if (world.kind === "math" && subjectCtx.mode === "adventure" && !window.FA_NO_ADVENTURE_FILES) {
    launchAdventure(box, { gradeKey, termKey, unit, lesson });
    return;
  }
  if (world.kind === "math" && subjectCtx.mode === "adventure" && window.FA_NO_ADVENTURE_FILES) {
    toast("🗺️ وضع المغامرة الكامل متاح في النسخة المستقلة من المنصة — سنشغّل تدريب الإتقان التفاعلي هنا الآن.");
    subjectCtx.mode = "formative";
  }
  const built = world.kind === "math"
    ? buildMathLesson(world.id, gradeKey, termKey, lesson)
    : buildSubjectLesson(world, gradeKey, termKey, lesson, subjectCtx.unitIdx);
  const questions = selectLessonQuestions(world.id, gradeKey, termKey, built.questions, lesson.id, subjectCtx.mode);
  const modeNames = { diagnostic: "🩺 تقويم تشخيصي", formative: "🎮 تدريب تفاعلي", summative: "🏆 اختبار إتقان" };
  const title = (modeNames[subjectCtx.mode] || "🎮 نشاط") + " — " + lesson.title;
  let outcome = built.meta.outcome;
  if (world.kind === "math" && built.meta.example) outcome += " | " + built.meta.example;
  runQuiz(box, {
    worldId: world.id, gradeKey, termKey, lessonId: lesson.id, lessonTitle: lesson.title,
    unitIdx: subjectCtx.unitIdx, mode: subjectCtx.mode === "adventure" ? "formative" : subjectCtx.mode,
    title: world.kind === "math" ? title : "🎮 " + lesson.title,
    questions: questions,
    meta: { outcome, remediation: built.meta.remediation, commonError: built.meta.commonError, lifeTip: lifeTipFor(lesson.title) }
  });
  const p = me();
  if (p) { p.lastActivity = { worldId: world.id, termKey, gradeKey, unitIdx: subjectCtx.unitIdx, mode: subjectCtx.mode, title: world.title + " — " + lesson.title }; touch(p); saveState(); }
}

/* ---------- مغامرات الصفوف (ألعاب مستقلة ببروتوكول KHOLI) ---------- */
let advToken = "", advSeen = new Set();
function launchAdventure(box, cfg) {
  const p = me(); if (!p) return;
  advToken = "fa_sess_" + Date.now() + "_" + Math.random().toString(36).slice(2, 9);
  const g = cfg.gradeKey;
  box.hidden = false;
  box.innerHTML = '<div class="player-head"><h3>🗺️ ' + esc((GRADE_META[g] || {}).title || "مغامرة الصف") + ' — ' + esc(cfg.lesson.title) + '</h3><button type="button" class="btn btn-ghost btn-sm" id="advClose">✕ إغلاق اللعبة</button></div>' +
    '<p style="color:var(--muted);font-weight:700;font-size:13px;margin:0 0 10px">اللعبة تحفظ تقدمك تلقائيًّا وترسل نجومك إلى ملفك بعد كل نشاط.</p>' +
    '<iframe id="advFrame" class="game-frame" title="لعبة مغامرة الصف" allowfullscreen allow="autoplay; fullscreen; gamepad"></iframe>';
  const frame = box.querySelector("#advFrame");
  box.querySelector("#advClose").addEventListener("click", () => { box.hidden = true; box.innerHTML = ""; });
  const postAll = () => {
    if (!frame.contentWindow) return;
    const send = (msg) => { try { frame.contentWindow.postMessage(msg, "*"); } catch (e) {} };
    send({ type: "KHOLI_SET_STUDENT", name: p.name, studentName: p.name, studentId: p.studentId, avatar: p.avatar, sessionToken: advToken });
    send({ type: "KHOLI_INIT_CONTEXT", studentName: p.name, studentId: p.studentId, avatar: p.avatar, term: cfg.termKey, unitIndex: cfg.unit.gameUnitIdx, unitId: cfg.unit.unitId, unitTitle: cfg.unit.title, lessonId: cfg.lesson.id, lessonTitle: cfg.lesson.title, explicitLessonClick: true, sessionToken: advToken });
    send({ type: "KHOLI_START_UNIT", unitIndex: cfg.unit.gameUnitIdx, unitId: cfg.unit.unitId, unitTitle: cfg.unit.title, lessonId: cfg.lesson.id, lessonTitle: cfg.lesson.title, explicitLessonClick: true, studentId: p.studentId, sessionToken: advToken });
    if (S.settings.reducedMotion) send({ type: "KHOLI_REDUCED_MOTION", enabled: true, reducedMotion: true, sessionToken: advToken });
    const custom = customQsFor("math", g, cfg.termKey, null);
    if (custom.length) send({ type: "KHOLI_CUSTOM_QUESTIONS", questions: custom, sessionToken: advToken });
  };
  frame.addEventListener("load", () => { postAll(); setTimeout(postAll, 450); setTimeout(postAll, 1300); });
  if (window.FA_ADVENTURE_B64 && window.FA_ADVENTURE_B64[g]) {
    try { frame.srcdoc = decodeURIComponent(escape(atob(window.FA_ADVENTURE_B64[g]))); }
    catch (e) { frame.src = "games/adventure-" + g + ".html"; }
  } else frame.src = "games/adventure-" + g + ".html";
  box.scrollIntoView({ behavior: S.settings.reducedMotion ? "auto" : "smooth" });
}
window.addEventListener("message", (ev) => {
  const d = ev.data; if (!d || typeof d !== "object" || d.type !== "KHOLI_SCORE_UPDATE") return;
  if (d.sessionToken && advToken && d.sessionToken !== advToken) return;
  if (d.eventId) { if (advSeen.has(d.eventId)) return; advSeen.add(d.eventId); if (advSeen.size > 400) advSeen = new Set(Array.from(advSeen).slice(-200)); }
  const p = me(); if (!p) return;
  const gk = GRADE_KEYS.includes(d.gradeKey) ? d.gradeKey : p.gradeKey;
  p.adventureBaseline = p.adventureBaseline || {};
  const base = p.adventureBaseline[gk] || { stars: 0, coins: 0 };
  let deltaStars = 0, deltaCoins = 0;
  if (typeof d.deltaStars === "number") { deltaStars = Math.max(0, Math.round(d.deltaStars)); deltaCoins = Math.max(0, Math.round(d.deltaCoins || 0)); }
  else if (gk === "g1" || gk === "g2" || gk === "g3") {
    const cum = Math.max(0, Math.min(500, Number(d.stars) || 0));
    deltaStars = Math.max(0, cum - base.stars);
    deltaCoins = Math.max(0, Math.min(25000, Number(d.coins) || 0) - base.coins);
    if (cum > base.stars) base.stars = cum;
    const cc = Math.min(25000, Number(d.coins) || 0); if (cc > base.coins) base.coins = cc;
  } else {
    deltaStars = Math.max(0, Math.min(200, Number(d.stars) || 0));
    deltaCoins = Math.max(0, Math.min(1000, Number(d.coins) || 0));
  }
  p.adventureBaseline[gk] = base;
  if (deltaStars || deltaCoins) { award(p, "math", deltaStars, deltaCoins); }
  if (d.lessonId && typeof d.masteryPct === "number") {
    p.lessonMastery[d.lessonId] = { pct: Math.round(d.masteryPct), best: Math.max(Math.round(d.masteryPct), (p.lessonMastery[d.lessonId] || {}).best || 0), mode: d.evalMode || "adventure", title: d.lesson || d.lessonId, world: "math", date: new Date().toLocaleDateString("ar-EG") };
  }
  p.attempts += Number(d.attempts || 1);
  touch(p); saveState(); renderStudentPill();
  if (deltaStars > 0) toast("⭐ +" + fmtNum(deltaStars, p.gradeKey) + " نجمة من المغامرة! رصيدك: " + fmtNum(totalStars(p), p.gradeKey));
  enqueueSync(studentPayload(p));
});

/* ---------- عالم المهارات العليا ---------- */
let higherCtx = { track: "iq_puzzles", diff: "easy", timed: true, score: 0 };
function renderHigher() {
  const el = $("view-higher");
  const pgH = (me() || {}).gradeKey || "g3";
  const allowedDiffs = pgH === "g1" ? ["easy"] : pgH === "g2" ? ["easy", "medium"] : pgH === "g3" ? ["easy", "medium", "hard"] : ["easy", "medium", "hard", "pro"];
  if (!allowedDiffs.includes(higherCtx.diff)) higherCtx.diff = allowedDiffs[allowedDiffs.length - 1];
  el.innerHTML = '<div class="subject-banner" style="--w:#7C3AED"><h2>🧠 عالم المهارات العليا والأولمبياد الرياضي</h2><p>10 مسارات لبناء الذكاء الرياضي والاستنتاج والأنماط — اختر مسارًا ومستوى صعوبة، ولكل سؤال شرح وتلميح.</p></div>' +
    '<div class="tracks-grid">' + HIGHER_SKILLS_TRACKS.map((t) =>
      '<button type="button" class="track-card' + (higherCtx.track === t.id ? " active" : "") + '" data-track="' + t.id + '"><div style="font-size:30px">' + t.icon + "</div><h4>" + esc(t.title) + "</h4><p>" + esc(t.desc) + '</p><span class="unit-badge" style="--w:#7C3AED">' + esc(t.badge || "") + "</span></button>").join("") + "</div>" +
    '<div class="controls-bar"><div class="ctl"><label class="fld-label">مستوى الصعوبة</label><div class="seg">' +
    [["easy", "سهل 🌱"], ["medium", "متوسط 🌿"], ["hard", "صعب 🔥"], ["pro", "أولمبياد 🏆"]].filter((d) => allowedDiffs.includes(d[0])).map((d) => '<button type="button" class="seg-btn' + (higherCtx.diff === d[0] ? " active" : "") + '" data-diff="' + d[0] + '" style="--w:#7C3AED">' + d[1] + "</button>").join("") + "</div></div>" +
    '<div class="ctl"><label class="fld-label">وضع التوقيت</label><button type="button" class="btn btn-ghost" id="higherTimedBtn" style="width:100%">' + (higherCtx.timed ? "⏱️ تحدّي " + fmtNum(45, pgH) + " ثانية لكل لغز" : "🧘 تدريب حر بلا مؤقّت") + '</button></div></div>' +
    '<div class="studio-box" style="--w:#7C3AED"><div class="hud"><span class="hud-pill" id="higherTrackLabel"></span><span class="hud-pill">⭐ نقاط المسار: <span id="higherScore">' + fmtNum(0, pgH) + '</span></span><span class="hud-pill" id="higherTimer"></span></div>' +
    '<p class="q-text" id="higherQ" style="font-size:20px"></p><div class="opts-grid" id="higherOpts"></div><div class="feedback-box" id="higherFb" hidden></div></div>';
  $$("#view-higher [data-track]").forEach((b) => b.addEventListener("click", () => { higherCtx.track = b.dataset.track; renderHigher(); }));
  $$("#view-higher [data-diff]").forEach((b) => b.addEventListener("click", () => { higherCtx.diff = b.dataset.diff; renderHigher(); }));
  $("higherTimedBtn").addEventListener("click", () => { higherCtx.timed = !higherCtx.timed; renderHigher(); });
  loadHigherQuestion();
}
let higherTimer = null;
function loadHigherQuestion() {
  clearInterval(higherTimer);
  const track = HIGHER_SKILLS_TRACKS.find((t) => t.id === higherCtx.track) || HIGHER_SKILLS_TRACKS[0];
  $("higherTrackLabel").textContent = track.icon + " " + track.title;
  $("higherScore").textContent = fmtMine(higherCtx.score);
  const db = HIGHER_QUESTIONS_DB[higherCtx.track] || HIGHER_QUESTIONS_DB.iq_puzzles;
  let pool = (db[higherCtx.diff] || db.easy).slice();
  pool = customQsFor("higher", null, null, higherCtx.diff).concat(pool);
  const q = normalizeQuestionForGrade(pick(pool), (me() || {}).gradeKey || "g3", "higher");
  $("higherQ").textContent = q.q;
  const optsBox = $("higherOpts"); optsBox.innerHTML = "";
  const fb = $("higherFb"); fb.hidden = true;
  shuffle(q.opts).forEach((o) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "opt-btn"; b.textContent = o;
    b.addEventListener("click", () => {
      clearInterval(higherTimer);
      $$(".opt-btn", optsBox).forEach((x) => { x.disabled = true; if (x.textContent === q.a) x.classList.add("correct"); });
      fb.hidden = false;
      const p = me();
      if (o === q.a) {
        const key = "higher::" + higherCtx.track + "::" + higherCtx.diff + "::" + q.q;
        if (p && award(p, "higher", 2, 25, key)) { higherCtx.score += 10; $("higherScore").textContent = fmtMine(higherCtx.score); }
        if (p) { p.attempts++; touch(p); saveState(); enqueueSync(studentPayload(p)); renderStudentPill(); }
        fb.className = "feedback-box ok"; fb.textContent = "✅ عبقرية رياضية! " + (q.exp || "");
        beep("ok"); setTimeout(loadHigherQuestion, S.settings.reducedMotion ? 900 : 1600);
      } else {
        if (p) { p.attempts++; p.mistakes++; p.errorLog.unshift({ q: q.q, lesson: track.title, date: new Date().toLocaleDateString("ar-EG") }); p.errorLog = p.errorLog.slice(0, 50); touch(p); saveState(); }
        b.classList.add("wrong");
        fb.className = "feedback-box bad"; fb.textContent = "💡 الفكرة الصحيحة: " + (q.exp || "") + (q.hint ? " | تلميح: " + q.hint : "");
        beep("bad"); setTimeout(loadHigherQuestion, S.settings.reducedMotion ? 1200 : 2200);
      }
    });
    b.addEventListener("contextmenu", (e) => e.preventDefault());
    optsBox.appendChild(b);
  });
  const tEl = $("higherTimer");
  if (higherCtx.timed) {
    let left = 45; tEl.textContent = "⏱️ " + fmtMine(left) + " ثانية";
    higherTimer = setInterval(() => { left--; if (tEl) tEl.textContent = "⏱️ " + fmtMine(Math.max(0, left)) + " ثانية"; if (left <= 0) { clearInterval(higherTimer); toast("⏱️ انتهى وقت اللغز! لغز جديد…"); loadHigherQuestion(); } }, 1000);
  } else tEl.textContent = "🧘 وقت مفتوح";
}

/* ---------- عالم الحساب الذهني والسوروبان والفيدا ---------- */
let mentalTab = "soroban";
const soroban = { digits: [0, 0, 0, 0, 0], target: null, flashStage: 0 };
function renderMental() {
  const el = $("view-mental");
  el.innerHTML = '<div class="subject-banner" style="--w:#D97706"><h2>🧮 أكاديمية الحساب الذهني والسوروبان والفيدا</h2><p>درّب عينيك وذاكرتك: كوّن الأعداد على العدّاد الياباني، أو أتقن حيل الرياضيات الفيدية، أو تحدَّ نفسك في البليتز.</p></div>' +
    '<div class="tabs-row">' +
    [["soroban", "🧮 العدّاد الياباني (سوروبان)"], ["vedic", "✨ رياضيات فيدا السريعة"], ["blitz", "⚡ تحدي السرعة"]].map((t) => '<button type="button" class="seg-btn' + (mentalTab === t[0] ? " active" : "") + '" data-mtab="' + t[0] + '" style="--w:#D97706">' + t[1] + "</button>").join("") + "</div>" +
    '<div id="mentalBody"></div>';
  $$("#view-mental [data-mtab]").forEach((b) => b.addEventListener("click", () => { mentalTab = b.dataset.mtab; renderMental(); }));
  if (mentalTab === "soroban") renderSoroban();
  else if (mentalTab === "vedic") renderVedic();
  else renderBlitz();
}
function sorobanLevel() { const p = me(); const g = p ? p.gradeKey : "g1"; return g === "g1" || g === "g2" ? 2 : g === "g3" || g === "g4" ? 3 : 4; }
function renderSoroban() {
  const body = $("mentalBody"); if (!body) return;
  const rods = [10000, 1000, 100, 10, 1];
  const activeRods = rods.slice(5 - sorobanLevel());
  body.innerHTML = '<div class="studio-box"><div class="hud"><span class="hud-pill">🎯 العدد المطلوب: <strong id="soroTarget" style="font-size:18px">—</strong></span><span class="hud-pill">العدد الذي كوّنته: <strong id="soroBuilt" style="font-size:18px">' + fmtNum(0, (me() || {}).gradeKey || "g4") + '</strong></span></div>' +
    '<p style="font-weight:700;color:var(--muted);font-size:13px;margin:0 0 6px">انقر الخرزات: الخرزة العلوية الحمراء = ' + fmtNum(5, (me() || {}).gradeKey || "g4") + '، وكل خرزة سفلية = ' + fmtNum(1, (me() || {}).gradeKey || "g4") + '. انقر الخرزة السفلية لتحديد عدد الخرزات المرفوعة في العمود.</p>' +
    '<div class="abacus">' + activeRods.map((place, ri) => {
      const rodIdx = 5 - sorobanLevel() + ri;
      const d = soroban.digits[rodIdx];
      const heaven = d >= 5 ? 1 : 0, earth = d % 5;
      let beads = '<button type="button" class="bead heaven' + (heaven ? "" : " off") + '" data-rod="' + rodIdx + '" data-kind="h" aria-label="خرزة سماوية">' + fmtNum(5, (me() || {}).gradeKey || "g4") + '</button><div class="rod-bar"></div>';
      for (let i = 0; i < 4; i++) beads += '<button type="button" class="bead' + (i < earth ? "" : " off") + '" data-rod="' + rodIdx + '" data-kind="e" data-i="' + (i + 1) + '" aria-label="خرزة أرضية">' + fmtNum(1, (me() || {}).gradeKey || "g4") + '</button>';
      return '<div class="rod">' + beads + '<div class="rod-digit">' + fmtNum(d, (me() || {}).gradeKey || "g4") + "</div><div style=\"font-size:11px;color:var(--muted);font-weight:800\">" + fmtNum(place, (me() || {}).gradeKey || "g4") + "</div></div>";
    }).join("") + "</div>" +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px">' +
    '<button type="button" class="btn btn-primary" id="soroCheck">✅ تحقق من العدد</button>' +
    '<button type="button" class="btn btn-gold" id="soroFlash">👁️ تدريب الذاكرة الخاطفة</button>' +
    '<button type="button" class="btn btn-ghost" id="soroNew">🎲 عدد جديد</button></div>' +
    '<div class="feedback-box" id="soroFb" hidden></div></div>';
  const built = () => soroban.digits.join("").replace(/^0+(?=\d)/, "");
  const builtEl = $("soroBuilt"); if (builtEl) builtEl.textContent = fmtNum(Number(built() || 0), (me() || {}).gradeKey || "g4");
  $$("#mentalBody .bead").forEach((b) => b.addEventListener("click", () => {
    const rod = +b.dataset.rod;
    if (b.dataset.kind === "h") soroban.digits[rod] = soroban.digits[rod] >= 5 ? soroban.digits[rod] - 5 : soroban.digits[rod] + 5;
    else { const want = +b.dataset.i; soroban.digits[rod] = (soroban.digits[rod] >= 5 ? 5 : 0) + want; }
    renderSoroban();
  }));
  const newTarget = () => {
    const digits = sorobanLevel();
    let n = 0; for (let i = 0; i < digits; i++) n = n * 10 + Math.floor(Math.random() * 10);
    if (n === 0) n = 7;
    soroban.target = n; soroban.digits = [0, 0, 0, 0, 0];
    const t = $("soroTarget"); if (t) t.textContent = fmtMine(n);
    renderSoroban(); const t2 = $("soroTarget"); if (t2) t2.textContent = fmtMine(n);
  };
  $("soroNew").addEventListener("click", newTarget);
  $("soroCheck").addEventListener("click", () => {
    const fb = $("soroFb"); fb.hidden = false;
    const p = me();
    if (soroban.target != null && Number(built()) === soroban.target) {
      fb.className = "feedback-box ok"; fb.textContent = "✅ أحسنت! كوّنت العدد " + fmtMine(soroban.target) + " على العدّاد بدقة.";
      beep("ok");
      if (p) { award(p, "mental", 2, 20); p.attempts++; touch(p); saveState(); enqueueSync(studentPayload(p)); renderStudentPill(); }
      setTimeout(newTarget, S.settings.reducedMotion ? 800 : 1400);
    } else {
      fb.className = "feedback-box bad";
      fb.textContent = "💡 العدد الذي كوّنته " + fmtNum(Number(built() || 0), (me() || {}).gradeKey || "g4") + " والمطلوب " + fmtMine(soroban.target) + ". راجِع قيمة كل عمود (آحاد، عشرات، مئات…) ثم حاول مجددًا.";
      beep("bad");
      if (p) { p.mistakes++; touch(p); saveState(); }
    }
  });
  $("soroFlash").addEventListener("click", () => {
    newTarget();
    const t = $("soroTarget"); const fb = $("soroFb");
    if (!t) return;
    fb.hidden = false; fb.className = "feedback-box ok"; fb.textContent = "👁️ احفظ العدد: " + fmtMine(soroban.target) + " … سيختفي بعد ثانيتين!";
    setTimeout(() => {
      const t2 = $("soroTarget"); if (t2) t2.textContent = "؟؟؟";
      const fb2 = $("soroFb"); if (fb2) { fb2.className = "feedback-box bad"; fb2.textContent = "الآن كوّن العدد " + fmtMine(soroban.target) + " من ذاكرتك على العدّاد ثم اضغط «تحقق»."; }
    }, 2000);
  });
  if (soroban.target == null) newTarget();
  else { const t = $("soroTarget"); if (t && !t.textContent.includes("؟")) t.textContent = fmtMine(soroban.target); }
}
function renderVedic() {
  const body = $("mentalBody"); if (!body) return;
  const pgV = (me() || {}).gradeKey || "g3";
  const hindiV = isHindiGrade(pgV);
  if (gradeBand(pgV) === "early") { body.innerHTML = '<div class="studio-box" style="text-align:center"><h3>✨ رياضيات فيدا السريعة</h3><p style="font-weight:800;color:var(--muted)">حيل فيدا الممتعة تبدأ من الصف الثالث يا بطل! جرّب تحدي السرعة أو العدّاد الياباني الآن 🎉</p></div>'; return; }
  const tricks = [
    { id: "x11", name: "الضرب في ١١", steps: "لضرب عدد ثنائي في ١١: اجمع الرقمين واكتبه بينهما. مثال: ٣٤×١١: ‏٣+٤=٧ ⟵ ٣٧٤." },
    { id: "x5", name: "الضرب في ٥", steps: "اقسم العدد على ٢ ثم اضرب في ١٠. مثال: ٤٦×٥: ‏٤٦÷٢=٢٣ ⟵ ٢٣٠." },
    { id: "sq5", name: "مربع العدد المنتهي بـ٥", steps: "١٥²: ‏١×٢=٢ و٢٥ ⟵ ٢٢٥. القاعدة: (الجزء الأول × التالي) ثم ٢٥." }
  ];
  body.innerHTML = '<div class="studio-box"><h3 style="margin-top:0">✨ حيل الرياضيات الفيدية</h3>' +
    tricks.map((t) => '<div class="outcome-box">📌 <strong>' + esc(convDigits(t.name, hindiV)) + ":</strong> " + esc(convDigits(t.steps, hindiV)) + "</div>").join("") +
    '<div id="vedicQuiz"></div></div>';
  const box = $("vedicQuiz");
  function nextQ() {
    const trick = pick(tricks); let q, a, exp;
    if (trick.id === "x11") { const n = 12 + Math.floor(Math.random() * 77); q = n + " × ١١ = ؟"; a = String(n * 11); const tens = Math.floor(n / 10), ones = n % 10; exp = tens + "+" + ones + "=" + (tens + ones) + " اكتبها بين الرقمين (مع التجميع عند الحاجة)."; }
    else if (trick.id === "x5") { const n = 14 + Math.floor(Math.random() * 80); q = n + " × ٥ = ؟"; const half = n % 2 === 0 ? n / 2 : (n - 1) / 2 + ".٥"; a = String(n * 5); exp = n + " ÷ ٢ = " + half + " ثم ×١٠ = " + a + "."; }
    else { const base = 1 + Math.floor(Math.random() * 8); const n = base * 10 + 5; q = n + "² = ؟"; a = String(n * n); exp = base + "×" + (base + 1) + "=" + (base * (base + 1)) + " ثم أضف ٢٥ ⟵ " + a + "."; }
    const opts = shuffle([a, String(Number(a) + 10), String(Number(a) - 10), String(Number(a) + 100)]);
    box.innerHTML = '<p class="q-text">' + esc(trick.name) + ": " + esc(convDigits(q, hindiV)) + '</p><div class="opts-grid">' +
      opts.map((o) => '<button type="button" class="opt-btn" data-v="' + esc(o) + '">' + esc(convDigits(o, hindiV)) + "</button>").join("") + '</div><div class="feedback-box" id="vedicFb" hidden></div>';
    $$(".opt-btn", box).forEach((b) => b.addEventListener("click", () => {
      $$(".opt-btn", box).forEach((x) => { x.disabled = true; if (x.dataset.v === a) x.classList.add("correct"); });
      const fb = $("vedicFb"); fb.hidden = false; const p = me();
      if (b.dataset.v === a) {
        fb.className = "feedback-box ok"; fb.textContent = "✅ صحيح! " + convDigits(exp, hindiV); beep("ok");
        if (p && award(p, "mental", 2, 20, "vedic::" + q)) { p.attempts++; touch(p); saveState(); enqueueSync(studentPayload(p)); renderStudentPill(); }
        setTimeout(nextQ, S.settings.reducedMotion ? 1000 : 1800);
      } else {
        b.classList.add("wrong"); fb.className = "feedback-box bad"; fb.textContent = "💡 الإجابة الصحيحة " + convDigits(a, hindiV) + ". " + convDigits(exp, hindiV); beep("bad");
        if (p) { p.mistakes++; touch(p); saveState(); }
        setTimeout(nextQ, S.settings.reducedMotion ? 1400 : 2600);
      }
    }));
  }
  nextQ();
}
function renderBlitz() {
  const body = $("mentalBody"); if (!body) return;
  const p = me(); const g = p ? p.gradeKey : "g1";
  const maxN = g === "g1" || g === "g2" ? 20 : g === "g3" || g === "g4" ? 99 : 199;
  body.innerHTML = '<div class="studio-box" style="text-align:center"><h3 style="margin-top:0">⚡ تحدي السرعة — ' + fmtNum(60, g) + ' ثانية</h3>' +
    '<p style="font-weight:700;color:var(--muted)">أكبر عدد من الإجابات الصحيحة قبل انتهاء المؤقّت. تُمنح النجوم بحد أقصى ' + fmtNum(10, g) + ' نجوم في اليوم حتى تبقى اللعبة مشجّعة ومتوازنة.</p>' +
    '<div class="hud" style="justify-content:center"><span class="hud-pill">⏱️ <span id="blitzTimer">' + fmtNum(60, g) + '</span></span><span class="hud-pill">✅ صحيحة: <span id="blitzScore">' + fmtNum(0, g) + '</span></span></div>' +
    '<p class="q-text" id="blitzQ" style="font-size:26px"></p><div class="opts-grid" id="blitzOpts" style="max-width:560px;margin:0 auto"></div>' +
    '<button type="button" class="btn btn-gold" id="blitzStart" style="margin-top:16px">🚀 ابدأ التحدي</button></div>';
  let timer = null, left = 60, score = 0, running = false, current = null;
  function next() {
    const ops = g === "g1" ? ["+"] : ["+", "−", "×"];
    const op = pick(ops);
    let a = 2 + Math.floor(Math.random() * maxN), b = 2 + Math.floor(Math.random() * (op === "×" ? 9 : maxN));
    if (op === "−" && b > a) [a, b] = [b, a];
    const val = op === "+" ? a + b : op === "−" ? a - b : a * b;
    current = { text: fmtNum(a, g) + " " + op + " " + fmtNum(b, g) + " = ؟", val };
    $("blitzQ").textContent = current.text;
    const opts = shuffle([val, val + 1, val - 1, val + 10]);
    $("blitzOpts").innerHTML = opts.map((o) => '<button type="button" class="opt-btn" data-v="' + o + '">' + fmtNum(o, g) + "</button>").join("");
    $$("#blitzOpts .opt-btn").forEach((btn) => btn.addEventListener("click", () => {
      if (!running) return;
      if (Number(btn.dataset.v) === current.val) {
        score++; $("blitzScore").textContent = fmtNum(score, g); beep("ok"); next();
      } else { beep("bad"); btn.classList.add("wrong"); btn.disabled = true; }
    }));
  }
  $("blitzStart").addEventListener("click", () => {
    if (running) return;
    running = true; score = 0; left = 60; $("blitzScore").textContent = fmtNum(0, g);
    $("blitzStart").disabled = true; next();
    timer = setInterval(() => {
      left--; const t = $("blitzTimer"); if (t) t.textContent = fmtNum(left, g);
      if (left <= 0) {
        clearInterval(timer); running = false;
        const dayKey = "blitz::" + new Date().toDateString();
        const pp = me();
        if (pp) {
          const already = pp.rewardedKeys[dayKey] ? Number(pp.rewardedKeys[dayKey]) : 0;
          const gain = Math.max(0, Math.min(10 - already, Math.floor(score / 2)));
          if (gain > 0) { pp.rewardedKeys[dayKey] = already + gain; award(pp, "mental", gain, score * 2); }
          pp.attempts += score; touch(pp); saveState(); enqueueSync(studentPayload(pp)); renderStudentPill();
        }
        toast("🏁 انتهى الوقت! إجابات صحيحة: " + fmtNum(score, g) + " — نجوم اليوم الممنوحة حتى " + fmtNum(10, g) + " كحد أقصى.");
        $("blitzStart").disabled = false; $("blitzStart").textContent = "🔁 العب مرة أخرى";
        $("blitzQ").textContent = "انتهى التحدي! 🏆";
      }
    }, 1000);
  });
  $("blitzQ").textContent = "جاهز؟ اضغط ابدأ!";
}

/* ---------- عالم اكتشف والمهارات الحياتية ---------- */
let discoverState = { appId: null, epIdx: 0 };
function renderDiscover() {
  const el = $("view-discover");
  const p = me(); if (!p) return;
  const LS = window.FA_LIFESKILLS;
  const band = gradeBand(p.gradeKey);
  const bandApps = LS ? LS.apps.filter((a) => a.band === band) : [];
  const bandSorts = LS ? LS.sortGames.filter((g) => g.band === band) : [];
  window.__faLifeLinks = [];
  const linkChip = (link) => {
    if (!link || !link.label) return "";
    const idx = window.__faLifeLinks.push(link) - 1;
    return '<button type="button" class="life-link-chip" data-life-link="' + idx + '">🔗 ' + esc(link.label) + "</button>";
  };
  let html = '<div class="subject-banner" style="--w:#059669"><h2>🌱 عالم اكتشف والمهارات الحياتية</h2><p>تطبيقات مخصصة لعمرك وصفك (' + esc((GRADE_META[p.gradeKey] || {}).label || "") + ') ومرتبطة بدروس منهجك — أنشطة إثرائية تُحتسب في رصيد الإثراء المستقل عن درجات الإتقان المدرسي.</p></div>';
  if (bandApps.length) {
    html += '<h3 class="section-title">🎯 تطبيقات مناسبة لصفك</h3><div class="tracks-grid">' + bandApps.map((a) =>
      '<div class="track-card" data-life-app="' + a.id + '" tabindex="0" role="button" style="--w:#059669"><div style="font-size:30px">' + a.icon + "</div><h4>" + esc(a.title) + "</h4><p>" + esc(a.desc || "") + "<br>" + (a.episodes || []).length + " مواقف • " + (p.rewardedKeys["life::" + a.id] ? "✅ مكتمل" : "⭐ +6 نجوم عند الإكمال") + "</p>" + linkChip(a.link) + "</div>").join("") + "</div>";
  }
  const extraActs = [];
  if (LS && LS.shopping) extraActs.push({ kind: "shop", icon: LS.shopping.icon, title: LS.shopping.title, desc: LS.shopping.desc });
  if (LS && LS.emotion) extraActs.push({ kind: "emotion", icon: LS.emotion.icon, title: LS.emotion.title, desc: "اعرف الشعور من الوجه والموقف" });
  bandSorts.forEach((g) => extraActs.push({ kind: "sort", id: g.id, icon: g.icon, title: g.title, desc: g.desc }));
  if (extraActs.length) {
    html += '<h3 class="section-title">🎮 ألعاب مهارات لصفك</h3><div class="tracks-grid">' + extraActs.map((a) => {
      const doneKey = a.kind === "shop" ? "shopping::done" : a.kind === "emotion" ? "emotion::" + band : "sortgame::" + a.id;
      return '<button type="button" class="track-card" data-life-act="' + a.kind + (a.id ? ":" + a.id : "") + '" style="--w:#059669"><div style="font-size:30px">' + a.icon + "</div><h4>" + esc(a.title) + "</h4><p>" + esc(a.desc || "") + "<br>" + (p.rewardedKeys[doneKey] ? "✅ مكتمل" : "⭐ العب واكسب نجوم الإثراء") + "</p></button>";
    }).join("") + "</div>";
  }
  html += '<div id="discoverPlayer"></div>';
  html += '<h3 class="section-title">🌍 تطبيقات عامة لكل الأبطال</h3><div class="tracks-grid">' + DISCOVER_SCENARIOS.map((a) =>
    '<button type="button" class="track-card" data-app="' + a.id + '" style="--w:#059669"><div style="font-size:30px">' + a.icon + "</div><h4>" + esc(a.title) + "</h4><p>" + a.episodes.length + " مواقف تفاعلية • " + (p.rewardedKeys["discover::" + a.id] ? "✅ مكتمل" : "⭐ +6 نجوم عند الإكمال") + "</p></button>").join("") + "</div>";
  html += '<div class="admin-grid"><div class="panel"><h3>🧘 تمرين التنفس الهادئ</h3><p style="font-weight:700;color:var(--muted);font-size:13px">شهيق ٤ ثوانٍ، حبس ٤، زفير ٦ — كرّر ٣ مرات قبل أي اختبار.</p><div class="breath-circle" id="breathCircle">ابدأ التمرين</div><div style="text-align:center"><button type="button" class="btn btn-world" style="--w:#059669" id="breathBtn">▶️ ابدأ التنفس</button></div></div>' +
    '<div class="panel"><h3>🌅 رتّب صباحك بنجاح</h3><p style="font-weight:700;color:var(--muted);font-size:13px">انقر الخطوات بالترتيب الصحيح لصباح منظم.</p><div class="routine-steps" id="routineSteps"></div><div class="feedback-box" id="routineFb" hidden></div><button type="button" class="btn btn-ghost btn-sm" id="routineReset" style="margin-top:10px">🔁 إعادة خلط الخطوات</button></div></div>';
  el.innerHTML = html;
  $$("#view-discover [data-life-app]").forEach((c) => {
    const go = () => { const app = (LS.apps || []).find((a) => a.id === c.dataset.lifeApp); if (app) renderLifeEpisode(app); };
    c.addEventListener("click", go);
    c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
  $$("#view-discover [data-life-act]").forEach((b) => b.addEventListener("click", () => {
    const parts = b.dataset.lifeAct.split(":");
    if (parts[0] === "shop") renderShoppingGame();
    else if (parts[0] === "emotion") renderEmotionGame();
    else if (parts[0] === "sort") { const set = (LS.sortGames || []).find((g) => g.id === parts[1]); if (set) renderSortStandalone(set); }
  }));
  $$("#view-discover [data-life-link]").forEach((b) => b.addEventListener("click", (e) => {
    e.stopPropagation();
    openLinkedLesson(window.__faLifeLinks[+b.dataset.lifeLink]);
  }));
  $$("#view-discover [data-app]").forEach((b) => b.addEventListener("click", () => { discoverState = { appId: b.dataset.app, epIdx: 0 }; renderEpisode(); }));
  $("breathBtn").addEventListener("click", startBreathing);
  initRoutine();
}
function renderLifeEpisode(app) {
  const box = $("discoverPlayer"); if (!box) return;
  const p = me();
  let epIdx = 0;
  function paint() {
    const ep = app.episodes[epIdx];
    const grad = "linear-gradient(135deg,#065F46,#10B981)";
    box.innerHTML = '<div class="episode-card" style="background:' + grad + '">' +
      '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><strong>' + app.icon + " " + esc(app.title) + '</strong><span>موقف ' + (epIdx + 1) + " / " + app.episodes.length + "</span></div>" +
      '<div style="font-size:36px;margin-top:8px">' + app.icon + "</div>" +
      '<div style="font-weight:800;opacity:.9">📍 ' + esc(ep.place) + "</div>" +
      '<div class="episode-bubble">💬 ' + esc(ep.bubble) + "</div>" +
      '<p style="font-weight:700;line-height:1.9">' + esc(ep.story) + "</p>" +
      ep.choices.map((c, i) => '<button type="button" class="choice-btn" data-life-choice="' + i + '">' + esc(c.txt) + "</button>").join("") +
      '<div class="feedback-box" id="lifeEpFb" hidden style="color:#fff"></div></div>';
    box.scrollIntoView({ behavior: S.settings.reducedMotion ? "auto" : "smooth" });
    $$("[data-life-choice]", box).forEach((btn) => btn.addEventListener("click", () => {
      const c = ep.choices[+btn.dataset.lifeChoice];
      const fb = $("lifeEpFb"); if (!fb) return;
      $$("[data-life-choice]", box).forEach((x) => { x.disabled = true; });
      if (c.ok) {
        btn.classList.add("correct"); beep("ok");
        fb.hidden = false; fb.textContent = c.res;
        setTimeout(() => {
          epIdx++;
          if (epIdx < app.episodes.length) paint();
          else {
            if (p && award(p, "discover", 6, 60, "life::" + app.id)) { touch(p); saveState(); enqueueSync(studentPayload(p)); renderStudentPill(); }
            box.innerHTML = '<div class="panel" style="text-align:center"><div style="font-size:46px">🏆</div><h3>أحسنت يا بطل!</h3><p style="font-weight:700;color:var(--muted)">أكملت «' + esc(app.title) + '» — +6 نجوم إثراء. ' + (app.link ? '<br><button type="button" class="btn btn-primary btn-sm" id="lifeDoneLink" style="margin-top:8px">🔗 ' + esc(app.link.label) + "</button>" : "") + "</p></div>";
            const dl = $("lifeDoneLink");
            if (dl) dl.addEventListener("click", () => openLinkedLesson(app.link));
            renderDiscover();
          }
        }, S.settings.reducedMotion ? 1200 : 2100);
      } else {
        btn.classList.add("wrong"); beep("bad");
        fb.hidden = false; fb.textContent = c.res + " حاول اختيار التصرف الأفضل.";
        setTimeout(() => { $$("[data-life-choice]", box).forEach((x) => { x.disabled = false; x.classList.remove("wrong"); }); fb.hidden = true; }, S.settings.reducedMotion ? 1400 : 2400);
      }
    }));
  }
  paint();
}
function renderSortStandalone(set) {
  const box = $("discoverPlayer"); if (!box) return;
  const p = me();
  let pos = 0;
  box.innerHTML = '<div class="panel"><h3>' + set.icon + " " + esc(set.title) + '</h3><p style="font-weight:700;color:var(--muted);font-size:13px">' + esc(set.desc || "") + "</p>" +
    '<div class="sort-item-card" data-ss-item>…</div><div class="sort-prog" data-ss-prog></div>' +
    '<div class="sort-cat-btns">' + set.categories.map((c, i) => '<button type="button" class="sort-cat-btn" data-ss-cat="' + i + '">' + esc(c) + "</button>").join("") + "</div>" +
    '<div class="feedback-box" data-ss-fb hidden></div>' +
    (set.link ? '<div style="margin-top:10px"><button type="button" class="life-link-chip" id="ssLink">🔗 ' + esc(set.link.label) + "</button></div>" : "") + "</div>";
  const linkBtn = $("ssLink");
  if (linkBtn) linkBtn.addEventListener("click", () => openLinkedLesson(set.link));
  function paint() {
    const itemEl = box.querySelector("[data-ss-item]"); const progEl = box.querySelector("[data-ss-prog]");
    if (pos >= set.items.length) { itemEl.textContent = "🎉 اكتمل التصنيف!"; progEl.textContent = ""; return; }
    itemEl.textContent = set.items[pos].t;
    progEl.textContent = "عنصر " + (pos + 1) + " من " + set.items.length;
    $$("[data-ss-cat]", box).forEach((b) => { b.disabled = false; });
  }
  $$("[data-ss-cat]", box).forEach((btn) => btn.addEventListener("click", () => {
    if (pos >= set.items.length) return;
    const fb = box.querySelector("[data-ss-fb]");
    if (+btn.dataset.ssCat === set.items[pos].cat) {
      beep("ok"); btn.classList.add("correct");
      setTimeout(() => {
        btn.classList.remove("correct"); pos++;
        if (pos >= set.items.length) {
          if (p && award(p, "discover", 4, 40, "sortgame::" + set.id)) { touch(p); saveState(); enqueueSync(studentPayload(p)); renderStudentPill(); toast("🧺 أكملت لعبة التصنيف — +4 نجوم!"); }
          fb.hidden = false; fb.className = "feedback-box ok"; fb.textContent = "✅ " + (set.exp || "أحسنت! صنّفت كل العناصر في مكانها الصحيح.");
          paint();
        } else paint();
      }, S.settings.reducedMotion ? 300 : 500);
    } else {
      beep("bad"); btn.classList.add("wrong");
      fb.hidden = false; fb.className = "feedback-box bad"; fb.textContent = "🩺 " + (set.exp || "راجِع تصنيف هذا العنصر وحاول مرة أخرى.");
      if (p) { p.mistakes++; touch(p); saveState(); }
      setTimeout(() => { btn.classList.remove("wrong"); fb.hidden = true; }, 1000);
    }
  }));
  paint();
  box.scrollIntoView({ behavior: S.settings.reducedMotion ? "auto" : "smooth" });
}
function renderShoppingGame() {
  const box = $("discoverPlayer"); const LS = window.FA_LIFESKILLS;
  if (!box || !LS || !LS.shopping) return;
  const shop = LS.shopping; const p = me();
  const bought = new Set(); let total = 0;
  box.innerHTML = '<div class="panel"><h3>' + shop.icon + " " + esc(shop.title) + '</h3><p style="font-weight:700;color:var(--muted);font-size:13px">' + esc(shop.desc || "") + '</p>' +
    '<div class="hud"><span class="hud-pill">🎯 الهدف: بالضبط <strong>' + shop.target + ' جنيه</strong></span><span class="hud-pill">🧾 مجموعي: <strong data-shop-total>0</strong> جنيه</span></div>' +
    '<div class="shop-grid">' + shop.items.map((it, i) => '<button type="button" class="shop-item" data-shop-item="' + i + '"><span style="font-size:30px">' + it.emoji + '</span><span>' + esc(it.t) + "<br><small>" + it.price + " جنيه</small></span></button>").join("") + "</div>" +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn btn-primary btn-sm" data-shop-check>✅ تحقق من التسوق</button><button type="button" class="btn btn-ghost btn-sm" data-shop-reset>🔁 أفرغ السلة</button></div>' +
    '<div class="feedback-box" data-shop-fb hidden></div>' +
    (shop.link ? '<div style="margin-top:10px"><button type="button" class="life-link-chip" id="shopLink">🔗 ' + esc(shop.link.label) + "</button></div>" : "") + "</div>";
  const linkBtn = $("shopLink");
  if (linkBtn) linkBtn.addEventListener("click", () => openLinkedLesson(shop.link));
  function paint() {
    box.querySelector("[data-shop-total]").textContent = total;
    $$("[data-shop-item]", box).forEach((b) => { const has = bought.has(+b.dataset.shopItem); b.classList.toggle("bought", has); b.disabled = has; });
  }
  $$("[data-shop-item]", box).forEach((b) => b.addEventListener("click", () => {
    const i = +b.dataset.shopItem; const it = shop.items[i];
    const fb = box.querySelector("[data-shop-fb]");
    if (total + it.price > shop.target) {
      fb.hidden = false; fb.className = "feedback-box bad";
      fb.textContent = "🩺 ستتجاوز الميزانية (" + (total + it.price) + " > " + shop.target + "). أخرج عنصرًا أرخص أو أعد الحساب.";
      beep("bad"); return;
    }
    bought.add(i); total += it.price; beep("ok"); paint();
  }));
  box.querySelector("[data-shop-reset]").addEventListener("click", () => { bought.clear(); total = 0; paint(); box.querySelector("[data-shop-fb]").hidden = true; });
  box.querySelector("[data-shop-check]").addEventListener("click", () => {
    const fb = box.querySelector("[data-shop-fb]"); fb.hidden = false;
    if (total === shop.target) {
      fb.className = "feedback-box ok"; fb.textContent = "✅ تسوق ذكي! وصلت للمبلغ " + shop.target + " جنيه بالضبط.";
      beep("ok");
      if (p && award(p, "discover", 6, 60, "shopping::done")) { touch(p); saveState(); enqueueSync(studentPayload(p)); renderStudentPill(); toast("🛒 +6 نجوم — تسوق ذكي كالأبطال!"); }
    } else {
      fb.className = "feedback-box bad";
      fb.textContent = total < shop.target ? "🧾 ما زال ينقصك " + (shop.target - total) + " جنيه بالضبط. أضف ما يناسبك من السلال." : "🩺 تجاوزت الميزانية. أفرغ السلة وأعد التركيب.";
      beep("bad");
    }
  });
  paint();
  box.scrollIntoView({ behavior: S.settings.reducedMotion ? "auto" : "smooth" });
}
function renderEmotionGame() {
  const box = $("discoverPlayer"); const LS = window.FA_LIFESKILLS;
  if (!box || !LS || !LS.emotion) return;
  const p = me(); const band = gradeBand(p.gradeKey);
  const rounds = LS.emotion.rounds[band] || LS.emotion.rounds.mid || [];
  if (!rounds.length) return;
  let idxR = 0;
  const em = LS.emotion;
  function paint() {
    if (idxR >= rounds.length) {
      if (p && award(p, "discover", 4, 40, "emotion::" + band)) { touch(p); saveState(); enqueueSync(studentPayload(p)); renderStudentPill(); }
      box.innerHTML = '<div class="panel" style="text-align:center"><div style="font-size:46px">🎭</div><h3>أنت بطل المشاعر!</h3><p style="font-weight:700;color:var(--muted)">تعرّفت على مشاعر الآخرين بذكاء — +4 نجوم إثراء.</p></div>';
      return;
    }
    const r = rounds[idxR];
    box.innerHTML = '<div class="panel" style="text-align:center"><h3>' + em.icon + " " + esc(em.title) + ' — جولة ' + (idxR + 1) + " / " + rounds.length + '</h3>' +
      '<div style="font-size:72px;margin:8px 0">' + r.emoji + "</div>" +
      '<p style="font-weight:800;font-size:16px">' + esc(r.scene) + "</p>" +
      '<p style="font-weight:900;font-size:18px;margin:14px 0 8px">ما هذا الشعور؟</p>' +
      '<div class="opts-grid" style="max-width:520px;margin:0 auto">' + r.options.map((o) => '<button type="button" class="opt-btn" data-emo="' + esc(o) + '">' + esc(o) + "</button>").join("") + "</div>" +
      '<div class="feedback-box" data-emo-fb hidden></div></div>';
    $$("[data-emo]", box).forEach((b) => b.addEventListener("click", () => {
      const fb = box.querySelector("[data-emo-fb]"); fb.hidden = false;
      const ok = b.dataset.emo === r.a;
      $$("[data-emo]", box).forEach((x) => { x.disabled = true; if (x.dataset.emo === r.a) x.classList.add("correct"); });
      if (!ok) b.classList.add("wrong");
      fb.className = "feedback-box " + (ok ? "ok" : "bad");
      fb.textContent = (ok ? "✅ صحيح! " : "🩺 الشعور الصحيح: " + r.a + ". ") + (r.exp || "");
      beep(ok ? "ok" : "bad");
      setTimeout(() => { idxR++; paint(); }, S.settings.reducedMotion ? 1100 : 1800);
    }));
  }
  paint();
  box.scrollIntoView({ behavior: S.settings.reducedMotion ? "auto" : "smooth" });
}

function renderEpisode() {
  const app = DISCOVER_SCENARIOS.find((a) => a.id === discoverState.appId); if (!app) return;
  const box = $("discoverPlayer"); const ep = app.episodes[discoverState.epIdx];
  const grad = "linear-gradient(135deg," + (app.bg1 || "#065F46") + "," + (app.bg2 || "#10B981") + ")";
  box.innerHTML = '<div class="episode-card" style="background:' + grad + '">' +
    '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><strong>' + esc(app.icon) + " " + esc(app.title) + '</strong><span>موقف ' + (discoverState.epIdx + 1) + " / " + app.episodes.length + "</span></div>" +
    '<div style="font-size:34px;margin-top:8px">' + (app.charEmoji || "🧑‍🎓") + " " + (app.propEmoji || "") + "</div>" +
    '<div style="font-weight:800;opacity:.9">📍 ' + esc(ep.place) + "</div>" +
    '<div class="episode-bubble">💬 ' + esc(ep.bubble) + "</div>" +
    "<p style=\"font-weight:700;line-height:1.9\">" + esc(ep.story) + "</p>" +
    ep.choices.map((c, i) => '<button type="button" class="choice-btn" data-choice="' + i + '">' + esc(c.txt) + "</button>").join("") +
    '<div class="feedback-box" id="epFb" hidden style="color:#fff"></div></div>';
  box.scrollIntoView({ behavior: S.settings.reducedMotion ? "auto" : "smooth" });
  $$(".choice-btn", box).forEach((b) => b.addEventListener("click", () => {
    const c = ep.choices[+b.dataset.choice]; const fb = $("epFb"); if (!fb) return;
    $$(".choice-btn", box).forEach((x) => { x.disabled = true; });
    if (c.ok) {
      b.classList.add("correct"); beep("ok");
      fb.hidden = false; fb.textContent = c.res;
      setTimeout(() => {
        discoverState.epIdx++;
        if (discoverState.epIdx < app.episodes.length) renderEpisode();
        else {
          const p = me();
          if (p && award(p, "discover", 6, 60, "discover::" + app.id)) { touch(p); saveState(); enqueueSync(studentPayload(p)); renderStudentPill(); toast("🌱 أكملت تطبيق «" + app.title + "» — +6 نجوم إثراء!"); }
          box.innerHTML = '<div class="panel" style="text-align:center"><div style="font-size:46px">🏆</div><h3>أحسنت يا بطل!</h3><p style="font-weight:700;color:var(--muted)">أكملت كل مواقف «' + esc(app.title) + '». اختر تطبيقًا آخر من الأعلى.</p></div>';
          renderDiscover();
        }
      }, S.settings.reducedMotion ? 1200 : 2100);
    } else {
      b.classList.add("wrong"); beep("bad");
      fb.hidden = false; fb.textContent = c.res + " حاول اختيار التصرف الأفضل.";
      setTimeout(() => { $$(".choice-btn", box).forEach((x) => { x.disabled = false; x.classList.remove("wrong"); }); fb.hidden = true; }, S.settings.reducedMotion ? 1400 : 2400);
    }
  }));
}
let breathTimer = null;
function startBreathing() {
  clearInterval(breathTimer);
  const circle = $("breathCircle"); if (!circle) return;
  const phases = [["شهيق…", 4, 1.18], ["احبس…", 4, 1.18], ["زفير…", 6, 1]];
  let round = 0, pi = 0, left = phases[0][1];
  circle.textContent = phases[0][0]; circle.style.transform = "scale(1.18)";
  breathTimer = setInterval(() => {
    left--;
    if (left <= 0) {
      pi++;
      if (pi >= phases.length) { pi = 0; round++; if (round >= 3) { clearInterval(breathTimer); circle.textContent = "أحسنت! 🌟"; circle.style.transform = "scale(1)"; toast("🧘 رائع! أكملت 3 جولات تنفس هادئ"); return; } }
      left = phases[pi][1]; circle.textContent = phases[pi][0]; circle.style.transform = "scale(" + phases[pi][2] + ")";
    } else circle.textContent = phases[pi][0] + " " + left;
  }, 1000);
}
const ROUTINE_STEPS = ["أستيقظ وأغسل وجهي وأسناني", "أرتدي ملابس المدرسة", "أتناول إفطارًا صحيًّا", "أحمل حقيبتي وأودّع أهلي", "أصل إلى المدرسة في الوقت المناسب"];
let routineOrder = [], routinePicked = [];
function initRoutine() {
  routineOrder = shuffle(ROUTINE_STEPS.map((s, i) => ({ s, i })));
  routinePicked = [];
  const box = $("routineSteps"); if (!box) return;
  box.innerHTML = routineOrder.map((x) => '<button type="button" class="routine-step" data-step="' + x.i + '">' + esc(x.s) + "</button>").join("");
  const fb = $("routineFb"); fb.hidden = true;
  $$(".routine-step", box).forEach((b) => b.addEventListener("click", () => {
    const idx = +b.dataset.step;
    if (idx === routinePicked.length && !b.classList.contains("picked")) {
      routinePicked.push(idx); b.classList.add("picked"); beep("ok");
      if (routinePicked.length === ROUTINE_STEPS.length) {
        fb.hidden = false; fb.className = "feedback-box ok"; fb.textContent = "✅ صباح منظم وناجح! رتّبت يومك بذكاء.";
        const p = me();
        if (p && award(p, "discover", 3, 30, "routine::" + new Date().toDateString())) { touch(p); saveState(); enqueueSync(studentPayload(p)); renderStudentPill(); }
      }
    } else if (!b.classList.contains("picked")) {
      b.classList.add("bad"); beep("bad");
      fb.hidden = false; fb.className = "feedback-box bad";
      fb.textContent = "💡 ليس هذا الترتيب الآن. الخطوة التالية رقم " + (routinePicked.length + 1) + " في الصباح المنظم.";
      setTimeout(() => b.classList.remove("bad"), 400);
    }
  }));
  const reset = $("routineReset"); if (reset) reset.onclick = initRoutine;
}

/* ---------- لوحة الشرف وملف الطالب ---------- */
function renderLeaderboard() {
  const el = $("view-leaderboard"); const p = me(); if (!p) return;
  const profiles = Object.values(S.profiles).filter((x) => gradeVisible(x.gradeKey));
  const filterGrade = el.dataset.grade || "";
  const filterWorld = el.dataset.world || "";
  let list = profiles.filter((x) => (!filterGrade || x.gradeKey === filterGrade));
  list.sort((a, b) => ((filterWorld ? (b.starsBy[filterWorld] || 0) : totalStars(b)) - (filterWorld ? (a.starsBy[filterWorld] || 0) : totalStars(a))));
  const medals = ["🥇", "🥈", "🥉"];
  el.innerHTML = '<div class="subject-banner" style="--w:#B98200"><h2>🏆 لوحة شرف أبطال الأكاديمية</h2><p>الترتيب يجمع نجوم كل العوالم — تقدّمك يتحدّث تلقائيًّا مع كل نشاط ومزامنة.</p></div>' +
    '<div class="controls-bar"><div class="ctl"><label class="fld-label">الصف</label><select id="lbGrade" class="fld"><option value="">كل الصفوف</option>' + GRADE_KEYS.filter(gradeVisible).map((g) => '<option value="' + g + '"' + (filterGrade === g ? " selected" : "") + ">" + esc(GRADE_META[g].label) + "</option>").join("") + '</select></div>' +
    '<div class="ctl"><label class="fld-label">العالم</label><select id="lbWorld" class="fld"><option value="">كل العوالم</option>' + WORLDS.filter((w) => gradeWorldAllowed(w.id, p.gradeKey)).map((w) => '<option value="' + w.id + '"' + (filterWorld === w.id ? " selected" : "") + ">" + w.icon + " " + esc(w.title) + "</option>").join("") + "</select></div>" +
    '<button type="button" class="btn btn-ghost" id="lbSync">🔄 مزامنة المستوى</button></div>' +
    '<div class="panel">' + (list.length ? list.map((x, i) =>
      '<div class="lb-row' + (i === 0 ? " top1" : "") + '"><div class="lb-rank">' + (medals[i] || (i + 1)) + '</div><div class="grow"><div class="lb-name">' + esc(x.avatar) + " " + esc(x.name) + (x.studentId === p.studentId ? ' <span class="unit-badge" style="--w:#B98200">أنت</span>' : "") + '</div><div class="lb-meta">' + esc((GRADE_META[x.gradeKey] || {}).label || "") + "</div></div><div style=\"font-weight:900\">⭐ " + (fmtNum((filterWorld ? (x.starsBy[filterWorld] || 0) : totalStars(x)), p.gradeKey)) + "</div></div>").join("")
      : '<p style="text-align:center;font-weight:800;color:var(--muted)">لا يوجد طلاب مسجلون بعد في هذا الاختيار — كن أول بطل يبدأ! 🚀</p>') + "</div>";
  $("lbGrade").addEventListener("change", (e) => { el.dataset.grade = e.target.value; renderLeaderboard(); });
  $("lbWorld").addEventListener("change", (e) => { el.dataset.world = e.target.value; renderLeaderboard(); });
  $("lbSync").addEventListener("click", () => { pullStudent(); pullAllIfAdmin(); setTimeout(renderLeaderboard, 1200); toast("🔄 جارٍ تحديث المستوى…"); });
}
function renderProfile() {
  const el = $("view-profile"); const p = me(); if (!p) return;
  const maxWorldStars = Math.max(1, ...WORLDS.map((w) => p.starsBy[w.id] || 0));
  const masteryEntries = Object.entries(p.lessonMastery || {}).slice(-12).reverse();
  el.innerHTML = '<div class="subject-banner" style="--w:#123A63"><h2>' + esc(p.avatar) + " ملف البطل: " + esc(p.name) + '</h2><p>' + esc((GRADE_META[p.gradeKey] || {}).label || "") + " • كود الطالب: " + esc(p.studentId) + (p.academyId ? " • كود الأكاديمية: " + esc(p.academyId) : "") + "</p></div>" +
    '<div class="admin-grid">' +
    '<div class="panel"><h3>⭐ رصيد الإنجاز</h3>' +
      '<p style="font-size:26px;font-weight:900;margin:4px 0">⭐ ' + fmtNum(totalStars(p), p.gradeKey) + ' <span style="font-size:15px;color:var(--muted)">نجمة</span> &nbsp; 🪙 ' + fmtNum(p.coins || 0, p.gradeKey) + "</p>" +
      '<p style="font-weight:700;color:var(--muted);font-size:13px">محاولات: ' + fmtNum(p.attempts || 0, p.gradeKey) + " • أخطاء للمراجعة: " + fmtNum(p.mistakes || 0, p.gradeKey) + " • دروس لها سجل إتقان: " + fmtNum(Object.keys(p.lessonMastery || {}).length, p.gradeKey) + "</p>" +
      WORLDS.filter((w) => gradeWorldAllowed(w.id, p.gradeKey)).map((w) => '<div class="bar-row"><span>' + w.icon + " " + esc(w.title) + '</span><span class="bar-track"><span class="bar-fill" style="--w:' + w.color + ";display:block;width:" + Math.round(((p.starsBy[w.id] || 0) / maxWorldStars) * 100) + '%"></span></span><span>⭐ ' + fmtNum(p.starsBy[w.id] || 0, p.gradeKey) + "</span></div>").join("") +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn btn-gold btn-sm" id="profileCertBtn">🏅 شهادة التفوق العامة</button><button type="button" class="btn btn-ghost btn-sm" id="profilePrintBtn">🖨️ طباعة التقرير</button></div></div>' +
    '<div class="panel"><h3>🎯 آخر دروس تدرّبت عليها</h3>' + (masteryEntries.length
      ? masteryEntries.map(([, m]) => '<div class="mini-item"><span>' + esc(m.title || "") + '</span><strong style="color:' + (m.pct >= 70 ? "var(--ok)" : "var(--bad)") + '">' + fmtNum(m.pct, p.gradeKey) + '%</strong></div>').join("")
      : '<p style="font-weight:700;color:var(--muted)">لا يوجد سجل بعد — ابدأ أي درس وسيظهر تقدمك هنا.</p>') + "</div>" +
    '<div class="panel"><h3>🩺 سجل الأخطاء للمراجعة</h3>' + ((p.errorLog || []).length
      ? p.errorLog.slice(0, 10).map((e) => '<div class="mini-item"><span>' + esc(e.q) + '<br><small style="color:var(--muted)">' + esc(e.lesson || "") + " • " + esc(e.date || "") + "</small></span></div>").join("")
      : '<p style="font-weight:700;color:var(--muted)">لا أخطاء مسجلة — واصل التألق! 🌟</p>') + "</div>" +
    "</div>";
  $("profileCertBtn").addEventListener("click", () => showCertificate({ student: p, worldTitle: "تفوق عام في منصة العوالم التعليمية", lesson: "جميع العوالم — " + fmtNum(Object.keys(p.lessonMastery || {}).length, p.gradeKey) + " درسًا مسجلًا", pct: Math.min(100, Math.round(totalStars(p) / 3)), stars: totalStars(p) }));
  $("profilePrintBtn").addEventListener("click", () => {
    const masteryRows = masteryEntries.map(([, m]) => "<li>" + esc(m.title || "") + " — إتقان " + fmtNum(m.pct, p.gradeKey) + "% (" + esc(m.date || "") + ")</li>").join("");
    printHTML('<div class="cert-box"><h2>📋 تقرير إنجاز الطالب</h2><p><strong>' + esc(p.name) + "</strong> — " + esc((GRADE_META[p.gradeKey] || {}).label || "") + "<br>كود الطالب: " + esc(p.studentId) + "</p>" +
      "<p>⭐ النجوم: " + fmtNum(totalStars(p), p.gradeKey) + " &nbsp;•&nbsp; 🪙 الكوينز: " + fmtNum(p.coins || 0, p.gradeKey) + " &nbsp;•&nbsp; المحاولات: " + fmtNum(p.attempts || 0, p.gradeKey) + "</p>" +
      WORLDS.filter((w) => gradeWorldAllowed(w.id, p.gradeKey)).map((w) => "<p>" + w.icon + " " + esc(w.title) + ": ⭐ " + fmtNum(p.starsBy[w.id] || 0, p.gradeKey) + "</p>").join("") +
      "<h3>الدروس المسجلة</h3><ul style=\"text-align:right\">" + (masteryRows || "<li>لا يوجد سجل بعد</li>") + "</ul>" +
      '<p class="cert-meta">أكاديمية المستقبل بقوص — ' + new Date().toLocaleDateString("ar-EG") + "</p></div>");
  });
}

/* ---------- لوحة المعلم ---------- */
function openAdminPanel() {
  $("pinModal").hidden = true;
  $("gateScreen").hidden = true;
  $("appShell").hidden = false;
  if (!me()) $("studentPill").innerHTML = "";
  buildRibbon();
  renderAdmin();
  showView("admin");
}
function openPinModal(forSetup) {
  $("pinModal").hidden = false;
  $("pinModalTitle").textContent = forSetup ? "🔐 تعيين الرقم السري للمعلم" : "🔐 منطقة المعلم";
  $("pinModalText").textContent = forSetup ? "أول مرة تفتح لوحة المعلم: عيّن رقمًا سريًّا (4 أرقام على الأقل) لحماية الإعدادات على هذا الجهاز." : "أدخل الرقم السري لفتح إعدادات المنصة وأسئلة التخصيص والمزامنة.";
  $("pinError").hidden = true; $("pinInput").value = ""; $("pinInput").focus();
}
async function submitPin() {
  const pin = $("pinInput").value.trim(); const err = $("pinError");
  try {
    if (S.pinLockUntil && Date.now() < S.pinLockUntil) { err.hidden = false; err.textContent = "🔒 تم قفل المحاولات مؤقتًا بسبب محاولات خاطئة. انتظر قليلًا ثم حاول مجددًا."; return; }
    if (!S.adminPinHash) {
      if (pin.replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d)).length < 4) { err.hidden = false; err.textContent = "عيّن رقمًا من 4 أرقام على الأقل."; return; }
      S.adminPinHash = await hashPin(pin.replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d)));
      S.adminUnlocked = true; saveState(); openAdminPanel(); toast("✅ تم تعيين رقم المعلم وفتح اللوحة");
      return;
    }
    const h = await hashPin(pin.replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d)));
    if (h === S.adminPinHash) {
      S.adminUnlocked = true; S.pinFailures = 0; saveState(); openAdminPanel(); toast("🔓 مرحبًا أستاذنا — لوحة المعلم مفتوحة");
    } else {
      S.pinFailures = (S.pinFailures || 0) + 1;
      if (S.pinFailures >= 5) { S.pinLockUntil = Date.now() + 60000; S.pinFailures = 0; }
      saveState(); err.hidden = false; err.textContent = "الرقم السري غير صحيح.";
    }
  } catch (e) {
    $("pinModal").hidden = false;
    err.hidden = false; err.textContent = "حدث خطأ أثناء فتح اللوحة. حاول مجددًا — وإن تكرر، أعد تحميل الصفحة.";
  }
}
let linkCsvRows = [];
function gradeKeyFromText(txt) {
  const s = String(txt || "");
  const map = [["الأول", "g1"], ["الثاني", "g2"], ["الثالث", "g3"], ["الرابع", "g4"], ["الخامس", "g5"], ["السادس", "g6"]];
  for (const [w, g] of map) if (s.includes(w)) return g;
  const m = s.match(/([1-6])\s*(ابتدائي|الابتدائي|صف|سنة)/);
  if (m) return "g" + m[1];
  if (/^[1-6]$/.test(s.trim())) return "g" + s.trim();
  return "";
}
function normalizeNameAr(name) {
  return String(name || "").trim().replace(/[إأآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\s+/g, " ");
}
function parseCsvText(text) {
  const clean = String(text || "").replace(/^\uFEFF/, "");
  const lines = clean.split(/\r?\n/).filter((l) => l.trim().length);
  if (lines.length < 2) return [];
  const splitLine = (line) => {
    const out = []; let cur = "", inq = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') { if (inq && line[i + 1] === '"') { cur += '"'; i++; } else inq = !inq; }
      else if (ch === "," && !inq) { out.push(cur); cur = ""; }
      else cur += ch;
    }
    out.push(cur);
    return out.map((v) => v.trim());
  };
  const head = splitLine(lines[0]).map((h) => h.toLowerCase());
  const findIdx = (keys) => head.findIndex((h) => keys.some((k) => h.includes(k)));
  const idxCode = findIdx(["person_id", "personid", "كود الطالب", "كود الأكاديمية", "code"]);
  const idxName = findIdx(["full_name", "fullname", "الاسم", "اسم الطالب", "name"]);
  const idxGrade = findIdx(["grade", "الصف", "class", "المجموعة", "group"]);
  if (idxCode < 0 || idxName < 0) return [];
  return lines.slice(1).map((line) => {
    const c = splitLine(line);
    return { code: c[idxCode] || "", name: c[idxName] || "", gradeText: idxGrade >= 0 ? (c[idxGrade] || "") : "", gradeKey: idxGrade >= 0 ? gradeKeyFromText(c[idxGrade] || "") : "" };
  }).filter((r) => r.code && r.name);
}
function renderLinkSuggestions() {
  const box = $("linkSuggestions"); if (!box) return;
  const profiles = Object.values(S.profiles || {});
  if (!linkCsvRows.length) {
    box.innerHTML = '<p style="font-weight:700;color:var(--muted);font-size:13px">لم يُرفع ملف بعد. ستظهر هنا اقتراحات المطابقة بالاسم والصف فور رفع persons.csv.</p>';
    return;
  }
  const usedCodes = new Set(profiles.map((x) => x.academyId).filter(Boolean));
  box.innerHTML = linkCsvRows.map((r, i) => {
    const norm = normalizeNameAr(r.name);
    const cand = profiles.find((x) => normalizeNameAr(x.name) === norm && (!r.gradeKey || x.gradeKey === r.gradeKey)) || profiles.find((x) => normalizeNameAr(x.name) === norm);
    const already = usedCodes.has(r.code);
    const gradeWarn = cand && r.gradeKey && cand.gradeKey !== r.gradeKey ? " • ⚠️ الصف مختلف (CSV: " + esc(r.gradeText) + ")" : "";
    return '<div class="mini-item"><span><strong>' + esc(r.code) + '</strong> — ' + esc(r.name) + (r.gradeText ? ' <small>(' + esc(r.gradeText) + ")</small>" : "") +
      '<br><small>' + (cand ? ("مطابق مقترح: " + esc(cand.name) + " — " + esc((GRADE_META[cand.gradeKey] || {}).label || "") + (cand.academyId ? " • مربوط حاليًا: " + esc(cand.academyId) : "") + gradeWarn) : "لا يوجد طالب ألعاب مطابق بالاسم بعد") + "</small></span>" +
      (already ? '<span class="unit-badge" style="--w:#059669">✅ مرتبط</span>' : (cand ? '<button type="button" class="btn btn-gold btn-sm" data-link-apply="' + i + '">🔗 اربط</button>' : '<span style="color:var(--muted)">—</span>')) + "</div>";
  }).join("");
  $$("[data-link-apply]", box).forEach((b) => b.addEventListener("click", () => {
    const r = linkCsvRows[+b.dataset.linkApply];
    const norm = normalizeNameAr(r.name);
    const cand = profiles.find((x) => normalizeNameAr(x.name) === norm && (!r.gradeKey || x.gradeKey === r.gradeKey)) || profiles.find((x) => normalizeNameAr(x.name) === norm);
    if (!cand) return;
    cand.academyId = r.code; touch(cand); saveState(); enqueueSync(studentPayload(cand));
    toast("🔗 تم ربط " + cand.name + " بكود الأكاديمية " + r.code);
    renderAdmin();
  }));
}
function renderAdmin() {
  const el = $("view-admin"); if (!S.adminUnlocked) { el.innerHTML = '<div class="panel" style="text-align:center"><h3>🔐 لوحة المعلم مقفلة</h3><button type="button" class="btn btn-primary" id="adminUnlockBtn">فتح لوحة المعلم</button></div>'; const b = $("adminUnlockBtn"); if (b) b.addEventListener("click", () => openPinModal(!S.adminPinHash)); return; }
  const st = S.settings;
  const linkProfiles = Object.values(S.profiles || {});
  const profilesOptions = linkProfiles.length ? linkProfiles.map((x) => '<option value="' + esc(x.studentId) + '">' + esc(x.avatar + " " + x.name) + " — " + esc((GRADE_META[x.gradeKey] || {}).label || "") + (x.academyId ? " • 🔗 " + esc(x.academyId) : " • غير مرتبط") + "</option>").join("") : '<option value="">لا يوجد طلاب مسجلون بعد</option>';
  el.innerHTML = '<div class="subject-banner" style="--w:#B42338"><h2>⚙️ لوحة تحكم المعلم</h2><p>إعدادات الجهاز الحالي فقط. الأسرار لا تُحفظ في كود المنصة أبدًا — احفظها هنا على جهاز المعلم، ودوّر أي مفتاح قديم ظهر في نسخ سابقة.</p></div>' +
    '<div class="admin-grid">' +
    '<div class="panel"><h3>☁️ المزامنة مع Google Sheets</h3>' +
      '<label class="fld-label">رابط Webhook (Apps Script)</label><input id="adWebhook" class="fld" dir="ltr" value="' + esc(st.webhookUrl || "") + '" placeholder="https://example.invalid/macros/s/YOUR_DEPLOYMENT_ID/exec">' +
      '<label class="fld-label">توكن مزامنة الطلاب</label><input id="adSyncToken" class="fld" dir="ltr" type="password" value="' + esc(st.syncToken || "") + '" placeholder="SYNC_TOKEN من إعدادات السكربت">' +
      '<label class="fld-label">توكن الإدارة (اختياري — لسحب كل الطلبة)</label><input id="adAdminToken" class="fld" dir="ltr" type="password" value="' + esc(st.adminToken || "") + '">' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button type="button" class="btn btn-primary btn-sm" id="adSaveSync">💾 حفظ الإعدادات</button><button type="button" class="btn btn-gold btn-sm" id="adSyncNow">🔄 مزامنة الآن</button></div>' +
      '<p class="fld-hint">بعد الحفظ: كل حدث إنجاز يُضاف لطابور المزامنة ويُرسل تلقائيًّا. انشر سكربت <code>server/GamesSync.gs</code> بتوكنات قوية أولًا.</p></div>' +
    '<div class="panel"><h3>💬 مساعد الذكاء الاصطناعي</h3>' +
      '<label class="fld-label">رابط بروكسي Gemini (موصى به — سرّك على الخادم)</label><input id="adProxy" class="fld" dir="ltr" value="' + esc(st.geminiProxyUrl || "") + '" placeholder="https://example.invalid/macros/s/YOUR_DEPLOYMENT_ID/exec (action: AI_PROXY)">' +
      '<label class="fld-label">أو مفتاح Gemini لجهاز المعلم فقط</label><input id="adGeminiKey" class="fld" dir="ltr" type="password" value="' + esc(st.geminiKey || "") + '" placeholder="AIza… (يُحفظ محليًّا فقط، لا تزرعه في الكود)">' +
      '<button type="button" class="btn btn-primary btn-sm" id="adSaveAi" style="margin-top:12px">💾 حفظ إعدادات الذكاء</button>' +
      '<p class="fld-hint">بدون بروكسي أو مفتاح يعمل «المعلم الذكي» بوضع الشرح المحلي من شرح السؤال نفسه.</p></div>' +
    '<div class="panel"><h3>👁️ إظهار / إخفاء العوالم</h3>' +
      WORLDS.map((w) => '<label class="check-row"><input type="checkbox" data-vis-world="' + w.id + '"' + (worldVisible(w.id) ? " checked" : "") + "> " + w.icon + " " + esc(w.title) + "</label>").join("") +
      '<h3 style="margin-top:16px">🎓 إظهار / إخفاء الصفوف</h3>' +
      GRADE_KEYS.map((g) => '<label class="check-row"><input type="checkbox" data-vis-grade="' + g + '"' + (gradeVisible(g) ? " checked" : "") + "> " + esc(GRADE_META[g].label) + "</label>").join("") + "</div>" +
    '<div class="panel"><h3>✏️ إضافة سؤال مخصص</h3>' +
      '<label class="fld-label">العالم</label><select id="cqWorld" class="fld">' + WORLDS.map((w) => '<option value="' + w.id + '">' + w.icon + " " + esc(w.title) + "</option>").join("") + "</select>" +
      '<label class="fld-label">الصف (اختياري للمهارات العليا)</label><select id="cqGrade" class="fld"><option value="">كل الصفوف</option>' + GRADE_KEYS.map((g) => '<option value="' + g + '">' + esc(GRADE_META[g].label) + "</option>").join("") + "</select>" +
      '<label class="fld-label">مستوى الصعوبة (لعالم المهارات العليا)</label><select id="cqDiff" class="fld"><option value="">كل المستويات</option><option value="easy">سهل</option><option value="medium">متوسط</option><option value="hard">صعب</option><option value="pro">أولمبياد</option></select>' +
      '<label class="fld-label">السؤال</label><textarea id="cqQ" class="fld" rows="2"></textarea>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px" id="cqOpts">' +
      [1, 2, 3, 4].map((i) => '<div><label class="fld-label">اختيار ' + i + '</label><input class="fld cq-opt" data-i="' + i + '"></div>').join("") + "</div>" +
      '<label class="fld-label">الإجابة الصحيحة</label><select id="cqCorrect" class="fld">' + [1, 2, 3, 4].map((i) => '<option value="' + i + '">اختيار ' + i + "</option>").join("") + "</select>" +
      '<label class="fld-label">الشرح (اختياري)</label><input id="cqExp" class="fld">' +
      '<label class="fld-label">تلميح (اختياري)</label><input id="cqHint" class="fld">' +
      '<button type="button" class="btn btn-primary btn-sm" id="cqAdd" style="margin-top:14px">➕ إضافة السؤال</button>' +
      '<h3 style="margin-top:18px">📋 أسئلتي المخصصة (' + (S.customQuestions || []).length + ')</h3><div class="mini-list" id="cqList">' +
      (S.customQuestions || []).map((c, i) => '<div class="mini-item"><span>' + esc(c.q) + "<br><small>" + esc((worldById(c.world) || {}).title || c.world) + " — " + esc(c.grade || "كل الصفوف") + '</small></span><button type="button" class="btn btn-ghost btn-sm" data-cq-del="' + i + '">🗑️</button></div>').join("") + "</div></div>" +
    '<div class="panel"><h3>🔗 ربط هوية الأكاديمية (PER-####)</h3>' +
    '<p style="font-weight:700;color:var(--muted);font-size:13px">اربط حساب ألعاب الطالب بكوده في نظام الأكاديمية (persons.person_id مثل PER-0001) مرة واحدة — يُزامَن الكود مع جدول إنجازات الألعاب فقط، ولا يمس أي بيانات مالية. لا تُرفع أرقام الهواتف أبدًا — الاستيراد يقرأ الكود والاسم (والصف إن وُجد) فقط.</p>' +
    '<label class="fld-label">طالب الألعاب</label><select id="linkProfileSel" class="fld">' + profilesOptions + '</select>' +
    '<label class="fld-label">كود الأكاديمية (PER-####)</label><input id="linkCodeInput" class="fld" dir="ltr" placeholder="PER-0001">' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn btn-primary btn-sm" id="linkSaveBtn">🔗 ربط الطالب</button><button type="button" class="btn btn-ghost btn-sm" id="linkUnlinkBtn">فك الربط</button><button type="button" class="btn btn-gold btn-sm" id="linkExportBtn">⬇️ تصدير قائمة الربط CSV</button></div>' +
    '<h3 style="margin-top:18px">📥 استيراد قائمة طلاب الأكاديمية (CSV)</h3>' +
    '<p style="font-weight:700;color:var(--muted);font-size:13px">ارفع ملف <code>persons.csv</code> المصدّر من ملف بيانات الأكاديمية v2 (تنزيل الشيت كـ CSV). ستظهر اقتراحات مطابقة بالاسم والصف تؤكدها بنقرة «اربط».</p>' +
    '<label class="btn btn-ghost btn-sm" style="cursor:pointer">📂 اختر ملف CSV<input type="file" id="linkCsvInput" accept=".csv,text/csv" hidden></label>' +
    '<div id="linkSuggestions" style="margin-top:12px"></div></div>' +
    '<div class="panel"><h3>💾 نسخة احتياطية واستعادة</h3>' +
      '<p style="font-weight:700;color:var(--muted);font-size:13px">تنزيل بيانات الجهاز (الطلاب والإعدادات والأسئلة المخصصة) في ملف JSON آمن — بدون توكنات المزامنة أو مفاتيح الذكاء.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-gold btn-sm" id="adExport">⬇️ تنزيل النسخة الاحتياطية</button>' +
      '<label class="btn btn-ghost btn-sm" style="cursor:pointer">⬆️ استعادة من ملف<input type="file" id="adImport" accept="application/json" hidden></label></div>' +
      '<h3 style="margin-top:18px">🧹 صيانة</h3><button type="button" class="btn danger-btn btn-sm" id="adResetStudent">إعادة تعيين بيانات طالب على هذا الجهاز</button>' +
      '<p class="fld-hint">إعادة التعيين محلية فقط ولا تحذف صفوف الشيت السحابية.</p></div>' +
    "</div>";
  $("adSaveSync").addEventListener("click", () => {
    S.settings.webhookUrl = $("adWebhook").value.trim(); S.settings.syncToken = $("adSyncToken").value.trim(); S.settings.adminToken = $("adAdminToken").value.trim();
    saveState(); Object.values(S.profiles).forEach((p) => enqueueSync(studentPayload(p)));
    toast("✅ حُفظت إعدادات المزامنة — تتم مزامنة الطلبة الآن"); updateSyncBadge();
  });
  $("adSyncNow").addEventListener("click", () => { pullAllIfAdmin(); Object.values(S.profiles).forEach((p) => enqueueSync(studentPayload(p))); toast("🔄 بدأت المزامنة…"); });
  $("adSaveAi").addEventListener("click", () => { S.settings.geminiProxyUrl = $("adProxy").value.trim(); S.settings.geminiKey = $("adGeminiKey").value.trim(); saveState(); updateTutorNote(); toast("✅ حُفظت إعدادات المساعد الذكي على هذا الجهاز"); });
  $$("#view-admin [data-vis-world]").forEach((c) => c.addEventListener("change", () => { S.visibility.worlds[c.dataset.visWorld] = c.checked; saveState(); buildRibbon(); if (!c.checked && currentWorldId === c.dataset.visWorld) showView("hub"); }));
  $$("#view-admin [data-vis-grade]").forEach((c) => c.addEventListener("change", () => { S.visibility.grades[c.dataset.visGrade] = c.checked; saveState(); fillGradeSelect($("gateGrade"), true); }));
  $("cqAdd").addEventListener("click", () => {
    const opts = $$(".cq-opt").map((i) => i.value.trim());
    const q = $("cqQ").value.trim();
    if (!q || opts.some((o) => !o)) return toast("⚠️ اكتب السؤال والاختيارات الأربعة كلها");
    const ci = +$("cqCorrect").value - 1;
    S.customQuestions.push({ world: $("cqWorld").value, grade: $("cqGrade").value || "", term: "", diff: $("cqWorld").value === "higher" ? ($("cqDiff") ? $("cqDiff").value : "") : "", q, opts, correct: opts[ci], exp: $("cqExp").value.trim(), hint: $("cqHint").value.trim() });
    saveState(); toast("✅ أُضيف السؤال المخصص بنجاح"); renderAdmin();
  });
  $$("#cqList [data-cq-del]").forEach((b) => b.addEventListener("click", () => { S.customQuestions.splice(+b.dataset.cqDel, 1); saveState(); renderAdmin(); }));
  $("adExport").addEventListener("click", () => {
    const backup = JSON.parse(JSON.stringify(S));
    delete backup.settings.syncToken; delete backup.settings.adminToken; delete backup.settings.geminiKey;
    backup.exportedAt = new Date().toISOString();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "future-academy-games-backup.json"; a.click(); URL.revokeObjectURL(a.href);
  });
  $("adImport").addEventListener("change", (e) => {
    const file = e.target.files[0]; if (!file) return;
    file.text().then((txt) => {
      try {
        const data = JSON.parse(txt);
        if (!data || !data.profiles) throw new Error("bad");
        const keep = { webhookUrl: S.settings.webhookUrl, syncToken: S.settings.syncToken, adminToken: S.settings.adminToken, geminiProxyUrl: S.settings.geminiProxyUrl, geminiKey: S.settings.geminiKey, theme: S.settings.theme, sound: S.settings.sound, reducedMotion: S.settings.reducedMotion };
        S = Object.assign({}, DEFAULT_STATE, data); S.settings = Object.assign({}, DEFAULT_STATE.settings, data.settings || {}, keep);
        saveState(); applySettings(); buildRibbon(); renderAdmin(); fillGradeSelect($("gateGrade"), true);
        toast("✅ تمت الاستعادة من النسخة الاحتياطية");
      } catch (err2) { toast("⚠️ الملف غير صالح للاستعادة"); }
    });
  });
  $("linkSaveBtn") && $("linkSaveBtn").addEventListener("click", () => {
    const pr = S.profiles[$("linkProfileSel").value];
    const code = $("linkCodeInput").value.trim();
    if (!pr) return toast("⚠️ اختر طالب ألعاب أولًا");
    if (!code) return toast("⚠️ أدخل كود الأكاديمية (PER-####)");
    const dup = Object.values(S.profiles).find((x) => x.academyId && x.academyId.toLowerCase() === code.toLowerCase() && x.studentId !== pr.studentId);
    if (dup) return toast("⚠️ هذا الكود مربوط أصلًا بالطالب: " + dup.name);
    pr.academyId = code; touch(pr); saveState(); enqueueSync(studentPayload(pr));
    toast("🔗 تم ربط " + pr.name + " بكود الأكاديمية " + code);
    renderAdmin();
  });
  $("linkUnlinkBtn") && $("linkUnlinkBtn").addEventListener("click", () => {
    const pr = S.profiles[$("linkProfileSel").value];
    if (!pr) return;
    pr.academyId = ""; touch(pr); saveState(); enqueueSync(studentPayload(pr));
    toast("تم فك ربط " + pr.name);
    renderAdmin();
  });
  $("linkExportBtn") && $("linkExportBtn").addEventListener("click", () => {
    const rows = [["academyId", "gamesStudentId", "name", "grade", "totalStars"].join(",")];
    Object.values(S.profiles).forEach((x) => rows.push([x.academyId || "", x.studentId, '"' + String(x.name || "").replace(/"/g, "") + '"', (GRADE_META[x.gradeKey] || {}).label || x.gradeKey, totalStars(x)].join(",")));
    const blob = new Blob([String.fromCharCode(0xFEFF) + rows.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "games-academy-linked.csv"; a.click(); URL.revokeObjectURL(a.href);
  });
  $("linkCsvInput") && $("linkCsvInput").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0]; if (!file) return;
    file.text().then((txt) => {
      linkCsvRows = parseCsvText(txt);
      if (!linkCsvRows.length) toast("⚠️ لم أجد أعمدة كود/اسم مناسبة في الملف (يلزم person_id و full_name)");
      renderLinkSuggestions();
    }).catch(() => toast("⚠️ تعذر قراءة الملف"));
  });
  renderLinkSuggestions();
  $("adResetStudent").addEventListener("click", () => {
    const ids = Object.keys(S.profiles); if (!ids.length) return toast("لا يوجد طلاب على هذا الجهاز بعد");
    const choose = prompt("اكتب كود الطالب المراد إعادة تعيينه:\n" + ids.map((id) => S.profiles[id].name + " — " + id).join("\n"));
    const p = S.profiles[(choose || "").trim()];
    if (!p) return toast("⚠️ لم يتم العثور على هذا الكود");
    if (!confirm("سيتم تصفير نجوم وكوينز وسجل «" + p.name + "» على هذا الجهاز فقط. متأكد؟")) return;
    p.starsBy = { math: 0, arabic: 0, english: 0, science: 0, social: 0, higher: 0, mental: 0, discover: 0 };
    p.coins = 50; p.attempts = 0; p.mistakes = 0; p.lessonMastery = {}; p.lessonStars = {}; p.errorLog = []; p.rewardedKeys = {}; p.adventureBaseline = {};
    touch(p); saveState(); renderStudentPill(); toast("✅ تمت إعادة تعيين بيانات الطالب محليًّا");
  });
}
function pullAllIfAdmin() {
  if (!S.settings.webhookUrl || !(S.settings.adminToken || S.settings.syncToken)) return;
  const token = S.settings.adminToken || S.settings.syncToken;
  fetch(S.settings.webhookUrl + "?token=" + encodeURIComponent(token) + "&admin=1")
    .then((r) => r.json()).then((data) => {
      const list = Array.isArray(data && data.students) ? data.students : [];
      let merged = 0;
      list.forEach((r) => {
        if (!r.studentId) return;
        let local = S.profiles[r.studentId];
        if (!local && r.academyId) local = Object.values(S.profiles).find((x) => x.academyId === r.academyId) || null;
        if (!local) {
          S.profiles[r.studentId] = { studentId: r.studentId, name: r.name || "طالب", gradeKey: GRADE_KEYS.includes(r.gradeKey) ? r.gradeKey : "g1", avatar: r.avatar || "🎓", pinHash: "", academyId: r.academyId || "", starsBy: r.starsBy || {}, coins: Number(r.coins || 50), attempts: Number(r.attempts || 0), mistakes: Number(r.mistakes || 0), lessonMastery: {}, lessonStars: {}, errorLog: [], rewardedKeys: {}, adventureBaseline: {}, lastActivity: null, createdAt: Date.now(), updatedAt: Number(r.updatedAt || Date.now()) };
          merged++;
        } else if (Number(r.updatedAt || 0) > Number(local.updatedAt || 0)) {
          local.name = r.name || local.name; if (r.academyId) local.academyId = r.academyId; local.starsBy = Object.assign({}, local.starsBy, r.starsBy || {});
          local.coins = Math.max(local.coins || 0, Number(r.coins || 0)); local.updatedAt = Number(r.updatedAt); merged++;
        }
      });
      if (merged) { saveState(); renderStudentPill(); toast("☁️ تم جلب " + merged + " سجلًا من الجدول السحابي"); }
    }).catch(() => {});
}

/* ---------- المعلم الذكي ---------- */
let tutorContext = null, tutorBusy = false;
function updateTutorNote() {
  const note = $("tutorNote"); if (!note) return;
  if (S.settings.geminiProxyUrl) note.textContent = "متصل بخادم الأكاديمية الآمن (Proxy) — مفتاح الـ API لا يظهر في المتصفح.";
  else if (S.settings.geminiKey) note.textContent = "يعمل بمفتاح جهاز المعلم المحفوظ محليًّا على هذا الجهاز فقط.";
  else note.textContent = "وضع الشرح المحلي: الشرح والتلميح من سؤالك الحالي فورًا. فعّل البروكسي من لوحة المعلم لمحادثة ذكية كاملة.";
}
function tutorAdd(who, text) {
  const box = $("tutorMessages"); const d = document.createElement("div");
  d.className = "tutor-msg " + who; d.textContent = text; box.appendChild(d); box.scrollTop = box.scrollHeight;
}
function openTutor(context) {
  tutorContext = context || tutorContext;
  $("tutorDrawer").hidden = false; updateTutorNote();
  if (context && (context.exp || context.hint)) {
    tutorAdd("user", "اشرح لي: " + context.question);
    tutorAdd("bot", (context.exp ? "📖 الشرح: " + context.exp : "") + (context.hint ? "\n💡 تلميح: " + context.hint : ""));
  } else if (!$("tutorMessages").children.length) {
    tutorAdd("bot", "أهلًا يا بطل! 👋 اسألني عن أي سؤال لم تفهمه، وسأشرحه لك خطوة خطوة. يمكنك أيضًا أن تقول: «اديني مثالًا مشابهًا».");
  }
  $("tutorInput").focus();
}
async function tutorAsk(message) {
  if (tutorBusy) return; tutorBusy = true;
  tutorAdd("user", message);
  const typing = document.createElement("div"); typing.className = "tutor-msg bot"; typing.textContent = "يفكّر… ✍️";
  $("tutorMessages").appendChild(typing);
  try {
    let reply = null;
    if (S.settings.geminiProxyUrl) {
      const r = await fetch(S.settings.geminiProxyUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "AI_PROXY", token: S.settings.syncToken || S.settings.adminToken || "", message, context: tutorContext || {} }) });
      const j = await r.json(); reply = j.reply || j.text || null;
    } else if (S.settings.geminiKey) {
      const prompt = "أنت معلم ابتدائي مصري ودود يشرح بالعربية البسيطة لطفل من 6 إلى 12 سنة. سؤال الطالب: " + message + "\nسياق السؤال الحالي: " + JSON.stringify(tutorContext || {}) + "\nأجب باختصار واضح وخطوات مرقمة إن لزم، ومثال مشابه قصير.";
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + encodeURIComponent(S.settings.geminiKey), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const j = await r.json();
      reply = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts[0].text;
    }
    if (!reply) {
      const c = tutorContext || {};
      if (c.exp) reply = "📖 " + c.exp + (c.hint ? "\n💡 وتذكّر التلميح: " + c.hint : "") + "\n\nجرّب الآن أن تطبّق الفكرة على السؤال بنفسك وسأصحّح لك.";
      else if (/مثال|مشابه|مثله/.test(message)) reply = "مثال مشابه من نفس مهارة درسك: اقرأ السؤال الحالي مرة أخرى، ثم غيّر الأرقام أو الكلمات في ذهنك وحلّ بنفس الخطوات. اكتب محاولتك هنا وسأراجعها معك خطوة بخطوة.";
      else reply = "سؤال جميل يا بطل! 📚 جرّب هذه الخطة: ١) اقرأ السؤال كاملًا وحدّد المطلوب. ٢) ابحث عن الكلمة المفتاحية في السؤال. ٣) طبّق القاعدة التي تعلمتها في الدرس. اكتب لي محاولتك الأولى وسأساعدك نكمل معًا خطوة بخطوة.";
    }
    typing.textContent = reply;
  } catch (e) {
    typing.textContent = "تعذّر الاتصال بالمساعد الآن — لكن شرح السؤال الحالي متاح فورًا من زرار «اشرح لي» أثناء اللعب. 📖";
  }
  $("tutorMessages").scrollTop = $("tutorMessages").scrollHeight;
  tutorBusy = false;
}

/* ---------- الإعدادات العامة ---------- */
function applySettings() {
  document.body.dataset.theme = S.settings.theme || "day";
  document.documentElement.dataset.motion = S.settings.reducedMotion ? "reduced" : "";
  $("btnSound").classList.toggle("off", !S.settings.sound);
  $("btnSound").textContent = S.settings.sound ? "🔊" : "🔇";
  $("btnMotion").classList.toggle("off", !S.settings.reducedMotion);
  updateSyncBadge();
}

/* ---------- التهيئة وربط الأحداث ---------- */
function init() {
  loadState(); applySettings();
  fillGradeSelect($("gateGrade"), true);
  $("gateAvatars").innerHTML = AVATARS.map((a, i) => '<button type="button" class="avatar-pick' + (i === 0 ? " selected" : "") + '" data-av="' + a + '" aria-label="صورة رمزية">' + a + "</button>").join("");
  $$("#gateAvatars .avatar-pick").forEach((b) => b.addEventListener("click", () => { gateAvatar = b.dataset.av; $$("#gateAvatars .avatar-pick").forEach((x) => x.classList.toggle("selected", x === b)); }));
  const setGateMode = (mode) => {
    gateMode = mode;
    $("gateTabExisting").classList.toggle("active", mode === "existing");
    $("gateTabNew").classList.toggle("active", mode === "new");
    $("gateAvatarWrap").hidden = mode !== "new";
    $("gatePinHint").textContent = mode === "new" ? "اختر 4 أرقام ستحفظ بها تقدمك على هذا الجهاز." : "أدخل الرقم السري الذي اخترته عند التسجيل.";
    gateError(""); renderGateSuggestions();
  };
  $("gateTabExisting").addEventListener("click", () => setGateMode("existing"));
  $("gateTabNew").addEventListener("click", () => setGateMode("new"));
  setGateMode("existing");
  $("gateGrade").addEventListener("change", renderGateSuggestions);
  $("gateName").addEventListener("input", renderGateSuggestions);
  $("gateEnterBtn").addEventListener("click", gateEnter);
  $("gatePin").addEventListener("keydown", (e) => { if (e.key === "Enter") gateEnter(); });
  $("gateName").addEventListener("keydown", (e) => { if (e.key === "Enter") gateEnter(); });
  $("gateTeacherBtn").addEventListener("click", () => { if (S.adminUnlocked) openAdminPanel(); else openPinModal(!S.adminPinHash); });
  $("resumeGoBtn").addEventListener("click", () => { if (S.activeId) enterApp(); });

  $("btnLeader").addEventListener("click", () => { showView("leaderboard"); renderLeaderboard(); });
  $("btnProfile").addEventListener("click", () => { showView("profile"); renderProfile(); });
  $("btnAdmin").addEventListener("click", () => { if (S.adminUnlocked) { renderAdmin(); showView("admin"); } else openPinModal(!S.adminPinHash); });
  $("btnLogout").addEventListener("click", () => { saveState(); S.activeId = ""; S.adminUnlocked = false; saveState(); $("appShell").hidden = true; $("gateScreen").hidden = false; renderResumeBanner(); });
  $("btnTheme").addEventListener("click", () => { S.settings.theme = S.settings.theme === "night" ? "day" : "night"; saveState(); applySettings(); });
  $("btnSound").addEventListener("click", () => { S.settings.sound = !S.settings.sound; saveState(); applySettings(); if (S.settings.sound) beep("ok"); });
  $("btnMotion").addEventListener("click", () => { S.settings.reducedMotion = !S.settings.reducedMotion; saveState(); applySettings(); toast(S.settings.reducedMotion ? "🍃 تم تقليل الحركة" : "✨ الحركة مفعّلة"); });
  $("btnTutor").addEventListener("click", () => openTutor(null));
  $("tutorCloseBtn").addEventListener("click", () => { $("tutorDrawer").hidden = true; });
  $("tutorForm").addEventListener("submit", (e) => { e.preventDefault(); const v = $("tutorInput").value.trim(); if (!v) return; $("tutorInput").value = ""; tutorAsk(v); });
  $("pinCancelBtn").addEventListener("click", () => { $("pinModal").hidden = true; });
  $("pinOkBtn").addEventListener("click", submitPin);
  $("pinInput").addEventListener("keydown", (e) => { if (e.key === "Enter") submitPin(); });
  $("certCloseBtn").addEventListener("click", () => { $("certModal").hidden = true; });
  $("certPrintBtn").addEventListener("click", () => { /* يُضبط في showCertificate */ });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { $("pinModal").hidden = true; $("certModal").hidden = true; $("tutorDrawer").hidden = true; } });

  if (S.activeId && S.profiles[S.activeId]) { renderResumeBanner(); }
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
}
document.addEventListener("DOMContentLoaded", init);
})();
