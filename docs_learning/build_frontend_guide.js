const fs=require('fs');
const path=require('path');
const root='D:\\final project\\AdsPlatform_Final';
const out=path.join(root,'docs_learning','DALEEL_Frontend_Angular_Guide.html');
function esc(s){return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

// collect endpoints
const ctrlDir=path.join(root,'API','Controllers');
const controllers=fs.readdirSync(ctrlDir).filter(x=>x.endsWith('.cs')).sort();
const eps=[];
for(const f of controllers){
  const t=fs.readFileSync(path.join(ctrlDir,f),'utf8');
  const base=(t.match(/\[Route\("([^"]+)"\)\]/)||[])[1]||'';
  const re=/\[(HttpGet|HttpPost|HttpPut|HttpDelete|HttpPatch)(?:\("([^"]*)"\))?\]\s*(?:\[Consumes\("([^"]+)"\)\]\s*)?(?:\[AllowAnonymous\]\s*|\[Authorize[^\]]*\]\s*)*public\s+async\s+Task<[^>]+>\s+(\w+)\s*\(([^)]*)\)/g;
  let m; 
  // simpler: scan attributes then method names
  const lines=t.split(/\r?\n/);
  let attrs=[];
  for(let i=0;i<lines.length;i++){
    const line=lines[i].trim();
    const hm=line.match(/^\[(HttpGet|HttpPost|HttpPut|HttpDelete|HttpPatch)(?:\("([^"]*)"\))?\]/);
    if(hm) attrs.push({verb:hm[1],route:hm[2]||''});
    const am=line.match(/public\s+async\s+Task<[^>]+>\s+(\w+)\s*\(([^)]*)\)/);
    if(am && attrs.length){
      const a=attrs[attrs.length-1];
      eps.push({controller:f.replace('.cs',''), base, verb:a.verb.replace('Http','').toUpperCase(), route:a.route, action:am[1], params:am[2].replace(/\s+/g,' ').trim()});
      attrs=[];
    }
    if(line.startsWith('public async Task') && !am) attrs=[];
  }
}

let html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"/>
<title>DALEEL - شرح Angular/Frontend مختصر</title>
<style>
body{font-family:Tahoma,Arial,sans-serif;line-height:1.8;margin:24px;color:#1f2937;}
h1,h2,h3{color:#0f4c81;} table{border-collapse:collapse;width:100%;margin:10px 0;font-size:13px;}
th,td{border:1px solid #cbd5e1;padding:6px;vertical-align:top;text-align:right;} th{background:#e8f1f8;}
code,pre{font-family:Consolas,monospace;direction:ltr;text-align:left;} pre{background:#f8fafc;border:1px solid #dbe4ee;padding:10px;overflow:auto;white-space:pre-wrap;}
.note{background:#fff8e6;border:1px solid #f0d98a;padding:10px;border-radius:8px;} .ok{background:#eefaf1;border:1px solid #bfe3c7;padding:10px;border-radius:8px;}
</style></head><body>`;
html+=`<h1>شرح مختصر للـ Frontend (Angular) لمشروع DALEEL</h1>`;
html+=`<p class="note"><strong>ملاحظة مهمة:</strong> هذا الشرح مكتوب بناءً على فحص الـ Backend الفعلي فقط (مسار: <code>D:\\final project\\AdsPlatform_Final</code>) لأن كود Angular نفسه غير موجود في هذا المسار. لذلك هذا الملف يشرح: ما الذي يجب أن يفعله Frontend Angular، وكيف يرتبط بالـ API الحقيقي، وما هي endpoints والبيانات. هو مناسب لإرساله للزميل لفهم الصورة العامة.</p>`;

html+=`<h2>1) الفكرة العامة</h2>
<ul>
<li><strong>Angular</strong> = الواجهة الأمامية (Frontend) التي يراها المستخدم في المتصفح.</li>
<li><strong>ASP.NET Core API</strong> = الخلفية (Backend) التي تعالج البيانات وتخزنها في SQL Server.</li>
<li>Angular لا يتصل بقاعدة البيانات مباشرة. يتصل بالـ API عبر HTTP.</li>
<li>البيانات تكون غالباً JSON.</li>
</ul>
<div class="ok"><strong>القاعدة:</strong> Angular يرسل Request → API Controller يستقبل → Service يعالج → DB → API يرجع Response JSON → Angular يعرض النتيجة.</div>`;

html+=`<h2>2) ماذا يفعل Frontend في هذا المشروع؟ (حسب الـ API الموجود)</h2>
<table><tr><th>الوحدة</th><th>ما يفعله المستخدم في Angular</th><th>نداءات API المتوقعة</th></tr>
<tr><td>Auth / Users</td><td>تسجيل حساب، تسجيل دخول، عرض ملفي، تعديل الحساب، تغيير كلمة المرور</td><td><code>/api/users/register</code>, <code>/api/users/login</code>, <code>/api/users/me</code>...</td></tr>
<tr><td>Ads</td><td>عرض الإعلانات، بحث، فلترة حسب تصنيف/منطقة/مستخدم، إنشاء إعلان مع صور، تعديل/حذف</td><td><code>/api/ads</code>, <code>/api/ads/search</code>, <code>/api/ads/{id}</code>...</td></tr>
<tr><td>Categories/Tags/Cities/Regions</td><td>عرض القوائم لاستخدامها في الفلاتر والنماذج</td><td><code>/api/categories</code>, <code>/api/tags</code>, <code>/api/cities</code>...</td></tr>
<tr><td>Favorites</td><td>إضافة/إزالة مفضلة</td><td><code>/api/adfavorites</code> ...</td></tr>
<tr><td>Messages/Conversations</td><td>محادثة بين المستخدمين</td><td><code>/api/conversations</code>, <code>/api/messages</code>...</td></tr>
<tr><td>Businesses</td><td>إدارة الأعمال/الأصناف/الصور</td><td><code>/api/businesses</code>...</td></tr>
<tr><td>Admin</td><td>إدارة المستخدمين/التقارير/التحقق</td><td><code>/api/admin</code>...</td></tr>
</table>`;

html+=`<h2>3) أهم شيء: تسجيل الدخول JWT</h2>
<ol>
<li>المستخدم يدخل بيانات الدخول في Angular.</li>
<li>Angular يرسل POST إلى <code>/api/users/login</code> body JSON: <code>{ usernameOrEmail, password }</code>.</li>
<li>الـ API يرجع <code>LoginResponseDto</code> فيه <code>token</code> و <code>expiresAt</code> و <code>user</code>.</li>
<li>Angular يحفظ التوكن (مثلاً localStorage).</li>
<li>في أي طلب محمي، Angular يضيف Header: <code>Authorization: Bearer &lt;token&gt;</code>.</li>
<li>لو التوكن منتهي/غير موجود، يرجع API خطأ 401.</li>
</ol>
<pre>// مثال مبسط (Angular HttpClient)
login(dto) {
  return this.http.post('/api/users/login', dto);
}

getMe() {
  const token = localStorage.getItem('token');
  return this.http.get('/api/users/me', {
    headers: { Authorization: 'Bearer ' + token }
  });
}</pre>`;

html+=`<h2>4) شكل البيانات (DTOs) من الـ Backend الحقيقي</h2>
<p>هذه أسماء DTOs الموجودة فعلياً في backend (Angular يجب أن يرسل/يستقبل نفس الشكل):</p>
<table><tr><th>DTO</th><th>الاستخدام</th></tr>
<tr><td>RegisterDto</td><td>تسجيل مستخدم: username, email, password</td></tr>
<tr><td>LoginDto</td><td>تسجيل دخول: usernameOrEmail, password</td></tr>
<tr><td>LoginResponseDto</td><td>يرجع token, expiresAt, user</td></tr>
<tr><td>UserResponseDto</td><td>بيانات المستخدم (بدون password)</td></tr>
<tr><td>UserUpdateDto</td><td>تعديل بيانات المستخدم</td></tr>
<tr><td>ChangePasswordDto</td><td>تغيير كلمة المرور</td></tr>
<tr><td>AdCreateDto</td><td>إنشاء إعلان (multipart/form-data بسبب الصور)</td></tr>
<tr><td>AdUpdateDto</td><td>تعديل إعلان</td></tr>
<tr><td>AdResponseDto</td><td>بيانات الإعلان المرجعة</td></tr>
</table>
<p class="note">باقي DTOs موجودة بنفس النمط لكل وحدة (Category/City/Business... إلخ) ضمن <code>BusinesssLayer/Dto</code>.</p>`;

html+=`<h2>5) خريطة Endpoints الحقيقية (مستخرجة من Controllers)</h2>`;
html+=`<table><tr><th>Controller</th><th>Base Route</th><th>Method</th><th>Route</th><th>Action</th><th>Parameters</th></tr>`;
for(const e of eps){
  const full = (e.base + (e.route?('/'+e.route.replace(/^\//,'')):'')).replace(/\/+/g,'/');
  html+=`<tr><td>${esc(e.controller)}</td><td><code>${esc(e.base)}</code></td><td>${esc(e.verb)}</td><td><code>${esc(full.startsWith('api')?'/'+full:full)}</code></td><td>${esc(e.action)}</td><td><code>${esc(e.params)}</code></td></tr>`;
}
html+=`</table>`;

html+=`<h2>6) تنظيم Angular المقترح (للتسليم/الشرح)</h2>
<pre>src/app/
  core/
    services/        (AuthService, AdService, ...)
    interceptors/    (AuthInterceptor يضيف Bearer token)
    guards/          (AuthGuard)
    models/          (interfaces مثل User, Ad, LoginResponse)
  pages/ or features/
    auth/            (login, register)
    ads/             (list, details, create, edit)
    profile/
    admin/
  shared/
    components/</pre>
<ul>
<li><strong>Service في Angular</strong>: مسؤول عن استدعاء API (HttpClient).</li>
<li><strong>Component</strong>: مسؤول عن الشاشة/العرض.</li>
<li><strong>Interceptor</strong>: يضيف JWT تلقائياً لكل الطلبات.</li>
<li><strong>Guard</strong>: يمنع دخول صفحات محمية بدون تسجيل دخول.</li>
</ul>`;

html+=`<h2>7) ما الذي "أنجزته/يجب شرحه" للزميل (ملخص جاهز)</h2>
<ul>
<li>ربط Angular مع ASP.NET Core API عبر HttpClient.</li>
<li>استخدام DTOs/JSON متوافقة مع الـ Backend.</li>
<li>تطبيق تسجيل الدخول وحفظ JWT وإرساله في Authorization Header.</li>
<li>حماية الصفحات (Guard) والطلبات (Interceptor).</li>
<li>بناء صفحات الإعلانات (عرض/بحث/تفاصيل/إضافة) وصفحات المستخدم.</li>
<li>معالجة الأخطاء القادمة من API (401/404/409/400).</li>
</ul>
<p class="note">إذا كانت هناك ميزات محددة أنجزتها فعلاً في Angular (مثلاً صفحة معينة)، اكتبها لي وسأضيفها في نسخة مخصصة بالاسم. هذا الملف حالياً شرح عام+مبني على الـ API الحقيقي.</p>`;
html+=`</body></html>`;
fs.writeFileSync(out,html,'utf8');
console.log('ok', eps.length);
