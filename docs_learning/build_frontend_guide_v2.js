const fs=require('fs');
const path=require('path');
const root='D:\\final project\\AdsPlatform_Final';
const out=path.join(root,'docs_learning','DALEEL_Frontend_Angular_Guide.html');
function esc(s){return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

const ctrlDir=path.join(root,'API','Controllers');
const controllers=fs.readdirSync(ctrlDir).filter(x=>x.endsWith('.cs')).sort();
const eps=[];
for(const f of controllers){
  const t=fs.readFileSync(path.join(ctrlDir,f),'utf8');
  const base=(t.match(/\[Route\("([^"]+)"\)\]/)||[])[1]||'';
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

const components = [
  {name:'App (app.ts)', path:'src/app/app.ts', purpose:'الكمبوننت الجذر للتطبيق.', ts:'يعرّف AppComponent بـ selector `app-root` ويستخدم RouterOutlet في القالب لعرض الصفحات حسب المسار. لا يحتوي منطق أعمال، فقط نقطة تركيب التطبيق.'},
  {name:'HeaderComponent', path:'src/app/shared/components/header/header.component.ts', purpose:'الهيدر/شريط التنقل العلوي.', ts:'يحتوي حالة تسجيل الدخول (`isLoggedIn`), المستخدم الحالي (`currentUser`), صورة البروفايل، وحالة فتح القائمة `isMenuOpen` ونص البحث. في `ngOnInit` يشترك في `currentUser$` و `profileImage$` من AuthService لتحديث الواجهة تلقائياً. دوال: `onSearch()` تنقل إلى صفحة search مع query param، `toggleMenu()/closeMenu()` للتحكم بالقائمة، `logout()` ينفذ AuthService.logout ثم ينقل للهوم، و`resolvedProfileImageUrl` يعيد رابط صورة مناسب.'},
  {name:'FooterComponent', path:'src/app/shared/components/footer/footer.component.ts', purpose:'الفوتر السفلي.', ts:'يعرض سنة حالية (`year`) ويعرف هل المستخدم مسجل دخول عبر الاشتراك في `currentUser$`. دالة `logout()` تسجل الخروج وتعيد التوجيه للصفحة الرئيسية.'},
  {name:'HomeComponent', path:'src/app/components/home/home.component.ts', purpose:'الصفحة الرئيسية.', ts:'يحمّل بيانات الصفحة عند `ngOnInit`: التصنيفات الرئيسية، إعلانات مميزة، أعمال مميزة، منتجات مميزة. يستخدم Services (Category/Ad/Business/Product) مع `finalize` لإيقاف loading. يحتوي بحث رئيسي `onHeroSearch()` ينقل لصفحة البحث. عند الضغط على تصنيف `onCategoryClick()` يفتح/يغلق التصنيفات الفرعية ويحملها من API عند الحاجة ويخزنها في `subCategoriesByParentId` (cache بسيط). فيه دوال mapping لتحويل بيانات API إلى Cards ودوال مساعدة للأيقونة/السعر/إزالة التكرار.'},
  {name:'LoginComponent', path:'src/app/components/auth/login/login.component.ts', purpose:'صفحة تسجيل الدخول.', ts:'يستخدم ReactiveFormsModule مع FormGroup فيه `usernameOrEmail` و `password` وValidators.required. عند `onSubmit()` يتحقق من صحة الفورم، يبني `LoginRequest`، يستدعي `authService.login()`، وفي النجاح يعرض رسالة وينقل إلى `/home`. في الخطأ يعرض رسالة من `getApiErrorMessage()`. يستخدم `isLoading` لمنع التكرار و `ChangeDetectorRef.markForCheck()` بعد finalize.'},
  {name:'RegisterComponent', path:'src/app/components/auth/register/register.component.ts', purpose:'صفحة إنشاء حساب.', ts:'FormGroup فيه username/email/password مع Validators (required, email, maxLength, minLength). في `onSubmit()` يبني RegisterRequest ويستدعي `authService.register()`. عند النجاح يعرض رسالة ويعمل reset للفورم. عند الخطأ يعرض رسالة API.'},
  {name:'AdsListComponent', path:'src/app/components/ads/ads-list/ads-list.component.ts', purpose:'صفحة قائمة الإعلانات مع بحث/فلترة/صفحات.', ts:'يقرأ query params (`categoryId`, `q`) من ActivatedRoute. حسب الحالة يستدعي: `searchAds` أو `getAdsByCategory` أو `getAds`. يدعم Pagination (`page/pageSize/totalPages`) مع `nextPage/previousPage`. `getAdImage()` يعيد صورة الإعلان. يستخدم loading/error states.'},
  {name:'AdDetailsComponent', path:'src/app/components/ads/ad-details/ad-details.component.ts', purpose:'صفحة تفاصيل إعلان.', ts:'يقرأ id من route ويجلب الإعلان بـ `adService.getAdById()`. بعد تحميل الإعلان يجلب التصنيف ويجلب حالة المفضلة إذا المستخدم مسجل دخول. `toggleFavorite()` يضيف/يحذف من المفضلة عبر FavoriteService ويحدث `isFavorite` ورسالة الحالة. يستخدم AuthService لمعرفة هل المستخدم مسجل.'},
  {name:'AdCreateComponent', path:'src/app/components/ads/ad-create/ad-create.component.ts', purpose:'صفحة إنشاء إعلان جديد.', ts:'يبني Reactive Form لحقول الإعلان (تصنيف رئيسي/فرعي، منطقة، عنوان، سعر، وصف...). في `ngOnInit` يحمّل التصنيفات الرئيسية والمناطق. عند تغيير التصنيف الرئيسي يحمّل الأبناء. `onImagesSelected()` يتحقق من نوع/حجم الصور ويحفظها في `selectedImages` ويجهز previews. `onSubmit()` يبني `FormData` (لأن الرفع multipart) ويستدعي `adService.createAd()` ثم يعيد التوجيه إلى `/account/ads`.'},
  {name:'FavoritesComponent', path:'src/app/components/account/favorites/favorites.component.ts', purpose:'صفحة مفضلة المستخدم.', ts:'يقرأ userId من AuthService ثم يستدعي `favoriteService.getFavoritesByUser(userId)` ويعرض القائمة. يدير loading/error.'},
  {name:'MyAdsComponent', path:'src/app/components/account/my-ads/my-ads.component.ts', purpose:'صفحة إعلاناتي (عرض/تعديل/حذف).', ts:'يحمّل إعلانات المستخدم الحالي عبر `adService.getAdsByUser()`. يحتوي نموذج تعديل `editForm`. `startEdit()` يملأ النموذج ببيانات الإعلان، `saveEdit()` يبني AdUpdateRequest ويستدعي `updateAd()` ثم يعيد تحميل القائمة، `cancelEdit()` يلغي التعديل، `deleteAd()` يؤكد ثم يستدعي `deleteAd()`.'},
  {name:'MyBusinessesComponent', path:'src/app/components/account/my-businesses/my-businesses.component.ts', purpose:'صفحة إدارة عملي التجاري (عمل/تصنيفات/منتجات).', ts:'أكبر كمبوننت منطقياً. يحتوي 3 نماذج: businessForm, categoryForm, productForm. يحمّل regions وبيانات عمل المستخدم. إنشاء/تعديل العمل: `createBusiness()` (مع logo اختياري) و `updateBusiness()` و `uploadLogo()`. إدارة تصنيفات العمل: `saveCategory()` (إضافة أو تعديل حسب editingCategoryId)، `editCategory()`, `deleteCategory()`. إدارة المنتجات: `saveProduct()` يرسل FormData عند الإنشاء (مع صور) أو JSON عند التعديل، `editProduct()`, `deleteProduct()`. يحمّل التصنيفات ثم يحمّل منتجات كل تصنيف.'},
  {name:'BusinessesListComponent', path:'src/app/components/businesses/businesses-list/businesses-list.component.ts', purpose:'قائمة الأعمال/المتاجر.', ts:'يحمّل الأعمال من BusinessService. يدعم بحث نصي: إذا فيه keyword يستدعي `searchBusinesses` وإلا `getBusinesses`. `getBusinessImage()` يحل رابط الشعار.'},
  {name:'BusinessDetailsComponent', path:'src/app/components/businesses/business-details/business-details.component.ts', purpose:'تفاصيل عمل تجاري.', ts:'يقرأ id من route ويجلب العمل. بعد ذلك يجلب تصنيفات العمل ويختار أول تصنيف تلقائياً ثم يجلب منتجاته. `selectCategory()` يغير التصنيف المختار ويحمّل منتجاته، `clearSelectedCategory()` يمسح الاختيار. يعرض صور المنتجات/العمل عبر دوال مساعدة.'},
  {name:'CategoryDetailsComponent', path:'src/app/components/categories/category-details/category-details.component.ts', purpose:'صفحة تفاصيل تصنيف.', ts:'يقرأ category id من route. يجلب تفاصيل التصنيف (`getCategoryById`) والتصنيفات الفرعية (`getCategoryChildren`). يتعامل مع route id غير صالح ويعرض loading/error.'},
  {name:'ItemsListComponent', path:'src/app/components/items/items-list/items-list.component.ts', purpose:'قائمة المنتجات/العناصر.', ts:'يستدعي `productService.getProducts()` عند ngOnInit ويعرض المنتجات. دالة `getProductImage()` تحدد الصورة.'},
  {name:'ItemDetailsComponent', path:'src/app/components/items/item-details/item-details.component.ts', purpose:'تفاصيل منتج/عنصر.', ts:'يقرأ id من route ويجلب المنتج بالتفصيل. يدعم معرض صور: `images` getter يبني قائمة روابط، `selectImage()` يغير الصورة المعروضة، `productImage` يعيد الصورة الحالية.'},
  {name:'ProfilePageComponent', path:'src/app/components/profile/profile-page/profile-page.component.ts', purpose:'صفحة الملف الشخصي.', ts:'FormGroup لبيانات البروفايل (firstName,lastName,phoneNumber,bio). `ngOnInit` يحمّل البروفايل حسب userId من AuthService ويملأ الفورم. `onImageSelected()` يتحقق من نوع/حجم الصورة ويجهز معاينة. `uploadImage()` يرسل الصورة عبر ProfileService. `onSubmit()` يرسل تحديث بيانات البروفايل. يحدث صورة الهيدر عبر `authService.setProfileImage()` بعد التحميل.'},
  {name:'SearchPageComponent', path:'src/app/components/search/search-page/search-page.component.ts', purpose:'صفحة البحث.', ts:'يقرأ `q` من query params ويشغل البحث. يبحث في الإعلانات والأعمال معاً (`searchAds`, `searchBusinesses`) ويعرض نتائج منفصلة وحالات تحميل/خطأ لكل جزء. `runSearch()` يعيد تشغيل البحث من input.'},
  {name:'ServicesPageComponent', path:'src/app/components/services/services-page/services-page.component.ts', purpose:'صفحة الخدمات.', ts:'صفحة بسيطة تخصصية: تجلب إعلانات تصنيف الخدمات باستخدام categoryId ثابت (`17`) عبر `adService.getAdsByCategory()` وتعرضها.'},
];

const extras = [
  {name:'auth.guard.ts', purpose:'حماية المسارات.', ts:'Guard وظيفي (CanActivateFn). إذا المستخدم مسجل دخول (`authService.isAuthenticated()`) يسمح بالدخول، وإلا يعيد توجيه إلى `/login`.'},
  {name:'auth.interceptor.ts', purpose:'إضافة JWT تلقائياً.', ts:'Interceptor وظيفي يقرأ token من AuthService. إذا لا يوجد token يمرر الطلب كما هو. إذا يوجد ينسخ الطلب ويضيف Header `Authorization: Bearer <token>` ثم يرسله.'},
  {name:'api.config.ts + services', purpose:'إعداد روابط API والخدمات.', ts:'تجميع endpoints واستدعاءات HttpClient. كل Service (Ad/Auth/Business/Category/Favorite/Product/Profile/Region...) يغلف استدعاءات API ويرجع Observable. هذا يجعل الكمبوننت لا يتعامل مباشرة مع URLs.'},
  {name:'models (*.model.ts)', purpose:'تعريف أنواع البيانات.', ts:'Interfaces/Types لتمثيل شكل البيانات القادمة/المرسلة (Ad, User, Category, Business, Product...). تساعد TypeScript على التحقق من الأنواع.'},
  {name:'app.routes.ts', purpose:'مسارات التطبيق.', ts:'يحدد كل Route وأي Component يظهر، وبعض المسارات محمية بـ `canActivate: [authGuard]` مثل إنشاء إعلان، البروفايل، حسابي.'},
];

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
html+=`<p class="note"><strong>ملاحظة:</strong> هذا الملف تم تحديثه بعد فحص مشروع Angular الموجود فعلياً في: <code>D:\\final project\\AdsPlatformFrontend</code> وربطه مع الـ Backend في <code>D:\\final project\\AdsPlatform_Final</code>. الشرح مختصر ومبني على الكود الحقيقي للكمبوننتات/الخدمات.</p>`;

html+=`<h2>1) الصورة العامة</h2>
<ul>
<li><strong>Angular</strong> = واجهة المستخدم (Frontend).</li>
<li><strong>ASP.NET Core API</strong> = Backend يعالج ويخزن البيانات.</li>
<li>Angular يستدعي API عبر HttpClient ويرسل/يستقبل JSON (وأحياناً FormData للصور).</li>
<li>المصادقة تتم بـ JWT: بعد login يتم حفظ token ثم إرساله في Authorization Header.</li>
</ul>`;

html+=`<h2>2) الكمبوننتات (Components) التي عملناها + شرح TypeScript المختصر</h2>`;
html+=`<table><tr><th>الكمبوننت</th><th>المسار</th><th>وظيفته</th><th>ماذا فعلنا في TypeScript (مختصر)</th></tr>`;
for(const c of components){
  html+=`<tr><td><strong>${esc(c.name)}</strong></td><td><code>${esc(c.path)}</code></td><td>${esc(c.purpose)}</td><td>${esc(c.ts)}</td></tr>`;
}
html+=`</table>`;

html+=`<h2>3) ملفات مهمة مساعدة (غير Components لكنها مرتبطة)</h2>`;
html+=`<table><tr><th>الملف</th><th>الوظيفة</th><th>شرح TS مختصر</th></tr>`;
for(const e of extras){ html+=`<tr><td><code>${esc(e.name)}</code></td><td>${esc(e.purpose)}</td><td>${esc(e.ts)}</td></tr>`; }
html+=`</table>`;

html+=`<h2>4) تدفق مهم: تسجيل الدخول JWT</h2>
<ol>
<li>LoginComponent يأخذ بيانات الفورم ويبني LoginRequest.</li>
<li>AuthService.login() يرسل POST إلى API.</li>
<li>عند النجاح يخزن token وuser في localStorage ويحدث BehaviorSubject.</li>
<li>AuthInterceptor يضيف Bearer token تلقائياً للطلبات.</li>
<li>AuthGuard يمنع دخول الصفحات المحمية بدون token.</li>
<li>Header/Footer يتفاعلان مع حالة الدخول عبر currentUser$.</li>
</ol>`;

html+=`<h2>5) أمثلة سريعة من TS</h2>
<pre>// LoginComponent: إرسال الطلب
this.authService.login(request).subscribe({
  next: (response) => { if (response?.token) this.router.navigate(['/home']); },
  error: (error) => { this.errorMessage = getApiErrorMessage(error, '...'); }
});

// AdCreateComponent: رفع إعلان مع صور (FormData)
const formData = new FormData();
formData.append('CategoryId', String(categoryId));
formData.append('RegionId', String(formValue.regionId));
for (const image of this.selectedImages) formData.append('Images', image);
this._adService.createAd(formData).subscribe(...);

// AuthInterceptor: إضافة التوكن
const authRequest = req.clone({ setHeaders: { Authorization: \`Bearer \${token}\` } });
return next(authRequest);</pre>`;

html+=`<h2>6) خريطة Endpoints الحقيقية من Backend (مرجع ربط)</h2>`;
html+=`<table><tr><th>Controller</th><th>Base Route</th><th>Method</th><th>Route</th><th>Action</th><th>Parameters</th></tr>`;
for(const e of eps){
  const full = (e.base + (e.route?('/'+e.route.replace(/^\//,'')):'')).replace(/\/+/g,'/');
  html+=`<tr><td>${esc(e.controller)}</td><td><code>${esc(e.base)}</code></td><td>${esc(e.verb)}</td><td><code>${esc(full.startsWith('api')?'/'+full:full)}</code></td><td>${esc(e.action)}</td><td><code>${esc(e.params)}</code></td></tr>`;
}
html+=`</table>`;
html+=`<p class="note">ملاحظة: بعض النصوص العربية داخل ملفات TS في المصدر تظهر بترميز تالف (رموز غريبة)، لكن منطق الكود واضح وتم شرحه هنا حسب السلوك الفعلي.</p>`;
html+=`</body></html>`;
fs.writeFileSync(out,html,'utf8');
console.log('ok');
