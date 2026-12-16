const fs = require('fs');
const path = require('path');
const root = 'D:\\final project\\AdsPlatform_Final';
const out = path.join(root, 'docs_learning', 'DALEEL_Backend_Guide.html');
function esc(s){ return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function walk(dir){
  let res=[]; for(const e of fs.readdirSync(dir,{withFileTypes:true})){ const full=path.join(dir,e.name);
    if(e.isDirectory()){ if(['bin','obj','.vs','.git'].includes(e.name)) continue; res=res.concat(walk(full)); }
    else if(e.isFile() && full.endsWith('.cs')) res.push(full);
  } return res.sort();
}
const files = walk(root).filter(f=>!f.includes('\\Migrations\\'));
const rel = f => f.replace(root+'\\','');
const name = f => path.basename(f,'.cs');

// group by feature name
const groups = {};
for(const f of files){
  const r = rel(f); const n = name(f);
  let g = 'Core/Misc';
  let m;
  if(r.startsWith('API\\Controllers\\')) g = n.replace(/Controller$/,'');
  else if(r.startsWith('BusinesssLayer\\Services\\')) g = n.replace(/Service$/,'');
  else if(r.startsWith('BusinesssLayer\\Interfaces\\I') && n.endsWith('Service')) g = n.slice(1).replace(/Service$/,'');
  else if(r.startsWith('DataAccessLayer\\Repositories\\')) g = n.replace(/Repository$/,'');
  else if(r.startsWith('DataAccessLayer\\Interfaces\\I') && n.endsWith('Repository')) g = n.slice(1).replace(/Repository$/,'');
  else if(r.startsWith('DataAccessLayer\\Entites\\')) g = n;
  else if(r.startsWith('DataAccessLayer\\Configurations\\')) g = n.replace(/Configuration$/,'');
  else if(r.startsWith('BusinesssLayer\\Dto\\')) {
    // map dto to feature by prefix heuristic
    g = n.replace(/Dto$/,'');
    g = g.replace(/(Create|Update|Response|Login|Register|ChangePassword|Image|Review.*|Dashboard.*)$/,'');
    if(g==='') g=n;
  }
  else if(r.startsWith('BusinesssLayer\\Common\\')) g = 'Common';
  else if(r.startsWith('API\\Extensions\\')) g = 'Extensions';
  else if(r.startsWith('DataAccessLayer\\Context\\')) g = 'DbContext';
  else if(r.endsWith('Program.cs')) g = 'Program';
  if(!groups[g]) groups[g]=[];
  groups[g].push(f);
}

let h = `<h2 id="s8">8) شرح باقي الوحدات والكلاسات (كل كلاس مذكور)</h2>`;
h += `<p>هذا القسم يضمن عدم تجاوز أي كلاس. المشروع يتبع نمطاً متكرراً واضحاً. لكل وحدة (Feature) عادة يوجد: <strong>Entity + Configuration + DTOs + Repository Interface/Class + Service Interface/Class + Controller</strong>. لذلك الشرح أدناه يوضح وظيفة كل نوع داخل كل وحدة، ثم يذكر الكلاسات الفعلية. الكود الكامل لكل ملف موجود في الملحق (القسم 13).</p>`;

h += `<div class="note"><strong>كيف تقرأ أي وحدة بسرعة؟</strong><br/>
1) Entity: شكل الجدول.<br/>2) Configuration: قيود الجدول والعلاقات.<br/>3) DTO: ما الذي يدخل/يخرج من API.<br/>4) Repository: SQL/EF Core access.<br/>5) Service: قواعد العمل والتحقق.<br/>6) Controller: endpoint HTTP.<br/>هذا النمط هو نفسه المشرح بالتفصيل في شريحة User و Ad.</div>`;

const order = Object.keys(groups).sort((a,b)=>a.localeCompare(b));
for(const g of order){
  const items = groups[g].sort();
  // skip ones deeply explained already? still list them but mark
  const deep = ['User','Ad','Common','Extensions','DbContext','Program','Generic'].includes(g) || g==='Jwt';
  h += `<h3>وحدة: ${esc(g)} ${deep?'<span class="small">(مشمولة أيضاً بشرح تفصيلي سابق/أساسي)</span>':''}</h3>`;
  h += `<table><tr><th>الكلاس/الملف</th><th>النوع</th><th>الوظيفة</th><th>أهم الدوال/الخصائص المتوقعة</th></tr>`;
  for(const f of items){
    const r = rel(f); const n = name(f);
    let type='Class'; if(/^I[A-Z]/.test(n)) type='Interface';
    if(r.includes('Dto')) type='DTO';
    if(r.includes('Entites')) type='Entity';
    if(r.includes('Configurations')) type='Configuration';
    if(r.includes('Controllers')) type='Controller';
    if(r.includes('Repositories')) type='Repository';
    if(r.includes('Services')) type='Service';
    if(r.includes('Interfaces')) type='Interface';
    let purpose='', methods='';
    if(type==='Entity'){ purpose=`يمثل صف جدول ${n} في قاعدة البيانات.`; methods='خصائص (Columns) + Navigation Properties (علاقات).'; }
    else if(type==='Configuration'){ purpose=`يحدد إعدادات EF Core لجدول ${n.replace(/Configuration$/,'')}.`; methods='Configure(...) يحدد Key/MaxLength/Required/Relations/Defaults.'; }
    else if(type==='DTO'){ purpose='نقل بيانات بين API وService (شكل الطلب/الاستجابة).'; methods='Properties فقط + أحياناً DataAnnotations.'; }
    else if(type==='Repository' && !n.startsWith('I')){ purpose=`ينفذ الوصول للبيانات لكيان ${n.replace(/Repository$/,'')}.`; methods='عادة يرث GenericRepository ويضيف دوال استعلام خاصة.'; }
    else if(type==='Interface' && n.endsWith('Repository')){ purpose=`عقد الوصول لبيانات ${n.slice(1).replace(/Repository$/,'')}.`; methods='يرث IGenericRepository + دوال خاصة.'; }
    else if(type==='Service' && !n.startsWith('I')){ purpose=`منطق العمل لوحدة ${n.replace(/Service$/,'')}.`; methods='دوال CRUD/عمليات خاصة + تحقق صلاحيات + تحويل Entity <-> DTO.'; }
    else if(type==='Interface' && n.endsWith('Service')){ purpose=`عقد خدمة ${n.slice(1).replace(/Service$/,'')}.`; methods='توقيعات الدوال التي يجب على Service تنفيذها.'; }
    else if(type==='Controller'){ purpose=`API endpoints لوحدة ${n.replace(/Controller$/,'')}.`; methods='Actions مثل Get/Post/Put/Delete تستدعي Service وتعيد IActionResult.'; }
    else { purpose='راجع الملحق للكود الكامل.'; methods='راجع الملحق.'; }
    h += `<tr><td><code>${esc(n)}</code><br/><span class="small">${esc(r)}</span></td><td>${esc(type)}</td><td>${esc(purpose)}</td><td>${esc(methods)}</td></tr>`;
  }
  h += `</table>`;
}

fs.appendFileSync(out, h, 'utf8');
console.log('part7 groups', order.length);
