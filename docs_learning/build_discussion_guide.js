const fs=require('fs');
const path=require('path');
const rootB='D:\\final project\\AdsPlatform_Final';
const rootF='D:\\final project\\AdsPlatformFrontend';
const out=path.join(rootB,'docs_learning','DALEEL_Discussion_Explanation.html');
function esc(s){return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function exists(p){return fs.existsSync(p);}

function readRoutes(){
  const t=fs.readFileSync(path.join(rootF,'src/app/app.routes.ts'),'utf8');
  return t;
}
const routesText = readRoutes();

// backend registrations
const program = fs.readFileSync(path.join(rootB,'API/Program.cs'),'utf8');

function listCs(relDir){
  const dir=path.join(rootB,relDir);
  if(!exists(dir)) return [];
  return fs.readdirSync(dir).filter(f=>f.endsWith('.cs')).sort();
}

const controllers=listCs('API/Controllers');
const services=listCs('BusinesssLayer/Services');
const serviceIfaces=listCs('BusinesssLayer/Interfaces');
const repos=listCs('DataAccessLayer/Repositories');
const repoIfaces=listCs('DataAccessLayer/Interfaces');
const entities=listCs('DataAccessLayer/Entites');
const configs=listCs('DataAccessLayer/Configurations');
const dtos=listCs('BusinesssLayer/Dto');
const common=listCs('BusinesssLayer/Common');

const registered = (name)=> program.includes(name);

let html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"/>
<title>DALEEL - شرح المناقشة الشامل</title>
<style>
body{font-family:Tahoma,Arial,sans-serif;line-height:1.9;margin:26px;color:#1f2937;}
h1,h2,h3,h4{color:#0f4c81;margin-top:1.2em;} table{border-collapse:collapse;width:100%;margin:10px 0;font-size:13.5px;}
th,td{border:1px solid #cbd5e1;padding:7px;vertical-align:top;text-align:right;} th{background:#e8f1f8;}
code,pre{font-family:Consolas,monospace;direction:ltr;text-align:left;} pre{background:#f8fafc;border:1px solid #dbe4ee;padding:10px;overflow:auto;white-space:pre-wrap;}
.note{background:#fff8e6;border:1px solid #f0d98a;padding:12px;border-radius:8px;} .ok{background:#eefaf1;border:1px solid #bfe3c7;padding:12px;border-radius:8px;}
.small{color:#475569;font-size:13px;}
</style></head><body>`;

html+=`<h1>شرح مشروع DALEEL للمناقشة (Backend + Angular)</h1>`;
html+=`<p class="note">هذا الملف شرح مبسط وشامل لشخص أول مرة يرى المشروع. التركيز على <strong>الكلاسات/الملفات المستخدمة والمربوطة فعلياً حالياً</strong> في المشروعين: <code>D:\\final project\\AdsPlatform_Final</code> (Backend) و <code>D:\\final project\\AdsPlatformFrontend</code> (Angular). ملاحظة: ملفات كثيرة موجودة في Backend ومربوطة برمجياً (Controllers/Services/Repos مسجلة)، لكن واجهة Angular الحالية لا تستخدم كل شاشات الإدارة/كل الـ endpoints. لذلك سأوضح "مربوط في الباك إند" و"مستخدم في واجهة Angular الحالية" بوضوح.</p>`;

html+=`<h2>أولاً: فكرة المشروع بشكل بسيط</h2>
<p>DALEEL منصة إعلانات/متاجر. المستخدم يدخل من Angular (المتصفح) فيسجل دخول أو يتصفح الإعلانات والمتاجر والمنتجات والتصنيفات. Angular يرسل طلبات HTTP إلى Backend. الـ Backend يتحقق من البيانات والصلاحيات ثم يتعامل مع SQL Server عبر EF Core ويرجع JSON.</p>
<div class="ok"><strong>المسار العام:</strong> Angular Component/Service → HTTP Request → API Controller → Business Service → Repository → AppDbContext/EF Core → SQL Server → يرجع DTO/JSON → Angular يعرضه.</div>`;

html+=`<h2>ثانياً: مشروع Angular (الهيكل والمعنى)</h2>
<h3>1) شكل المشروع (المجلدات)</h3>
<table>
<tr><th>المجلد/الملف</th><th>معناه</th><th>ماذا فعلنا فيه</th></tr>
<tr><td><code>src/app/components/</code></td><td>مجلد الصفحات/الكمبوننتات</td><td>كل صفحة أو جزء واجهة له component (TS + HTML + CSS).</td></tr>
<tr><td><code>src/app/services/</code></td><td>خدمات الاتصال بالـ API</td><td>كل خدمة مسؤولة عن طلبات HTTP لموديول معين (Ads, Auth, Business...).</td></tr>
<tr><td><code>src/app/models/</code></td><td>نماذج/Interfaces للبيانات</td><td>تعريف شكل البيانات (Ad, User, Category...) ليستفيد TypeScript من الأنواع.</td></tr>
<tr><td><code>src/app/guards/</code></td><td>حراسة المسارات</td><td>منع دخول صفحات محمية بدون تسجيل دخول.</td></tr>
<tr><td><code>src/app/interceptors/</code></td><td>اعتراض طلبات HTTP</td><td>إضافة JWT Token تلقائياً لكل طلب.</td></tr>
<tr><td><code>src/app/shared/</code></td><td>أشياء مشتركة</td><td>Header/Footer ودوال مساعدة مثل معالجة الصور والأخطاء.</td></tr>
<tr><td><code>app.routes.ts</code></td><td>خريطة المسارات</td><td>أي URL يفتح أي Component.</td></tr>
<tr><td><code>app.config.ts</code></td><td>إعدادات التطبيق</td><td>تسجيل Router و HttpClient والـ Interceptor.</td></tr>
<tr><td><code>app.ts / app.html</code></td><td>الكمبوننت الجذر</td><td>يحوي <code>router-outlet</code> لعرض الصفحات.</td></tr>
</table>`;

html+=`<h3>2) المسارات (Routes) المستخدمة فعلياً</h3>
<p>هذه هي الصفحات المرتبطة فعلاً في <code>app.routes.ts</code>:</p>
<pre>${esc(routesText)}</pre>
<p class="small">المسارات التي فيها <code>canActivate: [authGuard]</code> محمية: إنشاء إعلان، البروفايل، إعلاناتي، متاجري، المفضلة.</p>`;

html+=`<h3>3) شرح كل Component (ماذا هو + ماذا فعلنا في TS)</h3>
<table>
<tr><th>Component</th><th>هو صفحة/جزء ماذا؟</th><th>ماذا يفعل في TypeScript (مختصر وواضح)</th></tr>
<tr><td><code>App</code></td><td>الهيكل الجذر للتطبيق</td><td>لا يحتوي منطق بيانات؛ فقط يعرض الصفحات عبر RouterOutlet.</td></tr>
<tr><td><code>HeaderComponent</code> (shared)</td><td>الشريط العلوي</td><td>يعرض روابط التنقل والبحث وحالة الدخول. يشترك في <code>currentUser$</code> و <code>profileImage$</code> من AuthService. دوال: البحث <code>onSearch()</code>، فتح/إغلاق القائمة، تسجيل خروج <code>logout()</code>.</td></tr>
<tr><td><code>FooterComponent</code> (shared)</td><td>أسفل الموقع</td><td>يعرض معلومات الفوتر والسنة وحالة الدخول، ويستطيع عمل logout.</td></tr>
<tr><td><code>HomeComponent</code></td><td>الصفحة الرئيسية</td><td>عند فتح الصفحة يحمل التصنيفات الرئيسية والإعلانات والمتاجر والمنتجات (أول عناصر للعرض). فيه بحث رئيسي ينقل لصفحة البحث. عند الضغط على تصنيف يحمل التصنيفات الفرعية ويخزنها مؤقتاً. يحول بيانات API إلى شكل مناسب للعرض.</td></tr>
<tr><td><code>LoginComponent</code></td><td>تسجيل الدخول</td><td>FormGroup لاسم المستخدم/الإيميل وكلمة المرور. عند الإرسال يستدعي <code>AuthService.login()</code>. إذا نجح يحفظ token تلقائياً عبر الخدمة وينتقل للصفحة الرئيسية. يعرض رسائل خطأ/تحميل.</td></tr>
<tr><td><code>RegisterComponent</code></td><td>إنشاء حساب</td><td>FormGroup (username,email,password) مع تحقق. يستدعي <code>AuthService.register()</code> ثم يعرض رسالة نجاح أو خطأ.</td></tr>
<tr><td><code>AdsListComponent</code></td><td>صفحة كل الإعلانات</td><td>يقرأ query params (بحث/تصنيف). يحدد أي طلب API ينادي: بحث أو حسب تصنيف أو كل الإعلانات. يعرض القائمة وحالة التحميل والخطأ.</td></tr>
<tr><td><code>AdDetailsComponent</code></td><td>تفاصيل إعلان</td><td>يقرأ id من الرابط، يجلب الإعلان، ثم يجلب التصنيف وحالة المفضلة. زر المفضلة يستدعي FavoriteService للإضافة/الحذف (فقط للمسجل دخوله).</td></tr>
<tr><td><code>AdCreateComponent</code></td><td>إضافة إعلان</td><td>محمي بـ AuthGuard. يحمل التصنيفات والمناطق للفورم. عند اختيار تصنيف رئيسي يحمل الفرعية. يتحقق من الصور (نوع/حجم) ويبني <code>FormData</code> ويرسله لـ <code>AdService.createAd()</code>.</td></tr>
<tr><td><code>MyAdsComponent</code></td><td>إعلاناتي</td><td>يجلب إعلانات المستخدم الحالي. يسمح بالتعديل (يملأ فورم التعديل ثم يرسل update) وبالحذف بعد تأكيد.</td></tr>
<tr><td><code>FavoritesComponent</code></td><td>المفضلة</td><td>يجلب قائمة مفضلات المستخدم الحالي من FavoriteService ويعرضها.</td></tr>
<tr><td><code>MyBusinessesComponent</code></td><td>إدارة متجري</td><td>صفحة إدارة كاملة: تحميل/إنشاء/تعديل بيانات العمل التجاري + رفع الشعار + إدارة تصنيفات المتجر + إدارة المنتجات (إضافة بصور FormData، تعديل، حذف).</td></tr>
<tr><td><code>BusinessesListComponent</code></td><td>قائمة المتاجر</td><td>يعرض المتاجر، ويدعم البحث بالاسم/الكلمة.</td></tr>
<tr><td><code>BusinessDetailsComponent</code></td><td>تفاصيل متجر</td><td>يجلب بيانات المتجر وتصنيفات المتجر، ثم يعرض منتجات التصنيف المختار.</td></tr>
<tr><td><code>CategoryDetailsComponent</code></td><td>تفاصيل تصنيف</td><td>يجلب التصنيف الحالي والتصنيفات الفرعية التابعة له.</td></tr>
<tr><td><code>ItemsListComponent</code></td><td>قائمة المنتجات</td><td>يجلب كل المنتجات من ProductService ويعرضها.</td></tr>
<tr><td><code>ItemDetailsComponent</code></td><td>تفاصيل منتج</td><td>يجلب منتج واحد بالـ id ويدير معرض الصور (اختيار صورة).</td></tr>
<tr><td><code>ProfilePageComponent</code></td><td>الملف الشخصي</td><td>يحمل بيانات البروفايل ويعبئ الفورم. يمكن تحديث البيانات، اختيار صورة، رفع الصورة. بعد رفع الصورة يحدث صورة الهيدر عبر AuthService.</td></tr>
<tr><td><code>SearchPageComponent</code></td><td>البحث العام</td><td>يأخذ كلمة البحث من الرابط ويبحث في الإعلانات والمتاجر معاً ويعرض نتيجتين منفصلتين.</td></tr>
<tr><td><code>ServicesPageComponent</code></td><td>صفحة الخدمات</td><td>صفحة بسيطة تجلب إعلانات تصنيف الخدمات (categoryId محدد) وتعرضها.</td></tr>
</table>`;

html+=`<h3>4) خدمات Angular (Services) المستخدمة</h3>
<table>
<tr><th>Service</th><th>وظيفته</th><th>أهم ما يفعله</th></tr>
<tr><td><code>AuthService</code></td><td>المصادقة وحالة المستخدم</td><td>login/register/logout، حفظ token و user في localStorage، توفير currentUser$ و profileImage$.</td></tr>
<tr><td><code>AdService</code></td><td>الإعلانات</td><td>جلب كل الإعلانات/بالـ id/بالتصنيف/بالمستخدم/بحث + إنشاء/تعديل/حذف.</td></tr>
<tr><td><code>CategoryService</code></td><td>التصنيفات</td><td>جلب التصنيفات الرئيسية، تصنيف بالـ id، الأبناء.</td></tr>
<tr><td><code>BusinessService</code></td><td>المتاجر</td><td>جلب/بحث/تفاصيل/إنشاء/تعديل/رفع شعار.</td></tr>
<tr><td><code>ProductService</code></td><td>منتجات المتجر</td><td>جلب/تفاصيل/حسب تصنيف المتجر + إنشاء/تعديل/حذف.</td></tr>
<tr><td><code>FavoriteService</code></td><td>المفضلة</td><td>جلب المفضلة، إضافة، حذف، فحص هل الإعلان مفضل.</td></tr>
<tr><td><code>ProfileService</code></td><td>الملف الشخصي</td><td>جلب/تحديث البروفايل ورفع الصورة.</td></tr>
<tr><td><code>RegionService</code></td><td>المناطق</td><td>جلب المناطق للفورم/العرض.</td></tr>
<tr><td><code>BusinessCategoryService</code></td><td>تصنيفات المتجر</td><td>CRUD لتصنيفات داخل المتجر.</td></tr>
<tr><td><code>api.config.ts</code></td><td>إعداد API</td><td>يحدد BASE URL و endpoints و دالة <code>unwrap()</code> لفك غلاف الاستجابة.</td></tr>
</table>`;

html+=`<h3>5) Guard و Interceptor و Models</h3>
<table>
<tr><th>الملف</th><th>الوظيفة</th></tr>
<tr><td><code>auth.guard.ts</code></td><td>يحمي الصفحات: إذا لا يوجد token يرجع المستخدم لصفحة login.</td></tr>
<tr><td><code>auth.interceptor.ts</code></td><td>يضيف <code>Authorization: Bearer token</code> تلقائياً للطلبات.</td></tr>
<tr><td><code>models/*.ts</code></td><td>تحدد شكل البيانات (Ad, Auth/User, Business, Category, Favorite, Product, Profile, Region...) لتسهيل الكتابة وتقليل الأخطاء.</td></tr>
<tr><td><code>shared/image-url.ts</code></td><td>يبني رابط الصورة الصحيح (خاصة للصور المخزنة في Backend).</td></tr>
<tr><td><code>shared/error-message.ts</code></td><td>يستخرج رسالة خطأ مفهومة من استجابة API.</td></tr>
</table>`;

html+=`<h2>ثالثاً: مشروع Backend (الهيكل والمعنى)</h2>
<h3>1) شكل المشروع</h3>
<table>
<tr><th>المشروع/المجلد</th><th>المعنى</th><th>ماذا يوجد فيه</th></tr>
<tr><td><code>API</code> (ApiLayer)</td><td>طبقة الاستقبال</td><td>Controllers تستقبل HTTP، و Program.cs لتشغيل وإعداد النظام.</td></tr>
<tr><td><code>BusinesssLayer</code></td><td>طبقة المنطق</td><td>Services تنفذ القواعد، DTOs لنقل البيانات، Interfaces عقود، Common أدوات مشتركة.</td></tr>
<tr><td><code>DataAccessLayer</code></td><td>طبقة البيانات</td><td>Entities (جداول)، Configurations، DbContext، Repositories، Migrations.</td></tr>
</table>`;

html+=`<h3>2) الملفات الأساسية المشتركة (مستخدمة فعلياً)</h3>
<table>
<tr><th>الملف</th><th>الدور</th><th>شرح بسيط</th></tr>
<tr><td><code>API/Program.cs</code></td><td>نقطة تشغيل البرنامج</td><td>يسجل DbContext وRepositories وServices وJWT وCORS وControllers وSwagger، ويحدد خط معالجة الطلبات (Exception/Auth/Authorization/MapControllers).</td></tr>
<tr><td><code>DataAccessLayer/Context/AppDbContext.cs</code></td><td>جسر قاعدة البيانات</td><td>يحتوي DbSet لكل جدول ويطبق Configurations.</td></tr>
<tr><td><code>DataAccessLayer/Repositories/GenericRepository.cs</code></td><td>Repository عام</td><td>يحتوي عمليات CRUD الأساسية المشتركة (GetAll/GetById/Add/Update/Delete/Save) لتقليل التكرار.</td></tr>
<tr><td><code>DataAccessLayer/Interfaces/IGenericRepository.cs</code></td><td>عقد الـ Generic</td><td>يحدد نفس العمليات العامة.</td></tr>
<tr><td><code>BusinesssLayer/Common/CurrentUser.cs</code></td><td>معلومات المستخدم الحالي</td><td>يحمل UserId و IsAdmin من التوكن.</td></tr>
<tr><td><code>BusinesssLayer/Common/Guard.cs</code></td><td>فحص صلاحية</td><td>يتأكد أن المستخدم يملك الشيء أو أنه Admin.</td></tr>
<tr><td><code>BusinesssLayer/Common/UploadValidator.cs</code></td><td>فحص الملفات</td><td>يتحقق من نوع/حجم الصورة أو المرفق.</td></tr>
<tr><td><code>API/Extensions/ClaimsPrincipalExtensions.cs</code></td><td>قراءة بيانات التوكن</td><td>يستخرج UserId والدور من JWT Claims.</td></tr>
</table>`;

html+=`<h3>3) الـ Controllers (مربوطة في الـ API)</h3>
<p>كل Controller مربوط تلقائياً عبر <code>MapControllers()</code>. هذا يعني وجوده endpoint فعلي. (واجهة Angular الحالية تستخدم جزءاً منها بشكل مباشر مثل Users/Ads/Categories/Businesses/Products(BusinessItems)/Favorites/Profiles/Regions/BusinessCategories).</p>
<table><tr><th>Controller</th><th>وظيفته</th><th>مستخدم في Angular الحالي؟</th></tr>`;
const angularUsed = new Set(['UsersController.cs','AdsController.cs','CategoriesController.cs','BusinessesController.cs','BusinessCategoriesController.cs','BusinessItemsController.cs','AdFavoritesController.cs','ProfilesController.cs','RegionsController.cs']);
for(const c of controllers){
  const name=c.replace('.cs','');
  const used = angularUsed.has(c) ? 'نعم (مستخدم مباشرة)' : 'مربوط في Backend (قد يكون للإدارة/مستقبلاً أو غير مستخدم بالواجهة الحالية)';
  const purposeMap={
    'UsersController':'تسجيل/دخول/حساب المستخدم',
    'AdsController':'الإعلانات CRUD + بحث + حسب تصنيف/مستخدم/منطقة',
    'CategoriesController':'التصنيفات',
    'BusinessesController':'المتاجر',
    'BusinessCategoriesController':'تصنيفات داخل المتجر',
    'BusinessItemsController':'منتجات/عناصر المتجر',
    'AdFavoritesController':'المفضلة',
    'ProfilesController':'الملف الشخصي',
    'RegionsController':'المناطق',
    'CitiesController':'المدن',
    'TagsController':'الوسوم',
    'CommentsController':'التعليقات',
    'MessagesController':'الرسائل',
    'ConversationsController':'المحادثات',
    'NotificationsController':'الإشعارات',
    'ReportsController':'البلاغات',
    'RequestsController':'الطلبات',
    'NewsController':'الأخبار',
    'AdminController':'إدارة النظام',
    'VerificationsController':'التحقق',
    'SessionsController':'الجلسات',
    'RatingsController':'التقييمات',
    'SearchHistoriesController':'سجل البحث',
    'FollowsController':'المتابعة',
    'MessageAttachmentsController':'مرفقات الرسائل',
    'ItemImagesController':'صور عناصر المتجر',
    'AdImagesController':'صور الإعلانات',
    'AdAttributesController':'خصائص الإعلانات',
    'AdTagsController':'ربط الإعلان بالوسوم'
  };
  html+=`<tr><td><code>${esc(name)}</code></td><td>${esc(purposeMap[name]||'Controller لميزة داخل النظام')}</td><td>${esc(used)}</td></tr>`;
}
html+=`</table>`;

html+=`<h3>4) أهم الكلاسات المربوطة التي تهم المناقشة (حسب التدفق)</h3>`;

function sectionFeature(title, rows){
  html+=`<h4>${esc(title)}</h4><table><tr><th>الطبقة</th><th>الكلاس</th><th>الوظيفة البسيطة</th></tr>`;
  for(const r of rows){ html+=`<tr><td>${esc(r[0])}</td><td><code>${esc(r[1])}</code></td><td>${esc(r[2])}</td></tr>`; }
  html+=`</table>`;
}

sectionFeature('المستخدم والمصادقة (الأهم)', [
  ['Controller','UsersController','يستقبل register/login/me/update/change-password/delete ويستدعي UserService.'],
  ['Service','UserService','منطق المستخدم: التحقق من التكرار، تشفير كلمة المرور BCrypt، تسجيل الدخول، إنشاء JWT، تحديث/تعطيل الحساب.'],
  ['Service','JwtService','ينشئ JWT token يحتوي UserId و Role و Email.'],
  ['Repository','UserRepository','بحث المستخدم بالإيميل/اسم المستخدم + عمليات CRUD العامة.'],
  ['Repository','RoleRepository','جلب الدور (مثل User/Admin).'],
  ['Entity','User / Role / Profile / Session','جداول المستخدم والدور والملف الشخصي والجلسة.'],
  ['DTOs','RegisterDto, LoginDto, LoginResponseDto, UserResponseDto, UserUpdateDto, ChangePasswordDto','شكل بيانات الدخول/التسجيل/الإرجاع.']
]);

sectionFeature('الإعلانات (ميزة أساسية)', [
  ['Controller','AdsController','Endpoints عرض/بحث/تفاصيل/حسب مستخدم-تصنيف-منطقة + إنشاء/تعديل/حذف.'],
  ['Service','AdService','يتحقق من المستخدم والتصنيف والمنطقة والملكية والصور والوسوم والخصائص ثم يحفظ الإعلان.'],
  ['Repository','AdRepository','يجلب الإعلانات مع الصور (Include) ويدعم الاستعلامات حسب المستخدم/التصنيف/المنطقة.'],
  ['Entity','Ad, AdImage, AdAttribute, AdTag, AdFavorite','جداول الإعلان وملحقاته.'],
  ['DTOs','AdCreateDto, AdUpdateDto, AdResponseDto, AdAttributeCreateDto...','بيانات إنشاء/تعديل/عرض الإعلان.']
]);

sectionFeature('التصنيفات والمناطق', [
  ['Controller','CategoriesController / RegionsController / CitiesController','إرجاع وإدارة التصنيفات/المناطق/المدن.'],
  ['Service','CategoryService / RegionService / CityService','منطق جلب وإضافة وتعديل وحذف.'],
  ['Repository','CategoryRepository / RegionRepository / CityRepository','التعامل مع الجداول عبر EF Core.'],
  ['Entity','Category / Region / City','جداول التصنيف والمنطقة والمدينة.']
]);

sectionFeature('المتاجر والمنتجات', [
  ['Controller','BusinessesController / BusinessCategoriesController / BusinessItemsController','إدارة المتجر وتصنيفات المتجر ومنتجات المتجر.'],
  ['Service','BusinessService / BusinessCategoryService / BusinessItemService','قواعد العمل (ملكية المتجر، التحقق، رفع الشعار/صور المنتجات...).'],
  ['Repository','BusinessRepository / BusinessCategoryRepository / BusinessItemRepository','استعلامات المتجر والمنتجات مع الصور/العلاقات.'],
  ['Entity','Business / BusinessCategory / BusinessItem / ItemImage','جداول المتجر وهيكله والمنتجات.']
]);

sectionFeature('المفضلة والملف الشخصي', [
  ['Controller','AdFavoritesController / ProfilesController','إضافة/حذف/عرض المفضلة، عرض/تحديث البروفايل ورفع الصورة.'],
  ['Service','AdFavoriteService / ProfileService','منطق المفضلة والملكية وتحديث البروفايل.'],
  ['Repository','AdFavoriteRepository / ProfileRepository','الوصول لبيانات المفضلة والبروفايل.'],
  ['Entity','AdFavorite / Profile','جداول المفضلة والملف الشخصي.']
]);

sectionFeature('ميزات إدارية/إضافية (مربوطة في Backend)', [
  ['Controller/Service/Repo','Admin*, Reports*, Verifications*, News*, Requests*, Comments*, Messages*, Conversations*, Notifications*, Ratings*, Follows*, Tags*, Sessions*, SearchHistories*','هذه ميزات موجودة ومربوطة في الباك إند (مسارات/خدمات/مستودعات). بعضها غير ظاهر في واجهة Angular الحالية لكن الكود موجود ومنظم بنفس النمط.']
]);

html+=`<h3>5) كيف تشرح نمط أي كلاس بسرعة في المناقشة؟</h3>
<div class="ok">
<p><strong>Controller:</strong> "يستقبل الطلب من Angular ويتأكد من المدخلات البسيطة ثم ينادي Service ويرجع نتيجة HTTP".</p>
<p><strong>Service:</strong> "هنا منطق العمل: تحقق، صلاحيات، تحويل DTO إلى Entity أو العكس، واستدعاء Repository".</p>
<p><strong>Repository:</strong> "يتعامل مع قاعدة البيانات عبر AppDbContext/EF Core (استعلام، إضافة، تحديث، حذف، Save)".</p>
<p><strong>Entity:</strong> "يمثل جدول في قاعدة البيانات".</p>
<p><strong>DTO:</strong> "شكل البيانات التي تدخل أو تخرج من الـ API".</p>
<p><strong>Configuration:</strong> "إعدادات الجدول في EF Core (الطول، required، العلاقات، default)".</p>
</div>`;

html+=`<h3>6) ملاحظات مهمة للشرح (صادقة)</h3>
<ul>
<li>المشروع يستخدم ASP.NET Core + EF Core + SQL Server + JWT + Angular.</li>
<li>تم إزالة Pagination من المسارات التي كانت تستخدمه (مثل Ads/Admin/News/Requests) وتم تعديل Angular ليتوافق.</li>
<li>Angular الحالي يستخدم جزءاً واضحاً من الـ Backend (المستخدم، الإعلانات، التصنيفات، المتاجر، المنتجات، المفضلة، البروفايل، المناطق). باقي endpoints موجودة في Backend لكن ليست كلها بواجهة مستخدم حالياً.</li>
<li>بعض النصوص العربية داخل الكود المصدر تعاني من مشكلة Encoding (رموز غريبة) لكن منطق الكود مفهوم.</li>
</ul>`;

html+=`<hr/><p class="small">تم إعداد هذا الملف للمناقشة بشكل مبسط وبناءً على بنية المشروع الفعلية الحالية.</p></body></html>`;
fs.writeFileSync(out, html, 'utf8');
console.log('ok');
