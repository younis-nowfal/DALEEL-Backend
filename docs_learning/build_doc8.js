const fs = require('fs');
const path = require('path');
const root = 'D:\\final project\\AdsPlatform_Final';
const out = path.join(root, 'docs_learning', 'DALEEL_Backend_Guide.html');
let h = '';

h += `<h2 id="s9">9) دورة عمل العمليات الأساسية (من البداية للنهاية)</h2>`;
h += `<h3>9.1 تسجيل مستخدم جديد (Register)</h3>
<ol>
<li>Angular يرسل <code>POST /api/users/register</code> مع JSON فيه username/email/password.</li>
<li>ASP.NET Core يمرر الطلب عبر ExceptionHandler ثم CORS ثم Authentication (لا يوجد توكن، لكن endpoint مسموح Anonymous).</li>
<li>Routing يوجه الطلب إلى <code>UsersController.Register</code>.</li>
<li><code>[ApiController]</code> يتحقق من DataAnnotations في <code>RegisterDto</code> تلقائياً.</li>
<li>Controller يستدعي <code>_userService.Register(dto)</code>.</li>
<li>UserService ينظف القيم (Trim) ويتحقق من عدم تكرار اسم المستخدم والإيميل عبر Repository.</li>
<li>يجلب Role اسمه "User" من RoleRepository.</li>
<li>ينشئ كائن <code>User</code> ويحسب Hash لكلمة المرور بـ BCrypt ويضبط Status/AccountType/Profile.</li>
<li>يستدعي <code>_userRepository.Add(user)</code> ثم <code>Save()</code>.</li>
<li>EF Core يولد INSERT إلى SQL Server.</li>
<li>Service يرجع رسالة نجاح.</li>
<li>Controller يرجع <code>201 Created</code> مع رسالة.</li>
</ol>`;

h += `<h3>9.2 تسجيل الدخول (Login) + JWT</h3>
<ol>
<li>Angular يرسل <code>POST /api/users/login</code> بـ UsernameOrEmail و Password.</li>
<li>UsersController.Login يستدعي UserService.Login.</li>
<li>Service يبحث عن المستخدم بالإيميل أو اسم المستخدم.</li>
<li>يتحقق أن المستخدم موجود وأن Status هو Active.</li>
<li>يتحقق من كلمة المرور (BCrypt أو توافق plaintext قديم).</li>
<li>إذا كانت كلمة المرور قديمة plaintext وتم التحقق، يعيد Hashها ويحدث DB.</li>
<li>يجلب الدور وينشئ JWT عبر JwtService.GenerateToken.</li>
<li>JwtService يضع Claims (userId, email, role...) ويوقّع التوكن بالمفتاح.</li>
<li>Controller يعيد 200 OK مع token + expiresAt + user.</li>
<li>Angular يخزن التوكن ويرسله لاحقاً في Authorization Header.</li>
</ol>`;

h += `<h3>9.3 طلب محمي (مثال GetMe)</h3>
<ol>
<li>Angular يرسل <code>GET /api/users/me</code> مع Header <code>Authorization: Bearer ...</code>.</li>
<li>Middleware Authentication يتحقق من التوكن حسب إعدادات Program.cs.</li>
<li>إذا التوكن صحيح يُعبأ <code>HttpContext.User</code> بالـ Claims.</li>
<li><code>[Authorize]</code> يسمح بالمرور.</li>
<li>Controller يقرأ UserId من Claims عبر Extension Method <code>User.GetUserId()</code>.</li>
<li>Service/Repository يجلب البيانات من DB ويرجع DTO.</li>
</ol>`;

h += `<h3>9.4 إنشاء إعلان (Create Ad)</h3>
<ol>
<li>Angular يرسل <code>POST /api/ads</code> كـ multipart/form-data (لأن فيه صور).</li>
<li>AdsController لديه <code>[Authorize]</code> و <code>[Consumes("multipart/form-data")]</code>.</li>
<li>Controller يأخذ CurrentUser من JWT ويمرر DTO + actor للـ AdService.Add.</li>
<li>AdService يتحقق من وجود المستخدم/الفئة/المنطقة وصلاحية العنصر التجاري والوسوم والخصائص JSON.</li>
<li>يتحقق من الصور عبر UploadValidator ويحفظها في wwwroot/uploads/ads بأسماء GUID.</li>
<li>يبني كائن Ad مع AdImages/AdAttributes/AdTags.</li>
<li>Repository.Add ثم Save.</li>
<li>EF Core يحفظ الإعلان والجداول المرتبطة (حسب التتبع/العلاقات).</li>
<li>عند أي خطأ بعد رفع الملفات يتم حذف الملفات المرفوعة (Cleanup).</li>
<li>Controller يرجع 201 Created.</li>
</ol>`;

h += `<h3>9.5 تعديل/حذف إعلان</h3>
<p>نفس النمط: Controller يستخرج actor من JWT، Service يجلب الإعلان، يتحقق من الملكية عبر Guard، يتحقق من صحة البيانات، ثم Update/Delete + Save. خطأ الملكية يصبح 401 (حسب Guard/Exception handler) أو رسالة حسب الرمي.</p>`;

h += `<h3>9.6 العمليات الأخرى (النمط العام)</h3>
<p>معظم الوحدات (Categories, Cities, Regions, Tags, Comments, Ratings, Reports, Requests, Businesses...) تتبع نفس النمط: Controller يستقبل الطلب -> Service يتحقق ويطبق منطق -> Repository يتعامل مع DbContext -> SQL Server. الفرق يكون في قواعد العمل والحقول.</p>`;

h += `<h2 id="s10">10) المفاهيم البرمجية المستخدمة فعلياً في المشروع</h2>
<table>
<tr><th>المفهوم</th><th>المعنى البسيط</th><th>أين ظهر فعلياً</th></tr>
<tr><td>Class</td><td>قالب/نوع يعرّف بيانات وسلوك</td><td>كل ملفات .cs تقريباً مثل UserService, AdRepository</td></tr>
<tr><td>Interface</td><td>عقد يحدد الدوال المطلوبة بدون تنفيذ</td><td>IUserService, IAdRepository...</td></tr>
<tr><td>Object</td><td>نسخة (instance) من كلاس</td><td>new User(), new LoginResponseDto()...</td></tr>
<tr><td>Constructor</td><td>دالة خاصة تُستدعى عند إنشاء الكائن</td><td>public UserService(...){...}</td></tr>
<tr><td>Method</td><td>دالة داخل كلاس تنفذ عمل</td><td>Register, Login, GetById...</td></tr>
<tr><td>Property</td><td>حقل بشكل منظم مع get/set</td><td>public string Email { get; set; }</td></tr>
<tr><td>Field</td><td>متغير داخل الكلاس</td><td>private readonly IUserRepository _userRepository;</td></tr>
<tr><td>Inheritance</td><td>كلاس يرث من آخر</td><td>UserRepository : GenericRepository&lt;User&gt;</td></tr>
<tr><td>Dependency Injection</td><td>تمرير الاعتمادات من الخارج بدل إنشائها داخل الكلاس</td><td>Constructors + AddScoped في Program.cs</td></tr>
<tr><td>Async/Await</td><td>تنفيذ غير متزامن لعمليات I/O</td><td>معظم دوال Repository/Service/Controller</td></tr>
<tr><td>Task</td><td>يمثل عملية غير متزامنة</td><td>Task&lt;UserResponseDto&gt;</td></tr>
<tr><td>LINQ</td><td>استعلامات على المجموعات/EF</td><td>Where, Select, OrderBy, AnyAsync, FirstOrDefaultAsync</td></tr>
<tr><td>EF Core DbContext</td><td>جلسة التعامل مع DB</td><td>AppDbContext</td></tr>
<tr><td>DbSet</td><td>تمثيل جدول</td><td>DbSet&lt;User&gt; Users</td></tr>
<tr><td>Repository Pattern</td><td>فصل الوصول للبيانات خلف Repository</td><td>GenericRepository + UserRepository...</td></tr>
<tr><td>DTO</td><td>كائن نقل بيانات</td><td>RegisterDto, AdResponseDto...</td></tr>
<tr><td>Middleware</td><td>مكونات في خط معالجة الطلب</td><td>UseExceptionHandler, UseAuthentication...</td></tr>
<tr><td>JWT Authentication</td><td>مصادقة بالتوكن</td><td>JwtService + AddJwtBearer</td></tr>
<tr><td>Authorization</td><td>التحقق من الصلاحية</td><td>[Authorize], IsAdmin, Guard</td></tr>
<tr><td>Model Validation</td><td>التحقق من بيانات الدخل</td><td>DataAnnotations مثل [Required]</td></tr>
<tr><td>Routing</td><td>ربط URL بـ Action</td><td>[Route("api/users")], [HttpGet]</td></tr>
<tr><td>Pagination</td><td>تقسيم النتائج صفحات</td><td>PageRequest/PagedResult/GetPaged</td></tr>
<tr><td>Generic Types</td><td>نوع عام يعمل مع أنواع متعددة</td><td>GenericRepository&lt;T&gt;, PagedResult&lt;T&gt;</td></tr>
<tr><td>Nullable Types</td><td>قيمة قد تكون null</td><td>DateTime?, int?</td></tr>
<tr><td>Exception Handling</td><td>التعامل مع الأخطاء</td><td>try/catch, throw, UseExceptionHandler</td></tr>
<tr><td>Record</td><td>نوع بيانات مدمج مناسب للحمل البسيط</td><td>CurrentUser, PageRequest</td></tr>
<tr><td>Extension Method</td><td>إضافة دالة لنوع موجود</td><td>ClaimsPrincipalExtensions</td></tr>
</table>
<div class="note"><strong>مفاهيم غير موجودة كملف/نمط صريح:</strong> لا يوجد Middleware class مخصص في المجلد (المعالجة موجودة inline في Program.cs). لا يوجد Enum فعلي في المشروع (Status/AccountType Strings). لا يوجد Unit of Work منفصل باسم صريح (لكن SaveChanges موجود في Repository). لا يوجد AutoMapper (التحويل يدوي MapToResponse).</div>`;
fs.appendFileSync(out, h, 'utf8');
console.log('part8');
