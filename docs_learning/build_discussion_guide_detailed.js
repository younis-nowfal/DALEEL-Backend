const fs=require('fs');
const path=require('path');
const rootB='D:\\final project\\AdsPlatform_Final';
const rootF='D:\\final project\\AdsPlatformFrontend';
const out=path.join(rootB,'docs_learning','DALEEL_Discussion_Explanation_Detailed.html');
function esc(s){return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function read(p){return fs.readFileSync(p,'utf8');}
function exists(p){return fs.existsSync(p);}
function linesOf(p){return read(p).replace(/\r\n/g,'\n').split('\n');}
function extractMethodsCs(text){
  const out=[]; const re=/^\s*(public|private|protected|internal)\s+(?:async\s+)?(?:[\w<>\[\],\?\(\)\. ]+)\s+(\w+)\s*\(([^;{}]*)\)\s*(\{|=>)/gm;
  let m; while((m=re.exec(text))){ const name=m[2]; if(['if','for','foreach','switch','catch','while','using'].includes(name)) continue; out.push({sig:`${m[1]} ${m[0].trim().replace(/\s*\{|=>$/,'')}`.replace(/\s+/g,' ').trim(), name, params:m[3].trim()}); }
  return out.filter((v,i,a)=>a.findIndex(x=>x.name===v.name && x.params===v.params)===i);
}
function extractPropsCs(text){
  const out=[]; const re=/^\s*public\s+(?:virtual\s+)?([\w<>\[\],\?\.]+)\s+(\w+)\s*\{\s*get;.*set;.*\}/gm; let m; while((m=re.exec(text))) out.push(m[2]); return out;
}
function extractTsMethods(text){
  const out=[]; const re=/^\s*(?:async\s+)?(?!constructor)([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)\s*(?::\s*[^{=]+)?\s*\{/gm; let m; while((m=re.exec(text))) out.push(m[1]); return [...new Set(out)];
}
function extractTsProps(text){
  const out=[]; const re=/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*(?::\s*[^=;]+)?\s*=\s*[^;]+;/gm; let m; while((m=re.exec(text))){ if(!['constructor'].includes(m[1])) out.push(m[1]); } return out.slice(0,20);
}
function sectionTable(rows){ let s='<table><tr><th>الملف/الكلاس</th><th>المكان</th><th>الدور التفصيلي</th><th>أهم الدوال/الخصائص</th></tr>'; for(const r of rows){ s+=`<tr><td><code>${esc(r.name)}</code></td><td><code>${esc(r.path)}</code></td><td>${r.role}</td><td>${r.methods}</td></tr>`;} s+='</table>'; return s; }

const components=[
  ['src/app/app.ts','App','الكمبوننت الجذر. يعرض RouterOutlet فقط.'],
  ['src/app/shared/components/header/header.component.ts','HeaderComponent','الهيدر: بحث، حالة دخول، صورة المستخدم، قائمة، تسجيل خروج.'],
  ['src/app/shared/components/footer/footer.component.ts','FooterComponent','الفوتر: عرض معلومات وروابط وحالة دخول.'],
  ['src/app/components/home/home.component.ts','HomeComponent','الرئيسية: تحميل تصنيفات/إعلانات/متاجر/منتجات مميزة + بحث + فتح تصنيفات فرعية.'],
  ['src/app/components/auth/login/login.component.ts','LoginComponent','تسجيل دخول: فورم + استدعاء AuthService.login + حفظ التوكن عبر الخدمة + توجيه.'],
  ['src/app/components/auth/register/register.component.ts','RegisterComponent','تسجيل حساب جديد عبر AuthService.register.'],
  ['src/app/components/ads/ads-list/ads-list.component.ts','AdsListComponent','عرض الإعلانات مع بحث/فلترة حسب تصنيف.'],
  ['src/app/components/ads/ad-details/ad-details.component.ts','AdDetailsComponent','تفاصيل إعلان + جلب التصنيف + حالة المفضلة + إضافة/إزالة مفضلة.'],
  ['src/app/components/ads/ad-create/ad-create.component.ts','AdCreateComponent','إنشاء إعلان: تحميل مناطق/تصنيفات، اختيار صور، بناء FormData، إرسال API.'],
  ['src/app/components/account/my-ads/my-ads.component.ts','MyAdsComponent','إعلانات المستخدم: عرض، تعديل، حذف.'],
  ['src/app/components/account/favorites/favorites.component.ts','FavoritesComponent','عرض مفضلات المستخدم الحالي.'],
  ['src/app/components/account/my-businesses/my-businesses.component.ts','MyBusinessesComponent','إدارة المتجر: إنشاء/تعديل متجر، شعار، تصنيفات متجر، منتجات (إضافة/تعديل/حذف).'],
  ['src/app/components/businesses/businesses-list/businesses-list.component.ts','BusinessesListComponent','قائمة المتاجر + بحث.'],
  ['src/app/components/businesses/business-details/business-details.component.ts','BusinessDetailsComponent','تفاصيل متجر + تصنيفاته + منتجات التصنيف المختار.'],
  ['src/app/components/categories/category-details/category-details.component.ts','CategoryDetailsComponent','تفاصيل تصنيف والأبناء.'],
  ['src/app/components/items/items-list/items-list.component.ts','ItemsListComponent','قائمة المنتجات.'],
  ['src/app/components/items/item-details/item-details.component.ts','ItemDetailsComponent','تفاصيل منتج ومعرض صور.'],
  ['src/app/components/profile/profile-page/profile-page.component.ts','ProfilePageComponent','عرض/تعديل البروفايل + رفع صورة البروفايل.'],
  ['src/app/components/search/search-page/search-page.component.ts','SearchPageComponent','بحث في الإعلانات والمتاجر معاً.'],
  ['src/app/components/services/services-page/services-page.component.ts','ServicesPageComponent','عرض إعلانات تصنيف الخدمات.']
];

const servicesF=[
  ['src/app/services/auth.service.ts','AuthService','مصادقة وتخزين حالة الدخول.'],
  ['src/app/services/ad.service.ts','AdService','طلبات الإعلانات.'],
  ['src/app/services/category.service.ts','CategoryService','طلبات التصنيفات.'],
  ['src/app/services/business.service.ts','BusinessService','طلبات المتاجر.'],
  ['src/app/services/business-category.service.ts','BusinessCategoryService','تصنيفات المتجر.'],
  ['src/app/services/product.service.ts','ProductService','منتجات المتجر.'],
  ['src/app/services/favorite.service.ts','FavoriteService','المفضلة.'],
  ['src/app/services/profile.service.ts','ProfileService','الملف الشخصي.'],
  ['src/app/services/region.service.ts','RegionService','المناطق.'],
  ['src/app/services/api.config.ts','api.config','روابط API و unwrap.'],
  ['src/app/guards/auth.guard.ts','authGuard','حماية المسارات.'],
  ['src/app/interceptors/auth.interceptor.ts','authInterceptor','إضافة Bearer Token.']
];

let html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"/>
<title>DALEEL - شرح تفصيلي للمناقشة</title>
<style>body{font-family:Tahoma,Arial,sans-serif;line-height:1.9;margin:24px;color:#1f2937;}h1,h2,h3,h4{color:#0f4c81;}table{border-collapse:collapse;width:100%;margin:10px 0;font-size:13px;}th,td{border:1px solid #cbd5e1;padding:7px;vertical-align:top;text-align:right;}th{background:#e8f1f8;}code,pre{font-family:Consolas,monospace;direction:ltr;text-align:left;}pre{background:#f8fafc;border:1px solid #dbe4ee;padding:10px;overflow:auto;white-space:pre-wrap;} .note{background:#fff8e6;border:1px solid #f0d98a;padding:10px;border-radius:8px;} .small{color:#475569;}</style></head><body>`;
html+=`<h1>DALEEL - شرح تفصيلي أكثر (للمناقشة)</h1>`;
html+=`<p class="note">هذا ملف تفصيلي إضافي بجانب الملف الأول. يركز على الكلاسات/الملفات المستخدمة والمربوطة فعلياً، مع ذكر الدوال والخصائص الأساسية المستخرجة من الكود.</p>`;

html+=`<h2>1) Angular - شرح تفصيلي للكمبوننتات المستخدمة</h2>`;
html+=sectionTable(components.filter(c=>exists(path.join(rootF,c[0]))).map(([p,name,role])=>{
  const t=read(path.join(rootF,p));
  const methods=extractTsMethods(t).slice(0,18).map(x=>`<code>${esc(x)}()</code>`).join(' ، ');
  const props=extractTsProps(t).slice(0,12).map(x=>`<code>${esc(x)}</code>`).join(' ، ');
  return {name,path:p,role: role + ' <br/><span class="small">يرتبط بالخدمات/الراوت حسب الصفحة.</span>', methods:`<div><strong>دوال:</strong> ${methods||'-'}</div><div><strong>متغيرات/حالة:</strong> ${props||'-'}</div>`};
}));

html+=`<h2>2) Angular - الخدمات والملفات المساعدة</h2>`;
html+=sectionTable(servicesF.filter(s=>exists(path.join(rootF,s[0]))).map(([p,name,role])=>{
  const t=read(path.join(rootF,p));
  const methods=extractTsMethods(t).slice(0,20).map(x=>`<code>${esc(x)}()</code>`).join(' ، ');
  return {name,path:p,role,methods:`<strong>دوال:</strong> ${methods||'-'}`};
}));

html+=`<h2>3) Backend - الملفات الأساسية</h2>`;
const backendCore=[
  ['API/Program.cs','Program.cs','تشغيل التطبيق وتسجيل كل شيء (DB, DI, JWT, CORS, Swagger, Middleware, Controllers).'],
  ['DataAccessLayer/Context/AppDbContext.cs','AppDbContext','DbSets للجداول + ApplyConfigurationsFromAssembly.'],
  ['DataAccessLayer/Repositories/GenericRepository.cs','GenericRepository<T>','CRUD عام لأي كيان.'],
  ['DataAccessLayer/Interfaces/IGenericRepository.cs','IGenericRepository<T>','عقد CRUD العام.'],
  ['BusinesssLayer/Common/CurrentUser.cs','CurrentUser','بيانات المستخدم الحالي (UserId, IsAdmin).'],
  ['BusinesssLayer/Common/Guard.cs','Guard','فحص الملكية/الصلاحية.'],
  ['BusinesssLayer/Common/UploadValidator.cs','UploadValidator','فحص ملفات الصور/المرفقات.'],
  ['API/Extensions/ClaimsPrincipalExtensions.cs','ClaimsPrincipalExtensions','قراءة userId/role من JWT.'],
  ['BusinesssLayer/Services/JwtService.cs','JwtService','إنشاء التوكن JWT.'],
  ['BusinesssLayer/Interfaces/IJwtService.cs','IJwtService','عقد خدمة JWT.']
];
html+=sectionTable(backendCore.filter(x=>exists(path.join(rootB,x[0]))).map(([p,name,role])=>{
  const t=read(path.join(rootB,p));
  const methods=extractMethodsCs(t).slice(0,16).map(m=>`<code>${esc(m.name)}()</code>`).join(' ، ');
  const props=extractPropsCs(t).slice(0,12).map(x=>`<code>${esc(x)}</code>`).join(' ، ');
  return {name,path:p,role,methods:`<div><strong>دوال:</strong> ${methods||'-'}</div><div><strong>خصائص:</strong> ${props||'-'}</div>`};
}));

function addBackendGroup(title, controllerFiles){
  html+=`<h2>${esc(title)}</h2>`;
  const rows=[];
  for(const cf of controllerFiles){
    const base = cf.replace('Controller.cs','');
    const cPath=`API/Controllers/${cf}`;
    const sPath=`BusinesssLayer/Services/${base}Service.cs`;
    const siPath=`BusinesssLayer/Interfaces/I${base}Service.cs`;
    const rPath=`DataAccessLayer/Repositories/${base}Repository.cs`;
    const riPath=`DataAccessLayer/Interfaces/I${base}Repository.cs`;
    const ePath=`DataAccessLayer/Entites/${base}.cs`;
    const map=[
      ['Controller',cPath],['Service',sPath],['Service Interface',siPath],['Repository',rPath],['Repository Interface',riPath],['Entity',ePath]
    ];
    for(const [kind,p] of map){
      const full=path.join(rootB,p);
      if(!exists(full)) continue;
      const t=read(full);
      const methods=extractMethodsCs(t).slice(0,14).map(m=>`<code>${esc(m.name)}()</code>`).join(' ، ');
      const props=extractPropsCs(t).slice(0,10).map(x=>`<code>${esc(x)}</code>`).join(' ، ');
      const role = kind==='Controller' ? 'يستقبل HTTP requests ويستدعي Service.' :
                   kind==='Service' ? 'منطق العمل والتحقق وتحويل DTO/Entity.' :
                   kind==='Service Interface' ? 'عقد الدوال التي تقدمها الخدمة.' :
                   kind==='Repository' ? 'يتعامل مع DB عبر EF Core.' :
                   kind==='Repository Interface' ? 'عقد الوصول للبيانات.' :
                   'يمثل جدول/كيان قاعدة البيانات.';
      rows.push({name:path.basename(p,'.cs'), path:p, role, methods:`<div><strong>دوال:</strong> ${methods||'-'}</div><div><strong>خصائص:</strong> ${props||'-'}</div>`});
    }
  }
  html+=sectionTable(rows);
}

addBackendGroup('4) Backend - وحدة المستخدمين/المصادقة', ['UsersController.cs']);
addBackendGroup('5) Backend - وحدة الإعلانات', ['AdsController.cs','AdImagesController.cs','AdAttributesController.cs','AdTagsController.cs','AdFavoritesController.cs']);
addBackendGroup('6) Backend - التصنيفات/المناطق/المدن/الوسوم', ['CategoriesController.cs','RegionsController.cs','CitiesController.cs','TagsController.cs']);
addBackendGroup('7) Backend - المتاجر والمنتجات', ['BusinessesController.cs','BusinessCategoriesController.cs','BusinessItemsController.cs','ItemImagesController.cs']);
addBackendGroup('8) Backend - البروفايل والتفاعل', ['ProfilesController.cs','CommentsController.cs','RatingsController.cs','FollowsController.cs','SearchHistoriesController.cs']);
addBackendGroup('9) Backend - الرسائل والإشعارات والطلبات والتقارير', ['ConversationsController.cs','MessagesController.cs','MessageAttachmentsController.cs','NotificationsController.cs','RequestsController.cs','ReportsController.cs','VerificationsController.cs','NewsController.cs','SessionsController.cs','AdminController.cs']);

html+=`<h2>10) ملاحظة مناقشة سريعة</h2>
<div class="note">إذا سألك الدكتور "اشرح كلاس معين": ابدأ بـ (اسمه + مكانه + وظيفته) ثم اذكر أهم الدوال الموجودة في الجدول أعلاه، ثم اشرح مسار الطلب (من Controller إلى DB أو من Angular إلى API). هذا أسهل وأوضح أسلوب.</div>`;
html+=`</body></html>`;
fs.writeFileSync(out, html,'utf8');
console.log('ok');
