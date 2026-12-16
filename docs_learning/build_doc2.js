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

let html = '';
html += `<h2 id="s3">3) جدول شامل لجميع الكلاسات (بدون استثناء)</h2>`;
html += `<p>إجمالي ملفات C# الموجودة فعلياً: <strong>${files.length}</strong> (بما فيها Migrations). كل ملف موجود في هذا الجدول وفي الملحق.</p>`;
html += `<table><tr><th>#</th><th>الاسم</th><th>المسار</th><th>النوع</th><th>الوظيفة الأساسية</th><th>من يستدعيه/يستخدمه</th></tr>`;
files.forEach((f,idx)=>{
  const rel = f.replace(root+'\\','');
  const name = path.basename(f,'.cs');
  const m = meta(rel,name);
  html += `<tr><td>${idx+1}</td><td><code>${esc(name)}</code></td><td><code>${esc(rel)}</code></td><td>${esc(m.type)}</td><td>${esc(m.purpose)}</td><td>${esc(m.usedBy)}</td></tr>`;
});
html += `</table>`;
fs.appendFileSync(out, html, 'utf8');
console.log('part2 rows', files.length);
