// يبني نسخة ملف واحد جاهزة للصق في Blogger أو أي صفحة (نفس نمط مشروع الأكاديمية app/build-single.js)
// الاستخدام:
//   node build-single.js            -> ملف واحد خفيف بدون ألعاب المغامرة الست (وضع المغامرة يتحول لتدريب تفاعلي)
//   node build-single.js --adventure -> يضمّن ألعاب المغامرة الست Base64 (حجم كبير ~1.3MB إضافية)
const fs = require("fs");
const path = require("path");

const root = __dirname;
const withAdventure = process.argv.includes("--adventure");
let html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "assets", "css", "app.css"), "utf8");

html = html.replace('<link rel="stylesheet" href="assets/css/app.css">', () => "<style>\n" + css + "\n</style>");
html = html.replace(/<link rel="manifest"[^>]*>\s*/i, "");
html = html.replace(/<link rel="icon"[^>]*>\s*/i, "");

const scriptsInOrder = [
  "assets/js/config.js",
  "assets/js/data/data-math.js",
  "assets/js/data/data-math-completion.js",
  "assets/js/data/data-subjects.js",
  "assets/js/data/data-higher.js",
  "assets/js/data/data-discover.js",
  "assets/js/data/bank-arabic.js",
  "assets/js/data/bank-english.js",
  "assets/js/data/bank-science.js",
  "assets/js/data/bank-social.js",
  "assets/js/data/bank-math.js",
  "assets/js/data/data-lifeskills.js",
  "assets/js/data/data-finals.js",
  "assets/js/data/data-activities.js",
  "assets/js/app.js"
];

let inject = "";
if (withAdventure) {
  const games = {};
  for (const g of ["g1", "g2", "g3", "g4", "g5", "g6"]) {
    const file = path.join(root, "games", "adventure-" + g + ".html");
    games[g] = fs.readFileSync(file).toString("base64");
  }
  inject += "<script>window.FA_ADVENTURE_B64 = " + JSON.stringify(games) + ";</scr" + "ipt>\n";
} else {
  inject += "<script>window.FA_NO_ADVENTURE_FILES = true;</scr" + "ipt>\n";
}

for (const rel of scriptsInOrder) {
  const code = fs.readFileSync(path.join(root, rel), "utf8").replace(/<\/script>/gi, "<\\/script>");
  const tag = '<script src="' + rel + '"></script>';
  if (!html.includes(tag)) { console.log("WARNING: script tag not found: " + rel); continue; }
  const extra = rel.endsWith("app.js") ? inject : "";
  html = html.replace(tag, () => extra + "<script>\n" + code + "\n</scr" + "ipt>");
}

const out = path.join(root, "single-file-blogger.html");
fs.writeFileSync(out, html, "utf8");
const bytes = Buffer.byteLength(html);
console.log("single-file-blogger.html bytes=" + bytes + " adventure=" + withAdventure);
if (/AIza[0-9A-Za-z_-]{20,}/.test(html)) console.log("WARNING: possible baked API key pattern detected!");
if (/script\.google\.com\/macros\/s\//.test(html)) console.log("WARNING: baked webhook URL detected!");
