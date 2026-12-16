const fs = require('fs');
const path = require('path');
const root = 'D:\\final project\\AdsPlatform_Final';
const out = path.join(root, 'docs_learning', 'DALEEL_Backend_Guide.html');
function esc(s){ return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function read(rel){ return fs.readFileSync(path.join(root, rel),'utf8'); }

let h = '';
h += `<h2 id="s5">5) شرح الطبقات المشتركة الأساسية</h2>`;

h += `<h3>5.1 AppDbContext</h3>
<p><strong>المكان:</strong> <code>DataAccessLayer/Context/AppDbContext.cs</code><br/>
<strong>الوظيفة:</strong> هو قلب EF Core. يمثل جلسة مع قاعدة البيانات. يحتوي <code>DbSet&lt;T&gt;</code> لكل جدول/كيان.</p>
<pre>${esc(read('DataAccessLayer/Context/AppDbContext.cs'))}</pre>
<table><tr><th>الجزء</th><th>الشرح</th></tr>
<tr><td><code>public partial class AppDbContext : DbContext</code></td><td>كلاس يرث من DbContext (الكلاس الأساسي في EF Core). كلمة partial تسمح بتقسيم الكلاس على ملفات (غير مستخدم فعلياً هنا إلا جزئياً).</td></tr>
<tr><td>Constructor فارغ</td><td>موجود أحياناً لأدوات التصميم؛ ليس المستخدم الأساسي في التشغيل.</td></tr>
<tr><td><code>AppDbContext(DbContextOptions&lt;AppDbContext&gt; options): base(options)</code></td><td>الكونستركتر الذي يستخدمه DI. يستقبل الإعدادات (مثل connection string) ويمررها للكلاس الأب DbContext.</td></tr>
<tr><td><code>public virtual DbSet&lt;Ad&gt; Ads { get; set; }</code> ...</td><td>كل DbSet يمثل جدول. مثال: <code>Ads</code> يسمح بعمل استعلامات على جدول الإعلانات. <code>virtual</code> يفيد في الاختبار/الـ mocking.</td></tr>
<tr><td><code>OnConfiguring</code> فارغ</td><td>مكان بديل لضبط الإعدادات؛ هنا ترك فارغ لأن الإعداد تم في Program.cs عبر AddDbContext.</td></tr>
<tr><td><code>OnModelCreating(ModelBuilder modelBuilder)</code></td><td>هنا تُبنى إعدادات الموديل (الجداول، العلاقات، القيود). يستدعي base ثم يطبق كل كلاس Configuration موجود في نفس الـ Assembly (مشروع DataAccessLayer).</td></tr>
<tr><td><code>modelBuilder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly());</code></td><td>سطر مهم جداً: يبحث عن كل الكلاسات التي تطبق IEntityTypeConfiguration ويطبقها تلقائياً. لذلك لا نحتاج تسجيل كل Configuration يدوياً.</td></tr>
<tr><td><code>partial void OnModelCreatingPartial(...)</code></td><td>امتداد اختياري (scaffolding pattern) غير مستخدم فعلياً.</td></tr>
</table>`;

h += `<h3>5.2 IGenericRepository&lt;T&gt;</h3>
<p><strong>المكان:</strong> <code>DataAccessLayer/Interfaces/IGenericRepository.cs</code></p>
<pre>${esc(read('DataAccessLayer/Interfaces/IGenericRepository.cs'))}</pre>
<p><strong>الشرح:</strong> Interface عام (Generic) يحدد عمليات CRUD المشتركة لأي Entity. <code>T</code> تعني أي نوع كلاس. <code>where T : class</code> قيد يمنع استخدام أنواع غير مرجعية. الدوال ترجع Task لأنها Async. <code>GetPaged</code> و<code>Count</code> يدعمان التصفح (Pagination) وفلترة اختيارية.</p>`;

h += `<h3>5.3 GenericRepository&lt;T&gt;</h3>
<p><strong>المكان:</strong> <code>DataAccessLayer/Repositories/GenericRepository.cs</code></p>
<pre>${esc(read('DataAccessLayer/Repositories/GenericRepository.cs'))}</pre>
<table><tr><th>الجزء</th><th>الشرح سطرًا/فكرة</th></tr>
<tr><td><code>public class GenericRepository&lt;T&gt; : IGenericRepository&lt;T&gt; where T : class</code></td><td>تنفيذ عام للعقد. يعمل لأي Entity.</td></tr>
<tr><td><code>protected AppDbContext context;</code></td><td>حقل محمي (protected) ليصل له هذا الكلاس والكلاسات الابنة (مثل UserRepository).</td></tr>
<tr><td><code>protected DbSet&lt;T&gt; table;</code></td><td>يمثل جدول الكيان T.</td></tr>
<tr><td>Constructor</td><td>يستقبل AppDbContext من DI ويحفظه، ثم يأخذ DbSet للنوع T.</td></tr>
<tr><td><code>PrimaryKeyProperty</code></td><td>يقرأ اسم المفتاح الأساسي من موديل EF. يستخدمه للترتيب في Pagination حتى يكون الترتيب ثابتاً.</td></tr>
<tr><td><code>GetAll()</code></td><td>يجلب كل الصفوف. <code>ToListAsync()</code> ينفذ الاستعلام فعلياً بشكل غير متزامن.</td></tr>
<tr><td><code>GetById(int id)</code></td><td>يستخدم <code>FindAsync</code> للبحث بالمفتاح الأساسي.</td></tr>
<tr><td><code>GetPaged(...)</code></td><td>يبني الاستعلام بالفلتر ثم يطبق Skip/Take.</td></tr>
<tr><td><code>Count(...)</code></td><td>يحسب عدد الصفوف المطابقة بدون Include (أخف).</td></tr>
<tr><td><code>BuildPagedQuery(filter)</code></td><td>دالة virtual يمكن للابن override لها لإضافة Include (كما فعل AdRepository).</td></tr>
<tr><td><code>ApplyPaged(query,page,pageSize)</code></td><td>يحساب Skip ويرتب حسب PK ثم يأخذ صفحة.</td></tr>
<tr><td><code>Add/Update/Delete</code></td><td>Add يضيف للـ tracking، Update يعلم EF أن الكائن تغير، Delete يحذفه من DbSet. <strong>مهم:</strong> هذه لا تحفظ فوراً في DB إلا بعد Save().</td></tr>
<tr><td><code>Save()</code></td><td>يستدعي <code>SaveChangesAsync()</code> الذي يرسل التغييرات فعلياً إلى SQL Server.</td></tr>
</table>`;

h += `<h3>5.4 Common Classes</h3>
<h4>CurrentUser</h4>
<pre>${esc(read('BusinesssLayer/Common/CurrentUser.cs'))}</pre>
<p>Record بسيط يحمل بيانات المستخدم المستخرجة من JWT. <code>record</code> نوع مناسب للبيانات الثابتة/المحمولة.</p>
<h4>Guard</h4>
<pre>${esc(read('BusinesssLayer/Common/Guard.cs'))}</pre>
<p>كلاس static فيه دوال فحص صلاحية. <code>EnsureOwner</code> يسمح إذا كان المالك أو Admin. <code>EnsureSelf</code> يسمح إذا كان نفس المستخدم أو Admin. عند الفشل يرمي <code>UnauthorizedAccessException</code> التي تتحول إلى 401 في Program.cs.</p>
<h4>PageRequest</h4>
<pre>${esc(read('BusinesssLayer/Common/PageRequest.cs'))}</pre>
<p>ينظم قيم page/pageSize القادمة من Query String. يمنع قيم سالبة أو حجم كبير جداً (Max 100). يحسب Skip. <code>ToResult</code> يبني PagedResult.</p>
<h4>PagedResult</h4>
<pre>${esc(read('BusinesssLayer/Common/PagedResult.cs'))}</pre>
<p>شكل موحد للاستجابة المقسمة صفحات: Items + Total + Page + PageSize + TotalPages (محسوبة).</p>
<h4>UploadValidator</h4>
<pre>${esc(read('BusinesssLayer/Common/UploadValidator.cs'))}</pre>
<p>يتحقق من الملفات المرفوعة: هل الملف موجود؟ هل الامتداد مسموح؟ هل الحجم ضمن الحد؟ كما يعطي ContentType. <strong>ملاحظة:</strong> الرسائل العربية داخل هذا الملف تالفة الترميز في المصدر.</p>`;

h += `<h3>5.5 ClaimsPrincipalExtensions</h3>
<pre>${esc(read('API/Extensions/ClaimsPrincipalExtensions.cs'))}</pre>
<p>Extension Methods على <code>ClaimsPrincipal</code> (يمثل المستخدم الحالي من التوكن). <code>GetUserId()</code> يقرأ رقم المستخدم من Claim ويحوّله إلى int. <code>GetRole()</code> و <code>IsAdmin()</code> و <code>GetCurrentUser()</code> تبني CurrentUser. هذا الكلاس هو الجسر بين JWT وطبقة Business. <strong>ملاحظة:</strong> رسالة الخطأ فيه تالفة الترميز.</p>`;

fs.appendFileSync(out, h, 'utf8');
console.log('part4');
