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
const files = walk(root);

let h = '';
h += `<h2 id="s11">11) أسئلة وأجوبة للمناقشة الجامعية</h2>`;
const qa = [
['ما هو مشروع DALEEL؟','هو منصة إعلانات/دليل (Ads Platform) تتيح إدارة المستخدمين والإعلانات والأعمال والتفاعل معها.','نظام Web API مبني بـ ASP.NET Core يوفر خدمات REST للواجهة الأمامية مع تخزين علائقي في SQL Server عبر EF Core.','عام'],
['ما دور Backend؟','يستقبل الطلبات ويعالجها ويحفظ/يقرأ من قاعدة البيانات.','طبقة الخادم المسؤولة عن Business Logic وData Access وSecurity وإرجاع JSON Responses.','عام'],
['لماذا استخدمتم ASP.NET Core Web API؟','لأنه مناسب لبناء API بسهولة.','لأنه يوفر DI مدمج، Middleware pipeline، Routing، Model Binding/Validation، ودعم JWT وEF Core بشكل متكامل.','ASP.NET Core'],
['ما الفرق بين Controller و Service؟','Controller يستقبل الطلب، Service ينفذ المنطق.','Controller مسؤول عن HTTP concerns (routing, status codes, model binding)، بينما Service مسؤول عن قواعد العمل والتحقق والتنسيق مع Repositories.','Architecture'],
['ما فائدة Repository Pattern؟','يفصل كود قاعدة البيانات عن بقية الكود.','يعزل Data Access ويقلل التكرار (GenericRepository) ويسهل الاختبار عبر Interfaces، ويجعل Service مستقلاً عن تفاصيل EF Core.','Repository'],
['ما هو DbContext؟','كلاس يمثل الاتصال بقاعدة البيانات.','هو وحدة العمل/الجلسة في EF Core التي تتتبع الكيانات وتبني الاستعلامات وتنفذ SaveChanges.','EF Core'],
['ما معنى DbSet؟','يمثل جدول.','مجموعة typed تمثل كياناً/جدولاً ويمكن الاستعلام عنها بـ LINQ.','EF Core'],
['كيف يعمل JWT في مشروعكم؟','عند الدخول ننشئ توكن ونرسله مع الطلبات.','JwtService ينشئ Token موقع بـ HmacSha256 يحتوي Claims (UserId, Role...). العميل يرسله في Authorization header، وJwtBearer middleware يتحقق منه ثم [Authorize] يسمح/يرفض.','JWT'],
['أين يتم التحقق من ملكية الإعلان؟','في Service.','في AdService.Update/Delete يتم جلب الإعلان ثم Guard.EnsureOwner أو فحص مشابه، كما أن Add يربط UserId من CurrentUser وليس من العميل.','Security'],
['ما الفرق بين Authentication و Authorization؟','Authentication: من أنت؟ Authorization: هل مسموح لك؟','Authentication تتحقق من هوية المستخدم (JWT token)، Authorization تتحقق من صلاحياته للوصول إلى مورد معين ([Authorize], Admin, Guard).','Security'],
['لماذا DTO وليس Entity مباشرة؟','لأمان وتنظيم البيانات.','DTO يمنع over-posting ويحمي حقول حساسة مثل Password ويحدد شكل API contract بشكل مستقل عن نموذج DB.','DTO'],
['لماذا استخدمتم async/await؟','لتجنب انتظار العمليات ببطء.','لأن عمليات DB وIO غير متزامنة بطبيعتها؛ async يحسن قابلية التوسع ويمنع حجز thread أثناء انتظار SQL/file IO.','C#'],
['ما معنى Scoped في DI؟','كائن لكل طلب.','Scoped ينشئ instance واحد لكل HTTP request، وهو مناسب لـ DbContext/Repositories/Services حتى تتشارك نفس وحدة العمل ضمن الطلب.','DI'],
['كيف تمنعون تكرار الإيميل؟','نفحص قبل الحفظ.','في UserService نفحص GetByEmail/GetByUsername، وأيضاً يوجد Unique Index في UserConfiguration كحماية على مستوى قاعدة البيانات.','User'],
['كيف تحفظون كلمة المرور؟','نستخدم BCrypt hash.','عند التسجيل/تغيير كلمة المرور نستخدم BCrypt.HashPassword، وعند الدخول Verify. لا نخزن كلمة المرور الخام.','Security'],
['ماذا يحدث إذا لم يوجد المستخدم؟','نرجع خطأ.','Service يرمي KeyNotFoundException، وProgram.cs ExceptionHandler يحولها إلى 404 مع رسالة JSON.','Error handling'],
['كيف تعمل Pagination؟','نأخذ page و pageSize.','PageRequest يطبّع القيم ويحسب Skip، Repository يطبق OrderBy ثم Skip/Take وCount، والنتيجة تعود كـ PagedResult.','Pagination'],
['لماذا override BuildPagedQuery في AdRepository؟','لجلب الصور.','لأن القائمة تحتاج AdImages/ItemImages؛ بدون Include ستعود ImageUrls فارغة في DTO.','EF Core'],
['ما وظيفة ApplyConfigurationsFromAssembly؟','تطبيق إعدادات الجداول تلقائياً.','تكتشف كل IEntityTypeConfiguration في Assembly DataAccessLayer وتطبقها على ModelBuilder.','EF Core'],
['هل يمكن حذف ملف UserService؟','لا.','هو مركز منطق المستخدم (تسجيل/دخول/تحديث/كلمة مرور). حذفه يكسر UsersController وDI.','Project']
];
h += `<table><tr><th>#</th><th>السؤال</th><th>إجابة بسيطة</th><th>إجابة احترافية</th><th>المجال</th></tr>`;
qa.forEach((q,i)=>{ h += `<tr><td>${i+1}</td><td>${esc(q[0])}</td><td>${esc(q[1])}</td><td>${esc(q[2])}</td><td>${esc(q[3])}</td></tr>`; });
h += `</table>`;

h += `<h2 id="s12">12) قاموس المصطلحات</h2>`;
const terms = [
['API','واجهة برمجة تطبيقات','نقطة تواصل بين الأنظمة عبر HTTP','/api/users, /api/ads'],
['Controller','متحكم','كلاس يستقبل طلبات HTTP','UsersController'],
['Service','خدمة','كلاس منطق العمل','UserService'],
['Repository','مستودع','كلاس الوصول للبيانات','UserRepository'],
['Entity','كيان','كلاس يمثل جدول DB','User, Ad'],
['DTO','كائن نقل بيانات','شكل البيانات الداخل/الخارج','RegisterDto'],
['DbContext','سياق قاعدة البيانات','جسر EF Core مع DB','AppDbContext'],
['EF Core','Entity Framework Core','ORM لـ .NET','UseSqlServer, DbSet'],
['LINQ','استعلام مدمج','صياغة استعلامات على مجموعات','Where/Select'],
['Dependency Injection','حقن الاعتماديات','تمرير الكائنات من النظام','AddScoped, constructors'],
['JWT','JSON Web Token','توكن مصادقة موقع','JwtService'],
['Claim','ادعاء/معلومة هوية','معلومة داخل التوكن','NameIdentifier, Role'],
['Middleware','وسيط','مرحلة في خط معالجة الطلب','UseAuthentication'],
['Authorization','تفويض/صلاحية','هل يحق للمستخدم الوصول','[Authorize]'],
['Authentication','مصادقة','إثبات هوية المستخدم','JWT Bearer'],
['Migration','ترحيل','تغيير مخطط DB عبر كود','Migrations folder'],
['Swagger','توثيق API تفاعلي','واجهة تجربة endpoints','UseSwaggerUI'],
['CORS','مشاركة موارد عبر أصول','السماح لـ Angular بالاتصال','AddCors'],
['Hash','بصمة/تشويش أحادي','حماية كلمة المرور','BCrypt.HashPassword'],
['Pagination','تقسيم صفحات','تقسيم النتائج','PageRequest'],
['Scoped','نطاق الطلب','عمر كائن لكل Request','AddScoped'],
['Nullable','قابل لأن يكون فارغ','يسمح بـ null','int?, DateTime?'],
['Async','غير متزامن','لا يحجز الخيط أثناء IO','async/await'],
['IActionResult','نتيجة إجراء','نوع نتيجة Controller','Ok(), StatusCode()']
];
h += `<table><tr><th>المصطلح</th><th>عربي</th><th>المعنى</th><th>مثال من المشروع</th></tr>`;
terms.forEach(t=>{ h += `<tr><td><code>${esc(t[0])}</code></td><td>${esc(t[1])}</td><td>${esc(t[2])}</td><td>${esc(t[3])}</td></tr>`; });
h += `</table>`;

h += `<h2 id="s13">13) ملحق: الكود المصدري لكل ملف C# (بدون تجاوز)</h2>`;
h += `<p>هذا الملحق يضم الكود الفعلي لكل ملف. استخدمه مع الشرح أعلاه: ابحث عن اسم الكلاس ثم اقرأ الكود. الملفات مرتبة حسب المسار.</p>`;
for(const f of files){
  const r = f.replace(root+'\\','');
  const content = fs.readFileSync(f,'utf8');
  h += `<h3>${esc(path.basename(f))}</h3><p class="small"><code>${esc(r)}</code></p><pre>${esc(content)}</pre>`;
}
h += `<hr/><p class="small">نهاية الدليل. تم توليده من فحص الملفات الفعلية للمشروع.</p></body></html>`;
fs.appendFileSync(out, h, 'utf8');
console.log('part9 done, files', files.length);
