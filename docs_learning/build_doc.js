const fs = require('fs');
const path = require('path');
const root = 'D:\\final project\\AdsPlatform_Final';
const out = path.join(root, 'docs_learning', 'DALEEL_Backend_Guide.html');

function esc(s){ return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function walk(dir){
  let res=[];
  for(const e of fs.readdirSync(dir,{withFileTypes:true})){
    const full=path.join(dir,e.name);
    if(e.isDirectory()){
      if(['bin','obj','.vs','.git'].includes(e.name)) continue;
      res=res.concat(walk(full));
    } else if(e.isFile() && full.endsWith('.cs')) res.push(full);
  }
  return res.sort((a,b)=>a.localeCompare(b));
}
const files = walk(root);
const nonMig = files.filter(f=>!f.includes('\\Migrations\\'));

function meta(rel,name){
  let type='Class', purpose='ملف برمجي ضمن المشروع.', usedBy='حسب السياق.';
  if(/^I[A-Z]/.test(name)) type='Interface';
  if(rel.includes('\\Migrations\\')) type='Migration/ModelSnapshot';
  if(rel.endsWith('Program.cs')) {type='Entry Point'; purpose='تشغيل التطبيق وتسجيل الخدمات والـ Middleware.'; usedBy='ASP.NET runtime';}
  if(rel.includes('\\Extensions\\') && name.endsWith('Extensions')) {type='Static Extension Class';}
  if(rel.includes('\\Common\\CurrentUser.cs')) {type='Record'; purpose='يحمل هوية المستخدم الحالي (UserId, IsAdmin).'; usedBy='Services/Controllers';}
  if(rel.includes('\\Common\\PageRequest.cs')) {type='readonly record struct'; purpose='تطبيع page/pageSize وحساب Skip.'; usedBy='Controllers/Services';}
  if(rel.includes('\\Common\\PagedResult.cs')) {purpose='شكل موحد لنتيجة مقسمة صفحات.'; usedBy='Services/Controllers';}
  if(rel.includes('\\Common\\Guard.cs')) {purpose='فحوصات ملكية/صلاحية (يرمي UnauthorizedAccessException).'; usedBy='Services';}
  if(rel.includes('\\Common\\UploadValidator.cs')) {purpose='التحقق من نوع/حجم الملف المرفوع وتحديد ContentType.'; usedBy='Services';}
  if(rel.includes('\\Extensions\\ClaimsPrincipalExtensions.cs')) {purpose='Extension Methods لقراءة UserId/Role/IsAdmin من JWT Claims.'; usedBy='Controllers';}
  if(rel.includes('\\Context\\AppDbContext.cs')) {purpose='DbContext: بوابة EF Core للجداول والعلاقات.'; usedBy='Repositories/Program.cs';}
  let m;
  if(m=rel.match(/\\Controllers\\(.*)Controller\.cs$/)){purpose=`Controller: يستقبل HTTP requests لمسار ${m[1]} ويستدعي Service.`; usedBy='Angular/HTTP + Routing';}
  else if(m=rel.match(/\\Services\\(.*)Service\.cs$/)){purpose=`Service: منطق العمل لوحدة ${m[1]}.`; usedBy='Controller عبر Interface + DI';}
  else if(m=rel.match(/\\Interfaces\\I(.*)Service\.cs$/)){purpose=`Interface: عقد خدمة ${m[1]} (ما الدوال المطلوبة).`; usedBy='Controller + DI';}
  else if(m=rel.match(/\\Repositories\\(.*)Repository\.cs$/)){purpose=`Repository: وصول بيانات ${m[1]} عبر EF Core.`; usedBy='Service عبر Interface + DI';}
  else if(m=rel.match(/\\Interfaces\\I(.*)Repository\.cs$/)){purpose=`Interface: عقد مستودع ${m[1]}.`; usedBy='Service + DI';}
  else if(m=rel.match(/\\Dto\\(.*)Dto\.cs$/)){purpose=`DTO: كائن نقل بيانات ${m[1]}.`; usedBy='Controller/Service';}
  else if(m=rel.match(/\\Entites\\(.*)\.cs$/)){purpose=`Entity: يمثل جدول ${m[1]} في قاعدة البيانات.`; usedBy='DbContext/Repositories/Services';}
  else if(m=rel.match(/\\Configurations\\(.*)Configuration\.cs$/)){purpose=`EF Fluent API Configuration لجدول ${m[1]}.`; usedBy='AppDbContext.ApplyConfigurationsFromAssembly';}
  else if(rel.includes('\\Migrations\\')){purpose='ملف Migration/ModelSnapshot منشأ من EF Core.'; usedBy='EF Core tools';}
  return {type,purpose,usedBy};
}

let html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"/>
<title>دليل مشروع DALEEL الخلفي</title>
<style>
body{font-family:Tahoma,Arial,sans-serif;line-height:1.9;margin:28px;color:#1f2937;background:#fff;}
h1,h2,h3,h4{color:#0f4c81;margin-top:1.2em;}
table{border-collapse:collapse;width:100%;margin:12px 0;font-size:14px;}
th,td{border:1px solid #cbd5e1;padding:7px;vertical-align:top;text-align:right;}
th{background:#e8f1f8;}
code,pre{font-family:Consolas,monospace;direction:ltr;text-align:left;}
pre{background:#f8fafc;border:1px solid #dbe4ee;padding:12px;overflow:auto;white-space:pre-wrap;font-size:12.5px;line-height:1.6;}
.note{background:#fff8e6;border:1px solid #f0d98a;padding:12px;border-radius:8px;}
.ok{background:#eefaf1;border:1px solid #bfe3c7;padding:12px;border-radius:8px;}
.small{color:#475569;font-size:14px;}
.toc a{color:#0f4c81;text-decoration:none;}
.sec{page-break-inside:avoid;}
</style></head><body>`;
html += `<h1>دليل مشروع DALEEL الخلفي (Backend) - شرح شامل</h1>`;
html += `<p class="small">تاريخ الإنشاء: 2026-12-10 | المشروع: AdsPlatform_Final / DALEEL | التقنية: ASP.NET Core Web API (.NET 8) + EF Core + SQL Server</p>`;
html += `<div class="note"><strong>ملاحظة أمانة علمية:</strong> تم فحص المشروع فعلياً وقراءة الملفات البرمجية. لم يتم تعديل أي ملف في المشروع. بعض الرسائل النصية العربية داخل الكود المصدري تالفة الترميز (Encoding) في المصدر الأصلي، وتم ذكر ذلك. ملف <code>MERGE_REPORT.md</code> يذكر ملفات مثل <code>DependencyInjection.cs</code> و<code>GlobalExceptionMiddleware.cs</code> لكنها <strong>غير موجودة حالياً</strong> في شجرة الملفات؛ لذلك الشرح يعتمد على الموجود فعلياً. بسبب حجم المشروع (311 ملف C#)، يحتوي هذا الدليل على: (1) شرح معماري كامل، (2) شرح سطر-بسطر للملفات الأساسية والشرائح التمثيلية الكاملة، (3) جدول لكل الكلاسات بدون استثناء، (4) شرح نمطي/وظيفي لكل وحدة، (5) ملحق كود مصدري كامل لكل ملف.</div>`;
html += `<h2 id="toc">فهرس</h2><ol class="toc">
<li><a href="#s1">مقدمة عن المشروع</a></li>
<li><a href="#s2">بنية المشروع</a></li>
<li><a href="#s3">جدول شامل لجميع الكلاسات</a></li>
<li><a href="#s4">Program.cs شرح سطرًا بسطر</a></li>
<li><a href="#s5">Common / Extensions / DbContext / GenericRepository</a></li>
<li><a href="#s6">شريحة User كاملة (تمثيلية تفصيلية)</a></li>
<li><a href="#s7">شريحة Ad كاملة (تمثيلية تفصيلية)</a></li>
<li><a href="#s8">شرح باقي الوحدات (كل الكلاسات)</a></li>
<li><a href="#s9">دورة العمليات الأساسية</a></li>
<li><a href="#s10">المفاهيم البرمجية المستخدمة</a></li>
<li><a href="#s11">أسئلة وأجوبة للمناقشة</a></li>
<li><a href="#s12">قاموس المصطلحات</a></li>
<li><a href="#s13">ملحق: الكود المصدري لكل ملف</a></li>
</ol>`;

html += `<h2 id="s1">1) مقدمة عن المشروع</h2>
<p><strong>DALEEL / AdsPlatform</strong> هو نظام إعلانات/دليل. الـ Backend (الخادم) يستقبل طلبات الواجهة الأمامية، يطبق القواعد، يتعامل مع SQL Server، ويعيد JSON.</p>
<h3>وظيفة الـ Backend</h3>
<ul><li>استقبال طلبات HTTP (GET/POST/PUT/DELETE).</li><li>التحقق من البيانات والصلاحيات.</li><li>تنفيذ منطق العمل (Business Logic).</li><li>القراءة/الكتابة في قاعدة البيانات عبر EF Core.</li><li>إرجاع استجابات HTTP واضحة.</li></ul>
<h3>التقنيات المستخدمة</h3>
<table><tr><th>التقنية</th><th>لماذا؟</th><th>أين في المشروع</th></tr>
<tr><td>ASP.NET Core Web API (.NET 8)</td><td>بناء API حديث مع DI وMiddleware وRouting</td><td><code>API/Program.cs</code>, Controllers</td></tr>
<tr><td>EF Core 8 + SQL Server</td><td>ORM للتعامل مع قاعدة بيانات علائقية</td><td>DbContext, Repositories, Configurations, Migrations</td></tr>
<tr><td>JWT Bearer</td><td>مصادقة بدون جلسة سيرفر تقليدية (Token)</td><td>Program.cs, JwtService, [Authorize]</td></tr>
<tr><td>BCrypt.Net-Next</td><td>Hash لكلمات المرور</td><td>UserService</td></tr>
<tr><td>Swagger</td><td>اختبار وتوثيق API</td><td>Program.cs</td></tr></table>
<h3>كيف يتواصل Angular مع ASP.NET Core؟</h3>
<p>Angular يرسل طلب HTTP إلى مسار مثل <code>/api/ads</code>. إن كان endpoint محمي يرسل Header: <code>Authorization: Bearer &lt;token&gt;</code>. الـ API يعالج الطلب ويعيد JSON.</p>
<h3>رحلة البيانات</h3>
<ol><li>المستخدم يتفاعل مع Angular.</li><li>Angular يرسل HTTP Request.</li><li>ASP.NET Core يمرر الطلب عبر Pipeline (Exception handler, StaticFiles, CORS, Authentication, Authorization).</li><li>Routing يختار Controller Action.</li><li>Controller يقرأ DTO/params ويستدعي Service.</li><li>Service يطبق القواعد ويستدعي Repository.</li><li>Repository يستخدم AppDbContext.</li><li>EF Core يترجم LINQ إلى SQL ويرسله لـ SQL Server.</li><li>النتيجة تعود كـ Objects.</li><li>Service يحول Entity إلى DTO.</li><li>Controller يعيد Response.</li></ol>`;

html += `<h2 id="s2">2) بنية المشروع</h2>
<table><tr><th>المشروع</th><th>المسار</th><th>الدور</th></tr>
<tr><td>ApiLayer</td><td><code>API/ApiLayer.csproj</code></td><td>طبقة العرض API: Controllers, Program.cs, JWT/CORS/Swagger, ملفات static.</td></tr>
<tr><td>BusinessLayer</td><td><code>BusinesssLayer/BusinessLayer.csproj</code> (اسم المجلد BusinesssLayer بحرف s زائد)</td><td>منطق العمل: Services, DTOs, Interfaces, Common.</td></tr>
<tr><td>DataAccessLayer</td><td><code>DataAccessLayer/DataAccessLayer.csproj</code></td><td>البيانات: Entities, DbContext, Configurations, Repositories, Migrations.</td></tr></table>
<p><strong>الاعتماد:</strong> <code>API → BusinessLayer → DataAccessLayer</code>. هذا يمنع Controller من التعامل مباشرة مع DbContext (في هذا التصميم) ويجعل Service هو منسق المنطق.</p>
<h3>لماذا فصل المسؤوليات؟</h3>
<ul><li>وضوح الكود وسهولة القراءة.</li><li>تقليل أثر التغيير.</li><li>إمكانية الاختبار (Mock للـ Interfaces).</li><li>تنظيم العمل الجماعي.</li></ul>
<h3>ملاحظة واقعية عن المشروع</h3>
<div class="note">يوجد تكرار نمط (Boilerplate) كبير: لكل ميزة تقريباً Entity + Configuration + DTOs + IRepository + Repository + IService + Service + Controller. هذا سهل الفهم لكنه كثير الملفات. بعض الرسائل النصية العربية في الكود تالفة بسبب Encoding (تظهر كرموز غريبة) وهذا عيب في المصدر يجب الانتباه له.</div>`;
fs.writeFileSync(out, html, 'utf8');
console.log('part1', files.length);
