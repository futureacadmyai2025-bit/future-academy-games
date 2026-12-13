# تقرير النشر — منصة ألعاب أكاديمية المستقبل (games-platform)

- نطاق التنفيذ: مجلد `publish\` فقط + بناءات الملف الواحد عبر `build-single.js` كما هي.
- لم يُعدَّل `app.js` ولا أي ملف بيانات ولا أي نظام آخر بالمشروع (خصوصًا `server/CodeV12*` و`app/` الخاصة بالمالية).
- لا توجد أي أسرار في أي ملف منتج هنا؛ كل القيم السرية موضحة كأسماء/Placeholders فقط.
- ملاحظة عن ملفات البنوك: وصلت ملفات `bank-*.js` الأربعة أثناء العمل من وكيل آخر (آخر تعديل 01:43:13)،
  فأُعيد البناء والتجميع بعد ثباتها وضُمّنت كلها. إن تغيّرت لاحقًا أعد تشغيل:
  `node build-single.js` ثم `publish\make-release.ps1`.

## جدول الحالة

| # | الخطوة | الحالة | الدليل |
|---|--------|--------|--------|
| 1 | تحقق البيئة ومحاولة تثبيت Git/GitHub CLI عبر winget | محظور — يحتاج تدخل المستخدم | `node v26.15.0`، `Python 3.13.7` موجودان؛ `winget` و`git` و`gh` كلها `CommandNotFoundException` (غير موجودة في PATH). ولأن winget غير موجود أصلًا لم تُحاول أي تثبيتات تفاعلية ولم تُعد أي حلقة. |
| 2 | بناء نسخة الملف الواحد وفحص الأسرار | تم | انظر التفاصيل. الناتج النهائي `single-file-blogger.html` = 623,654 بايت (609.0 KiB)، `adventure=false`، وعدد أنماط `AIza...` = 0 و`AKfyc...` = 0 ورابط Macro = 0. |
| 3 | حزمة النشر ZIP عبر `make-release.ps1` | تم | `publish\future-academy-games-v2.zip` = 462,624 بايت (451.8 KiB)، 26 ملفًا داخل ZIP. |
| 4 | سكربت النشر بضغطة واحدة `deploy.ps1` | تم (السكربت جاهز ومختبر -DryRun) / النشر الفعلي محظور — يحتاج تسجيل دخول | السكربت يتحقق من git/gh، يبني، ينشر GitHub Pages عند نجاح `gh auth status`، ويطبع البدائل عند غيابه. النشر الفعلي لم يتم لأن git وgh غير مثبتين على هذا الجهاز. |
| 5 | تحقق تشغيلي بخادم محلي | تم | طلبات HTTP كلها 200 وأُوقف الخادم بعدها (انظر التفاصيل). |
| 6 | هذا التقرير | تم | الملف الحالي `publish\PUBLISH-REPORT.md`. |
| 7 | التحقق النحوي للسكربتات وJS | تم | PowerShell parser: أخطاء = 0 للسكربتين. `node --check`: ناجح. |

## التفاصيل والأدلة

### 1) البيئة

- `node --version` → `v26.15.0`
- `python --version` → `Python 3.13.7`
- `winget --version` → خطأ «not recognized» (`CommandNotFoundException`) مرة واحدة فقط.
- `git --version` و`gh --version` → نفس خطأ «غير معروف» لأنهما غير مثبتين في PATH.
- PowerShell الإصدار 5.1.19041.7725.
- قرار التثبيت: لم يُثبَّت شيء لأن شرط المهمة («عبر winget فقط إن كان موجودًا ويعمل دون طلبات تفاعلية») غير متحقق — winget نفسه غائب. التثبيت اليدوي من الروابط الرسمية خطوة متبقية على المستخدم (انظر القائمة بالأسفل).

### 2) بناء الملف الواحد

- بناء أول قبل وصول البنوك: `single-file-blogger.html bytes=332994 adventure=false`.
- وصلت بعدها ملفات البنوك الأربعة وحدّث وكيل آخر `build-single.js` و`index.html` و`sw.js` لتشملها:
  `bank-arabic.js` (62,746 بايت)، `bank-english.js` (60,072)، `bank-science.js` (84,397)، `bank-social.js` (71,401).
- أُعيد البناء عبر `node build-single.js` كما هو، فكان الناتج النهائي:
  `single-file-blogger.html bytes=623654 adventure=false` أي 623,654 بايت (609.0 KiB).
- فحص نصي على الناتج النهائي: `AIza[0-9A-Za-z_-]{20,}` = 0 تطابق، `AKfyc...` = 0، `script.google.com/macros/s/` = 0.
  أي لا مفتاح Gemini مضمّن ولا رابط Macro حقيقي في الملف المبني.

### 3) حزمة ZIP

- السكربت: `publish\make-release.ps1` — يجمع مجلد `games-platform` تكراريًا (فيُضمَّن أي `bank-*.js` جديد تلقائيًا)،
  ويستثني مجلد `publish` نفسه و`.git` إن وُجد، ويستثني `single-file-blogger.html` افتراضيًا
  لأنه ناتج Blogger منفصل (يمكن تضمينه بعد إعادة بنائه بمفتاح `-IncludeSingleFile`). يدعم `-WhatIf`.
- التشغيل (`powershell -NoProfile -ExecutionPolicy Bypass -File .\publish\make-release.ps1`) نجح، ناتجه:
  عدد الملفات المجموعة = 26، وحجم ZIP = 462,624 بايت (451.8 KiB)، وعدد مدخلات ZIP = 26.
- تحقق من محتويات ZIP ببرنامج zipfile: توجد `index.html` و`assets/...` و`games/adventure-g1..g6.html`
  والبنوك الأربعة (`bank-arabic/english/science/social.js`)، ولا توجد أي مدخلات من `publish/`،
  ولا يوجد `single-file-blogger.html` (وفق الاستثناء الافتراضي أعلاه).
- الـ ZIP الأول قبل وصول البنوك كان 399,140 بايت / 22 ملفًا وقد استُبدل بهذه النسخة النهائية.

### 4) سكربت النشر `deploy.ps1`

- السكربت: `publish\deploy.ps1`، ويفعل بالترتيب:
  - أ) يتحقق من `git` و`gh` و`node`؛ وإن غاب git/gh يطبع رسالة عربية واضحة مع روابط التثبيت الرسمية
    (`https://git-scm.com/download/win` و`https://cli.github.com/`) ويتوقف قبل النشر العلني (خروج 1 في التشغيل الحقيقي).
  - ب) يشغّل `node build-single.js` ثم يعيد بناء ZIP عبر `make-release.ps1`.
  - ج) إن نجح `gh auth status`: ينشئ أو يستخدم مستودع GitHub العام `future-academy-games`،
    يهيئ git ويرفع الفرع `main`، يفعّل GitHub Pages من الفرع الرئيسي عبر `gh api .../pages`،
    ويطبع رابط المنصة `https://<owner>.github.io/future-academy-games/`.
  - د) إن لم يكن gh مسجلًا: يطبع الخطوات البديلة الأربع: تثبيت GitHub CLI و`gh auth login` مرة ثم إعادة التشغيل؛
    بديل Netlify Drop بسحب ZIP/المجلد إلى `https://app.netlify.com/drop`؛ خطوات Apps Script والتوكنات من README
    (`server/GamesSync.gs`، Script Properties باسم `SYNC_TOKEN` و`ADMIN_TOKEN` و`GEMINI_API_KEY` الاختياري)؛
    ولصق جسر Blogger بعد ضبط `FA_PLATFORM_URL` في `blogger/bridge-snippet.html`.
- الأمان: يدعم `-DryRun` و`-WhatIf`، ويطلب كتابة `YES` صراحة قبل النشر العلني ما لم يُمرَّر `-Yes`،
  ولا يحذف أي شيء من مجلد المنصة (الحذف الوحيد في `make-release.ps1` هو مجلد التجميع المؤقت الذي أنشأه للتو في TEMP).
- الاختبار: شُغّل بـ `-DryRun` على هذا الجهاز فطبع غياب git/gh مع الروابط الرسمية والخطوات البديلة الأربع،
  وخرج برمز 0 (وضع المعاينة)، دون أي بناء أو نشر فعلي. النشر الحقيقي محظور حاليًا فقط لغياب git/gh وعدم تسجيل الدخول.

### 5) التحقق التشغيلي المحلي

شُغّل `python -m http.server` على منفذ حر (127.0.0.1) داخل `games-platform` ثم طُلبت المسارات التالية (كلها 200)، ثم أُوقف الخادم:

| المسار | النتيجة |
|--------|---------|
| `/index.html` | 200 — 8,933 بايت |
| `/assets/js/app.js` | 200 — 133,525 بايت |
| `/assets/js/data/bank-science.js` | 200 — 84,397 بايت |
| `/games/adventure-g1.html` | 200 — 213,599 بايت |

- تأكيد إيقاف الخادم بعد الاختبار: `SERVER_STOPPED=True`.

### 7) التحقق النحوي

- `make-release.ps1`: أخطاء PowerShell parser = 0. `deploy.ps1`: أخطاء = 0 (بعد إصلاحٍ تجميلي صغير أُعيد الفحص والاختبار -DryRun).
- السكربتان محفوظان بترميز UTF-8 مع BOM حتى تقرأهما PowerShell 5.1 العربية سليمة.
- لم يُلمس أي ملف JS: `node --check build-single.js` ناجح (رمز 0)،
  وفُحصت ملفات البنوك الأربعة قراءةً فقط بنجاح (`node --check` = 0 لكل ملف).
- فحص أنماط الأسرار في السكربتين المنتجين: `AIza...` = 0 و`AKfyc...` = 0 في كلٍّ منهما.

## الخطوات اليدوية المتبقية على المستخدم (9 خطوات بالترتيب)

1. **الأمان أولًا:** ألغِ مفتاح Gemini القديم من Google AI Studio، وأوقف/دوّر نشر الويبهوك (Macro) القديم.
2. ثبّت **Git** من `https://git-scm.com/download/win`، أعد فتح PowerShell، وتأكد بـ `git --version`.
3. ثبّت **GitHub CLI** من `https://cli.github.com/`، وتأكد بـ `gh --version`.
4. نفّذ `gh auth login` مرة واحدة واتبع معالجه لتسجيل الدخول إلى حساب GitHub.
5. من داخل `games-platform` شغّل `powershell -ExecutionPolicy Bypass -File .\publish\deploy.ps1`
   (أو أضف `-Yes` إن أردت تخطي سؤال التأكيد بعد فهم النشر العام)، واكتب `YES` عند المطالبة.
   سينشأ مستودع عام `future-academy-games` وتُفعَّل Pages ويُطبع الرابط.
   بديلٌ لنفس الخطوة (اختر واحدًا فقط): جرّف ZIP أو مجلد المنصة في Netlify Drop.
6. افتح رابط المنصة المنشور المطبوع وتأكد بصريًا من تحميل الواجهة والألعاب.
7. في Google Sheet جديد منفصل عن شيت المالية: الصق `server/GamesSync.gs` في Apps Script،
   اضبط Script Properties: `SYNC_TOKEN` و`ADMIN_TOKEN` (ومفتاح `GEMINI_API_KEY` جديد اختياريًا)،
   ثم شغّل `GamesSync_setup_()` مرة واحدة.
8. انشر Web app (Execute as: Me، Who has access: Anyone)، انسخ رابط `/exec`،
   وأدخله مع التوكنات في لوحة المعلم ← إعدادات المزامنة.
9. عدّل `FA_PLATFORM_URL` في `blogger/bridge-snippet.html` إلى رابط المنصة المنشور
   والصق الجسر في صفحة Blogger بدل كود البوابة القديم كاملًا.

## تحذير أمني قصير

- ألغِ مفتاح Gemini القديم فورًا ودوّر/أوقف الويبهوك القديم قبل أي إعلان عام؛ كانا مكشوفين عبر الصفحة القديمة.
- المفتاح الجديد (إن لزم) يعيش فقط في Script Properties باسم `GEMINI_API_KEY` عبر بروكسي الخادم،
  والتوكنات `SYNC_TOKEN`/`ADMIN_TOKEN` فقط في Script Properties ولوحة المعلم على جهاز المعلم —
  لا تضع أي سرٍّ في ملفات المنصة أو المستودع العام أو هذه التقارير.

## الملفات المنتجة

- `C:\Users\اكاديمية المستقبل\Documents\Default Project\أكاديمية-المستقبل\games-platform\publish\make-release.ps1`
- `C:\Users\اكاديمية المستقبل\Documents\Default Project\أكاديمية-المستقبل\games-platform\publish\deploy.ps1`
- `C:\Users\اكاديمية المستقبل\Documents\Default Project\أكاديمية-المستقبل\games-platform\publish\future-academy-games-v2.zip` (462,624 بايت، 26 ملفًا بالداخل)
- `C:\Users\اكاديمية المستقبل\Documents\Default Project\أكاديمية-المستقبل\games-platform\publish\PUBLISH-REPORT.md` (هذا التقرير)
- ناتج البناء المجدَّد: `...\games-platform\single-file-blogger.html` (623,654 بايت، بلا أسرار مضمّنة)
