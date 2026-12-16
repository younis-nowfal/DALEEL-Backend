$root = 'D:\final project\AdsPlatform_Final'
$out  = 'D:\final project\AdsPlatform_Final\docs_learning\DALEEL_Backend_Guide.html'
$files = Get-ChildItem -Recurse -File $root -Include *.cs | Where-Object { $_.FullName -notmatch '\\bin\\|\\obj\\' } | Sort-Object FullName
function Esc([string]$s){ if($null -eq $s){return ''}; return [System.Net.WebUtility]::HtmlEncode($s) }
$sb = New-Object System.Text.StringBuilder
[void]$sb.AppendLine('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"/>')
[void]$sb.AppendLine('<title>دليل مشروع DALEEL الخلفي</title>')
[void]$sb.AppendLine('<style>body{font-family:Tahoma,Arial,sans-serif;line-height:1.9;margin:28px;color:#1f2937;background:#fff;}h1,h2,h3,h4{color:#0f4c81;}table{border-collapse:collapse;width:100%;margin:12px 0;font-size:14px;}th,td{border:1px solid #cbd5e1;padding:7px;vertical-align:top;text-align:right;}th{background:#e8f1f8;}code,pre{font-family:Consolas,monospace;direction:ltr;text-align:left;}pre{background:#f8fafc;border:1px solid #dbe4ee;padding:12px;overflow:auto;white-space:pre-wrap;font-size:12.5px;line-height:1.6;} .note{background:#fff8e6;border:1px solid #f0d98a;padding:12px;border-radius:8px;} .small{color:#475569;font-size:14px;} .toc a{color:#0f4c81;text-decoration:none;}</style></head><body>')
[void]$sb.AppendLine('<h1>دليل مشروع DALEEL الخلفي (Backend) - شرح شامل</h1>')
[void]$sb.AppendLine('<p class="small">تاريخ الإنشاء: 2026-12-10 | المشروع: AdsPlatform_Final / DALEEL | التقنية: ASP.NET Core Web API (.NET 8) + EF Core + SQL Server</p>')
[void]$sb.AppendLine('<div class="note"><strong>ملاحظة صدق/أمانة:</strong> هذا الدليل مبني على قراءة الملفات الفعلية في المشروع. لم أعدّل أي ملف بالمشروع. بعض رسائل النصوص العربية داخل الكود تظهر تالفة (Encoding) في المصدر الأصلي، وذكرت ذلك. ملف MERGE_REPORT.md يذكر ملفات (DependencyInjection.cs / GlobalExceptionMiddleware.cs) لكنها <strong>غير موجودة حالياً</strong> في الشجرة؛ لذلك الشرح يعتمد على الموجود فعلياً. بسبب حجم المشروع (311 ملف C#)، تم شرح الطبقات الأساسية والشرائح التمثيلية سطراً بسطر بالتفصيل الكامل، ثم تقديم كتالوج شامل لكل الكلاسات + شرح نمطي لكل وحدة + ملحق يحتوي الكود المصدري لكل ملف حتى لا يُتجاوز أي كلاس.</div>')
[void]$sb.AppendLine('<h2 id="toc">فهرس</h2><ol class="toc"><li><a href="#s1">مقدمة</a></li><li><a href="#s2">بنية المشروع</a></li><li><a href="#s3">جدول كل الكلاسات</a></li><li><a href="#s4">Program.cs سطرًا بسطر</a></li><li><a href="#s5">Common/Extensions/DbContext/GenericRepository</a></li><li><a href="#s6">شريحة User كاملة</a></li><li><a href="#s7">شريحة Ad كاملة</a></li><li><a href="#s8">شرح باقي الوحدات</a></li><li><a href="#s9">دورة العمليات</a></li><li><a href="#s10">المفاهيم</a></li><li><a href="#s11">أسئلة المناقشة</a></li><li><a href="#s12">قاموس المصطلحات</a></li><li><a href="#s13">ملحق الكود الكامل</a></li></ol>')
[void]$sb.AppendLine('<h2 id="s1">1) مقدمة عن المشروع</h2>')
[void]$sb.AppendLine('<p><strong>DALEEL / AdsPlatform</strong> هو نظام إعلانات وخدمات. الـ Backend مسؤول عن استقبال الطلبات، تطبيق القواعد، حفظ/جلب البيانات من SQL Server، وإرجاع JSON للـ Frontend (Angular).</p>')
[void]$sb.AppendLine('<h3>التقنيات</h3><ul><li>ASP.NET Core Web API (.NET 8) — لبناء واجهة API.</li><li>Entity Framework Core 8 — ORM للتعامل مع SQL Server.</li><li>SQL Server — قاعدة بيانات علائقية.</li><li>JWT Bearer — مصادقة بالتوكن.</li><li>BCrypt.Net — هاش كلمات المرور.</li><li>Swagger — اختبار وتوثيق API.</li></ul>')
[void]$sb.AppendLine('<h3>كيف يتصل Angular بالباك إند؟</h3><p>Angular يرسل HTTP request (مثل GET/POST) إلى <code>/api/...</code>. الباك إند يمرره في Middleware ثم Routing ثم Controller ثم Service ثم Repository ثم EF Core ثم SQL Server، وتعود النتيجة JSON.</p>')
[void]$sb.AppendLine('<h2 id="s2">2) بنية المشروع</h2>')
[void]$sb.AppendLine('<table><tr><th>المشروع</th><th>المسار</th><th>الدور</th></tr><tr><td>ApiLayer</td><td><code>API/ApiLayer.csproj</code></td><td>Controllers, Program.cs, إعدادات API/JWT/CORS/Swagger.</td></tr><tr><td>BusinessLayer</td><td><code>BusinesssLayer/BusinessLayer.csproj</code> (اسم المجلد فيه s إضافية)</td><td>Services, DTOs, Interfaces, Common.</td></tr><tr><td>DataAccessLayer</td><td><code>DataAccessLayer/DataAccessLayer.csproj</code></td><td>Entities, DbContext, Configurations, Repositories, Migrations.</td></tr></table>')
[void]$sb.AppendLine('<p>الاعتماد: <code>API -> BusinessLayer -> DataAccessLayer</code>.</p>')
[void]$sb.AppendLine('<h2 id="s3">3) جدول شامل لجميع الكلاسات</h2>')
[void]$sb.AppendLine('<p>إجمالي ملفات C# (شاملة Migrations): ' + $files.Count + '</p>')
[void]$sb.AppendLine('<table><tr><th>#</th><th>الاسم</th><th>المسار</th><th>النوع</th><th>الوظيفة</th><th>من يستخدمه</th></tr>')
$i=0
foreach($f in $files){
  $i++
  $rel = $f.FullName.Replace($root+'\','')
  $name = [System.IO.Path]::GetFileNameWithoutExtension($f.Name)
  $type='Class'
  if($name -match '^I[A-Z]'){$type='Interface'}
  if($rel -match '\\Migrations\\'){$type='Migration/ModelSnapshot'}
  if($rel -match 'Program\.cs$'){$type='Entry Point'}
  if($rel -match 'Extensions\\.*Extensions\.cs$'){$type='Static Extension Class'}
  if($rel -match 'Common\\CurrentUser\.cs$'){$type='Record'}
  if($rel -match 'Common\\PageRequest\.cs$'){$type='Readonly Record Struct'}
  $purpose='ملف برمجي ضمن المشروع.'
  $usedBy='حسب السياق.'
  switch -Regex ($rel){
    '\\Controllers\\(.*)Controller\.cs$' { $purpose = "Controller: يستقبل طلبات HTTP لوحدة  ويستدعي الـ Service."; $usedBy='Angular/HTTP client + Routing'; break }
    '\\Services\\(.*)Service\.cs$' { $purpose = "Service: منطق العمل لوحدة ."; $usedBy='Controller عبر Interface + DI'; break }
    '\\Interfaces\\I(.*)Service\.cs$' { $purpose = "عقد Service لوحدة ."; $usedBy='Controller/DI'; break }
    '\\Repositories\\(.*)Repository\.cs$' { $purpose = "Repository: وصول بيانات  عبر EF Core."; $usedBy='Service عبر Interface + DI'; break }
    '\\Interfaces\\I(.*)Repository\.cs$' { $purpose = "عقد Repository لوحدة ."; $usedBy='Service/DI'; break }
    '\\Dto\\(.*)Dto\.cs$' { $purpose = "DTO لنقل بيانات ."; $usedBy='Controller/Service'; break }
    '\\Entites\\(.*)\.cs$' { $purpose = "Entity تمثل جدول ."; $usedBy='DbContext/Repository/Service'; break }
    '\\Configurations\\(.*)Configuration\.cs$' { $purpose = "إعداد Fluent API لجدول ."; $usedBy='AppDbContext.ApplyConfigurationsFromAssembly'; break }
    '\\Context\\AppDbContext\.cs$' { $purpose='DbContext الرئيسي: DbSets + تطبيق Configurations.'; $usedBy='Repositories/Program.cs'; break }
    '\\Common\\CurrentUser\.cs$' { $purpose='يحمل UserId و IsAdmin للمستخدم الحالي.'; $usedBy='Services/Controllers'; break }
    '\\Common\\Guard\.cs$' { $purpose='فحوصات ملكية/صلاحية ويرمي UnauthorizedAccessException.'; $usedBy='Services'; break }
    '\\Common\\PagedResult\.cs$' { $purpose='شكل نتيجة مقسمة صفحات.'; $usedBy='Services/Controllers'; break }
    '\\Common\\PageRequest\.cs$' { $purpose='تطبيع page/pageSize وحساب Skip.'; $usedBy='Controllers/Services'; break }
    '\\Common\\UploadValidator\.cs$' { $purpose='التحقق من ملفات الرفع (النوع/الحجم).'; $usedBy='Services'; break }
    '\\Extensions\\ClaimsPrincipalExtensions\.cs$' { $purpose='قراءة UserId/Role/Admin من Claims JWT.'; $usedBy='Controllers'; break }
    'Program\.cs$' { $purpose='تشغيل التطبيق وتسجيل الخدمات والـ Middleware.'; $usedBy='ASP.NET runtime'; break }
    '\\Migrations\\' { $purpose='تاريخ مخطط قاعدة البيانات (EF Core).'; $usedBy='EF Core'; break }
  }
  [void]$sb.AppendLine("<tr><td></td><td><code></code></td><td><code></code></td><td></td><td></td><td></td></tr>")
}
[void]$sb.AppendLine('</table>')
$sb.ToString() | Out-File -FilePath $out -Encoding utf8
Write-Output "ok-0"
