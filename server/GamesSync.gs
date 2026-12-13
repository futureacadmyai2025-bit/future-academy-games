/**
 * أكاديمية المستقبل بقوص — خادم مزامنة منصة الألعاب التعليمية (منفصل عن نظام المالية v12)
 * إصدار: GamesSync 1.0.0 (أمان أولًا)
 *
 * الإعداد مرة واحدة:
 * 1) أنشئ Google Sheet جديدًا لمنصة الألعاب (يفضل ملف منفصل عن شيت المالية).
 * 2) امتدادات Extensions > Apps Script والصق هذا الملف كاملًا.
 * 3) في Script Properties اضبط:
 *    SYNC_TOKEN    = توكن طويل عشوائي لمزامنة الطلاب (يُدخل في لوحة المعلم)
 *    ADMIN_TOKEN   = توكن إداري مختلف وأقوى (لسحب كل الطلبة وحفظ الإعدادات)
 *    GEMINI_API_KEY= مفتاح Gemini (اختياري، للبروكسي الآمن AI_PROXY فقط — لا يُظهر في المتصفح أبدًا)
 * 4) شغّل GamesSync_setup_() مرة واحدة.
 * 5) Deploy > New deployment > Web app: Execute as Me، Who has access: Anyone.
 *    انسخ رابط /exec وضعه في لوحة المعلم (حقل Webhook) مع التوكنات.
 *
 * قواعد الأمان المطبقة هنا:
 * - لا تصل أي بيانات طالب بدون توكن صحيح.
 * - سحب طالب واحد بـ SYNC_TOKEN أو ADMIN_TOKEN لسجله فقط.
 * - سحب كل الطلبة يتطلب ADMIN_TOKEN.
 * - لا يُحفظ ولا يُرجع أي PIN/Hash للطالب إطلاقًا (تُتجاهل الحقول تلقائيًا).
 * - مفتاح Gemini يعيش في Script Properties فقط ويُستخدم عبر AI_PROXY.
 */
var GAMES_STUDENTS_SHEET = "GamesStudents";
var GAMES_CONFIG_SHEET = "GamesConfig";
var GAMES_STUDENT_HEADERS = ["studentId", "name", "gradeKey", "grade", "avatar", "starsByJson", "totalStars", "coins", "attempts", "mistakes", "masteryCount", "updatedAt", "academyId"];
var GAMES_WORLD_KEYS = ["math", "arabic", "english", "science", "social", "higher", "mental", "discover"];

/* ---------------- دوال الويب ---------------- */
function doGet(e) {
  var p = (e && e.parameter) || {};
  var token = String(p.token || "");
  var isSync = token && token === getProp_("SYNC_TOKEN");
  var isAdmin = token && token === getProp_("ADMIN_TOKEN");
  if (!isSync && !isAdmin) return jsonOut_({ status: "unauthorized" });
  if (p.studentId) {
    var st = findStudent_(String(p.studentId));
    return jsonOut_({ status: "ok", student: st });
  }
  if (p.admin === "1") {
    if (!isAdmin) return jsonOut_({ status: "forbidden", error: "admin_token_required" });
    return jsonOut_({ status: "ok", students: listStudents_(), config: readConfig_() });
  }
  return jsonOut_({ status: "ok" });
}

function doPost(e) {
  var body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || "{}"); } catch (err) { return jsonOut_({ status: "bad_json" }); }
  var token = String(body.token || "");
  var isSync = token && token === getProp_("SYNC_TOKEN");
  var isAdmin = token && token === getProp_("ADMIN_TOKEN");
  if (!isSync && !isAdmin) return jsonOut_({ status: "unauthorized" });
  var action = String(body.action || "");
  if (action === "SAVE_STUDENT") return jsonOut_(saveStudent_(body));
  if (action === "SAVE_CONFIG") {
    if (!isAdmin) return jsonOut_({ status: "forbidden", error: "admin_token_required" });
    return jsonOut_(saveConfig_(body));
  }
  if (action === "AI_PROXY") return jsonOut_(aiProxy_(body));
  return jsonOut_({ status: "unknown_action" });
}

/* ---------------- حفظ وقراءة الطلاب ---------------- */
function saveStudent_(b) {
  var studentId = clean_(b.studentId, 60);
  if (!studentId) return { status: "bad_request", error: "studentId_required" };
  var starsBy = {};
  var src = (b.starsBy && typeof b.starsBy === "object") ? b.starsBy : {};
  var total = 0;
  GAMES_WORLD_KEYS.forEach(function (k) {
    var v = Math.max(0, Math.min(1000000, Math.round(Number(src[k] || 0) || 0)));
    starsBy[k] = v; total += v;
  });
  // ملحوظة أمان مقصودة: أي حقول PIN تجاهلها تمامًا (pinHash/pin/password...) فهي ليست جزءًا من المخطط.
  var row = {
    studentId: studentId,
    name: clean_(b.name, 120),
    gradeKey: clean_(b.gradeKey, 10),
    grade: clean_(b.grade, 60),
    avatar: clean_(b.avatar, 10),
    starsByJson: JSON.stringify(starsBy),
    totalStars: total,
    coins: Math.max(0, Math.min(10000000, Math.round(Number(b.coins || 0) || 0))),
    attempts: Math.max(0, Math.round(Number(b.attempts || 0) || 0)),
    mistakes: Math.max(0, Math.round(Number(b.mistakes || 0) || 0)),
    masteryCount: Math.max(0, Math.round(Number(b.masteryCount || 0) || 0)),
    updatedAt: Math.max(0, Math.round(Number(b.updatedAt || 0) || Date.now())),
    academyId: clean_(b.academyId, 40)
  };
  var sheet = getSheet_(GAMES_STUDENTS_SHEET, GAMES_STUDENT_HEADERS);
  var r = findRowBy_(sheet, row.studentId);
  var values = GAMES_STUDENT_HEADERS.map(function (h) { return row[h]; });
  if (r > 0) { sheet.getRange(r, 1, 1, values.length).setValues([values]); return { status: "updated" }; }
  sheet.appendRow(values);
  return { status: "inserted" };
}

function findStudent_(studentId) {
  var sheet = getSheet_(GAMES_STUDENTS_SHEET, GAMES_STUDENT_HEADERS);
  var r = findRowBy_(sheet, studentId);
  if (r < 0) { if (r === -1) return null; return null; }
  var vals = sheet.getRange(r, 1, 1, GAMES_STUDENT_HEADERS.length).getValues()[0];
  return rowToStudent_(vals);
}

function listStudents_() {
  var sheet = getSheet_(GAMES_STUDENTS_SHEET, GAMES_STUDENT_HEADERS);
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var rows = sheet.getRange(2, 1, last - 1, GAMES_STUDENT_HEADERS.length).getValues();
  return rows.filter(function (v) { return v[0]; }).map(rowToStudent_);
}

function rowToStudent_(vals) {
  var o = {};
  GAMES_STUDENT_HEADERS.forEach(function (h, i) { o[h] = vals[i]; });
  var starsBy = {};
  try { starsBy = JSON.parse(String(o.starsByJson || "{}")) || {}; } catch (e) { starsBy = {}; }
  return {
    studentId: String(o.studentId), name: String(o.name || ""), gradeKey: String(o.gradeKey || ""),
    grade: String(o.grade || ""), avatar: String(o.avatar || "🎓"), starsBy: starsBy,
    totalStars: Number(o.totalStars || 0) || 0, coins: Number(o.coins || 0) || 0,
    attempts: Number(o.attempts || 0) || 0, mistakes: Number(o.mistakes || 0) || 0,
    masteryCount: Number(o.masteryCount || 0) || 0, updatedAt: Number(o.updatedAt || 0) || 0, academyId: String(o.academyId || "")
    // لا يوجد أي حقل PIN هنا عمدًا
  };
}

/* ---------------- الإعدادات العامة (Config) ---------------- */
function saveConfig_(b) {
  var cfg = (b.config && typeof b.config === "object") ? b.config : {};
  // نظّف الأسرار من أي كونفج قادم من العميل: لا توكنات ولا مفاتيح تُحفظ هنا
  delete cfg.syncToken; delete cfg.adminToken; delete cfg.geminiKey; delete cfg.geminiApiKey; delete cfg.webhookUrl;
  var sheet = getSheet_(GAMES_CONFIG_SHEET, ["key", "valueJson", "updatedAt"]);
  var r = findRowBy_(sheet, "__CONFIG__");
  var vals = ["__CONFIG__", JSON.stringify(cfg), Date.now()];
  if (r > 0) sheet.getRange(r, 1, 1, 3).setValues([vals]); else sheet.appendRow(vals);
  return { status: "config_saved" };
}
function readConfig_() {
  var sheet = getSheet_(GAMES_CONFIG_SHEET, ["key", "valueJson", "updatedAt"]);
  var r = findRowBy_(sheet, "__CONFIG__");
  if (r < 0) return {};
  try { return JSON.parse(String(sheet.getRange(r, 2).getValue() || "{}")) || {}; } catch (e) { return {}; }
}

/* ---------------- بروكسي Gemini الآمن ---------------- */
function aiProxy_(b) {
  var apiKey = getProp_("GEMINI_API_KEY");
  if (!apiKey) return { status: "not_configured", error: "GEMINI_API_KEY missing in Script Properties" };
  var message = clean_(b.message, 1200);
  if (!message) return { status: "bad_request", error: "message_required" };
  var ctx = (b.context && typeof b.context === "object") ? b.context : {};
  var prompt = "أنت معلم ابتدائي مصري ودود يشرح بالعربية البسيطة لطفل من 6 إلى 12 سنة.\n" +
    "سؤال الطالب: " + message + "\n" +
    "سياق النشاط الحالي (JSON): " + JSON.stringify({ question: clean_(ctx.question, 600), lesson: clean_(ctx.lesson, 200), exp: clean_(ctx.exp, 600), hint: clean_(ctx.hint, 300) }) + "\n" +
    "أجب باختصار واضح (أقل من 120 كلمة) وخطوات مرقمة عند الحاجة، مع مثال مشابه قصير. لا تذكر أنك نموذج ذكاء اصطناعي.";
  var url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + encodeURIComponent(apiKey);
  var res = UrlFetchApp.fetch(url, {
    method: "post", contentType: "application/json", muteHttpExceptions: true,
    payload: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });
  if (res.getResponseCode() !== 200) return { status: "upstream_error", error: "HTTP " + res.getResponseCode() };
  var j = JSON.parse(res.getContentText() || "{}");
  var text = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts[0] && j.candidates[0].content.parts[0].text;
  return { status: "ok", reply: String(text || "حاول مرة أخرى من فضلك.") };
}

/* ---------------- أدوات داخلية ---------------- */
function getProp_(name) {
  var v = PropertiesService.getScriptProperties().getProperty(name);
  return v ? String(v).trim() : "";
}
function getSheet_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); }
  if (sh.getLastRow() === 0) { sh.appendRow(headers); return sh; }
  // ترحيل آمن لعناوين شيتات قديمة أُنشئت قبل إضافة أعمدة (مثل academyId): تُضاف الناقصة في آخر الأعمدة دون مساس بالبيانات
  var width = Math.max(headers.length, sh.getLastColumn());
  var first = sh.getRange(1, 1, 1, width).getValues()[0];
  headers.forEach(function (h) {
    if (first.indexOf(h) === -1) {
      var col = sh.getLastColumn() + 1;
      sh.getRange(1, col).setValue(h);
      first[col - 1] = h;
    }
  });
  return sh;
}
function findRowBy_(sheet, id) {
  var last = sheet.getLastRow();
  if (last < 2) return -1;
  var col = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < col.length; i++) if (String(col[i][0]) === String(id)) return i + 2;
  return -1;
}
function clean_(v, maxLen) { return String(v == null ? "" : v).replace(/[\u0000-\u001F\u007F]/g, " ").slice(0, maxLen || 200); }
function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------------- إعداد وتحقق (تشغيل يدوي من المحرر) ---------------- */
function GamesSync_setup_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  getSheet_(GAMES_STUDENTS_SHEET, GAMES_STUDENT_HEADERS);
  getSheet_(GAMES_CONFIG_SHEET, ["key", "valueJson", "updatedAt"]);
  var props = PropertiesService.getScriptProperties().getProperties();
  Logger.log("Sheets جاهزة: " + ss.getName());
  Logger.log("SYNC_TOKEN مضبوط؟ " + (props.SYNC_TOKEN ? "نعم" : "لا — اضبطه من إعدادات المشروع"));
  Logger.log("ADMIN_TOKEN مضبوط؟ " + (props.ADMIN_TOKEN ? "نعم" : "لا — اضبطه من إعدادات المشروع"));
  Logger.log("GEMINI_API_KEY مضبوط؟ " + (props.GEMINI_API_KEY ? "نعم (اختياري)" : "لا (اختياري)"));
}
function GamesSync_validate_() {
  var s = getSheet_(GAMES_STUDENTS_SHEET, GAMES_STUDENT_HEADERS);
  Logger.log("GamesStudents rows=" + Math.max(0, s.getLastRow() - 1));
  Logger.log("Config=" + JSON.stringify(readConfig_()).slice(0, 300));
}
