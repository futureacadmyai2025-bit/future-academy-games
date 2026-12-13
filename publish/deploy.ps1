<#
.SYNOPSIS
  نشر منصة ألعاب أكاديمية المستقبل على GitHub Pages بضغطة واحدة (مع بدائل آمنة).

.DESCRIPTION
  الترتيب:
  أ) يتحقق من وجود git وgh (و node) ويفشل في النهاية برسالة عربية واضحة وروابط التثبيت الرسمية إن غابا.
  ب) يبني نسخة الملف الواحد عبر node build-single.js ثم يعيد بناء ZIP عبر make-release.ps1.
  ج) إن نجح gh auth status: ينشئ (أو يستخدم) مستودع GitHub العام future-academy-games،
     يرفع المجلد، يفعّل GitHub Pages من الفرع الرئيسي main، ويطبع رابط المنصة المنشورة.
  د) إن لم يكن gh مسجلاً: يطبع خطوات بديلة قصيرة (تسجيل الدخول مرة، Netlify Drop،
     خطوات Apps Script والتوكنات من README، لصق جسر Blogger).

  الأمان:
  - يدعم -DryRun و -WhatIf (معاينة دون بناء أو نشر).
  - يطلب تأكيداً صريحاً (كتابة YES) قبل النشر العلني ما لم يُمرَّر -Yes.
  - لا يحذف أي ملف من مجلد المنصة.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\publish\deploy.ps1 -DryRun
  powershell -ExecutionPolicy Bypass -File .\publish\deploy.ps1 -WhatIf
  powershell -ExecutionPolicy Bypass -File .\publish\deploy.ps1
  powershell -ExecutionPolicy Bypass -File .\publish\deploy.ps1 -Yes
#>
[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [switch]$DryRun,
    [switch]$Yes,
    [string]$RepoName = 'future-academy-games'
)

$ErrorActionPreference = 'Continue'

$PublishDir = $PSScriptRoot
$Root = Split-Path -Parent $PublishDir
$MakeRelease = Join-Path $PublishDir 'make-release.ps1'
$ZipPath = Join-Path $PublishDir 'future-academy-games-v2.zip'
$EffectiveWhatIf = ($DryRun.IsPresent -or $WhatIfPreference -eq 'Stop')
$BlockedReasons = @()

function Test-Tool {
    param([string]$Name)
    return [bool](Get-Command $Name -ErrorAction SilentlyContinue)
}

function Should-RunStep {
    param([string]$Target, [string]$Action)
    if ($script:EffectiveWhatIf) {
        Write-Host "[معاينة/DryRun] كان سيُنفَّذ: $Action -> $Target"
        return $false
    }
    if (-not $PSCmdlet.ShouldProcess($Target, $Action)) { return $false }
    return $true
}

function Show-ManualAlternatives {
    Write-Host ""
    Write-Host "=== خطوات بديلة / يدوية قصيرة ==="
    Write-Host "1) ثبّت GitHub CLI وسجّل الدخول مرة واحدة ثم أعد تشغيل هذا السكربت:"
    Write-Host "   - GitHub CLI: https://cli.github.com/"
    Write-Host "   - ثم نفّذ: gh auth login"
    Write-Host "   - ثم أعد تشغيل: powershell -ExecutionPolicy Bypass -File .\publish\deploy.ps1"
    Write-Host "2) بديل فوري بلا كود: Netlify Drop بسحب ملف publish\future-academy-games-v2.zip أو مجلد games-platform كاملاً إلى: https://app.netlify.com/drop"
    Write-Host "3) خطوات Apps Script والتوكنات (من README):"
    Write-Host "   - أنشئ Google Sheet جديداً منفصلاً عن شيت المالية، وافتح Extensions > Apps Script والصق server/GamesSync.gs كاملاً."
    Write-Host "   - في Script Properties اضبط SYNC_TOKEN و ADMIN_TOKEN بقيم طويلة عشوائية مختلفة، و GEMINI_API_KEY اختيارياً."
    Write-Host "   - شغّل GamesSync_setup_() مرة واحدة، ثم Deploy > Web app: Execute as Me، Who has access: Anyone، وانسخ رابط /exec."
    Write-Host "   - أدخل رابط /exec مع التوكنات في لوحة المعلم ← إعدادات المزامنة (لا تضع الأسرار في أي ملف نشر عام)."
    Write-Host "4) لصق جسر Blogger: افتح blogger/bridge-snippet.html، غيّر FA_PLATFORM_URL إلى رابط المنصة المنشور، والصق الكود في صفحة Blogger «ألعاب تعليمية» (HTML) بدل كود البوابة القديم."
}

Write-Host "=== نشر منصة ألعاب أكاديمية المستقبل ==="
Write-Host "المجلد: $Root"
Write-Host "المستودع المستهدف: $RepoName (عام)"

# أ) التحقق من البيئة
Write-Host ""
Write-Host "--- أ) التحقق من git وgh وnode ---"
$HasGit = Test-Tool 'git'
$HasGh = Test-Tool 'gh'
$HasNode = Test-Tool 'node'

if ($HasGit) { Write-Host "git موجود: $(& git --version)" } else {
    Write-Host "خطأ: Git غير موجود في PATH. التثبيت الرسمي: https://git-scm.com/download/win ثم أعد فتح PowerShell."
    $BlockedReasons += 'git مفقود'
}
if ($HasGh) { Write-Host "gh موجود: $(& gh --version | Select-Object -First 1)" } else {
    Write-Host "خطأ: GitHub CLI (gh) غير موجود في PATH. التثبيت الرسمي: https://cli.github.com/ ثم أعد فتح PowerShell."
    $BlockedReasons += 'gh مفقود'
}
if ($HasNode) { Write-Host "node موجود: $(& node --version)" } else {
    Write-Host "خطأ: Node.js غير موجود في PATH. ثبّته من https://nodejs.org/ ثم أعد المحاولة."
    $BlockedReasons += 'node مفقود'
}

# ب) بناء نسخة الملف الواحد ثم ZIP
Write-Host ""
Write-Host "--- ب) بناء single-file-blogger.html ثم ZIP ---"
if ($HasNode) {
    if (Should-RunStep $Root 'node build-single.js') {
        Push-Location $Root
        try {
            & node build-single.js
            if ($LASTEXITCODE -ne 0) { $BlockedReasons += 'فشل node build-single.js' }
        } finally { Pop-Location }
    }
}
else {
    Write-Host "تخطي البناء لأن node غير موجود."
}

if (Test-Path -LiteralPath $MakeRelease) {
    if ($EffectiveWhatIf) {
        Write-Host "[معاينة] أمر إعادة بناء ZIP: powershell -ExecutionPolicy Bypass -File `"$MakeRelease`" -WhatIf"
    }
    elseif (Should-RunStep $ZipPath 'make-release.ps1 لبناء ZIP') {
        & $MakeRelease
        if ($LASTEXITCODE -ne 0 -and $LASTEXITCODE -ne $null) { $BlockedReasons += 'فشل make-release.ps1' }
    }
}
else {
    Write-Host "خطأ: make-release.ps1 غير موجود في $MakeRelease"
    $BlockedReasons += 'make-release.ps1 مفقود'
}

# حالة تسجيل دخول gh (قراءة فقط، آمنة حتى في DryRun)
$GhAuthed = $false
if ($HasGh) {
    & gh auth status *> $null
    $GhAuthed = ($LASTEXITCODE -eq 0)
    if ($GhAuthed) { Write-Host "gh auth status: مسجل الدخول بنجاح." }
    else { Write-Host "gh auth status: غير مسجل الدخول بعد." }
}

# ج) النشر على GitHub Pages إن كان gh مسجلاً وgit/gh موجودين
# د) بدائل إن لم يكن gh مسجلاً
if ($HasGit -and $HasGh -and $GhAuthed) {
    Write-Host ""
    Write-Host "--- ج) النشر إلى GitHub Pages ---"

    $Confirmed = $Yes.IsPresent -or $EffectiveWhatIf
    if (-not $Confirmed) {
        $Answer = Read-Host "تحذير: سيتم نشر مستودع عام باسم $RepoName وتفعيل GitHub Pages. اكتب YES للتأكيد، أو أي شيء آخر للإلغاء"
        $Confirmed = ($Answer -eq 'YES')
    }

    if (-not $Confirmed) {
        Write-Host "تم الإلغاء قبل النشر العلني. لم يتم رفع أي شيء."
        $BlockedReasons += 'ألغى المستخدم تأكيد النشر العلني'
    }
    elseif (Should-RunStep "github.com/*/$RepoName" 'إنشاء/استخدام مستودع GitHub العام ورفع المجلد وتفعيل Pages') {
        $Owner = (& gh api user --jq .login 2>$null)
        if ($LASTEXITCODE -ne 0 -or -not $Owner) {
            Write-Host "خطأ: تعذر قراءة اسم مستخدم GitHub عبر gh api user."
            $BlockedReasons += 'تعذر قراءة مستخدم GitHub'
        }
        else {
            $Owner = ($Owner | Select-Object -First 1).Trim()
            & gh repo view "$Owner/$RepoName" --json name *> $null
            $RepoExists = ($LASTEXITCODE -eq 0)

            if (-not (Test-Path -LiteralPath (Join-Path $Root '.git'))) {
                & git -C $Root init -b main
                if ($LASTEXITCODE -ne 0) { $BlockedReasons += 'فشل git init' }
            }

            if (-not $RepoExists) {
                & gh repo create $RepoName --public
                if ($LASTEXITCODE -ne 0) { $BlockedReasons += 'فشل gh repo create' }
            }

            if ($BlockedReasons.Count -eq 0) {
                $GitUser = & git -C $Root config user.email 2>$null
                if (-not $GitUser) {
                    Write-Host "خطأ: git user.email غير مضبوط. اضبطه مرة واحدة ثم أعد التشغيل: git config --global user.email `"you@example.com`" و git config --global user.name `"Your Name`""
                    $BlockedReasons += 'git user.email غير مضبوط'
                }
            }

            if ($BlockedReasons.Count -eq 0) {
                & git -C $Root add -A
                & git -C $Root diff --cached --quiet
                if ($LASTEXITCODE -ne 0) {
                    & git -C $Root commit -m "نشر منصة ألعاب أكاديمية المستقبل v2"
                }
                & git -C $Root remote get-url origin *> $null
                if ($LASTEXITCODE -ne 0) {
                    & git -C $Root remote add origin "https://github.com/$Owner/$RepoName.git"
                }
                & git -C $Root push -u origin main

                # تفعيل GitHub Pages من الفرع الرئيسي (قد يفشل إن كان مفعّلاً من قبل؛ عندها نعرض حالته)
                & gh api --method POST "repos/$Owner/$RepoName/pages" -f "source[branch]=main" -f "source[path]=/" *> $null
                if ($LASTEXITCODE -ne 0) {
                    Write-Host "ملحوظة: تفعيل Pages ردّ بخطأ (قد يكون مفعّلاً من قبل). حالة Pages الحالية:"
                    & gh api "repos/$Owner/$RepoName/pages"
                }
                $PlatformUrl = "https://$Owner.github.io/$RepoName/"
                Write-Host ""
                Write-Host "تم النشر إن نجحت الخطوات أعلاه. رابط المنصة المنشورة:"
                Write-Host $PlatformUrl
                Show-ManualAlternatives
            }
        }
    }
}
else {
    Write-Host ""
    Write-Host "--- د) gh غير مسجل أو أدوات ناقصة: لا نشر علني الآن ---"
    Show-ManualAlternatives
    if (-not $GhAuthed -and $HasGh) { $BlockedReasons += 'gh غير مسجل الدخول' }
}

Write-Host ""
if ($EffectiveWhatIf) {
    Write-Host "[معاينة/DryRun] انتهت المعاينة دون بناء أو نشر فعلي."
    if ($BlockedReasons.Count -gt 0) {
        Write-Host "في التشغيل الحقيقي سيتوقف النشر بسبب: $($BlockedReasons -join '، ')"
    }
    exit 0
}

if ($BlockedReasons.Count -gt 0) {
    Write-Host "توقف: لم يكتمل النشر العلني بسبب: $($BlockedReasons -join '، ')"
    Write-Host "راجع الخطوات أعلاه ثم أعد تشغيل السكربت."
    exit 1
}

Write-Host "اكتمل السكربت."
exit 0
