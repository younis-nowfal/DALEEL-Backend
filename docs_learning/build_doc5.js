const fs = require('fs');
const path = require('path');
const root = 'D:\\final project\\AdsPlatform_Final';
const out = path.join(root, 'docs_learning', 'DALEEL_Backend_Guide.html');
function esc(s){ return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function read(rel){ return fs.readFileSync(path.join(root, rel),'utf8'); }

let h = '';
h += `<h2 id="s6">6) شريحة User كاملة (مثال تمثيلي تفصيلي)</h2>`;
h += `<p>هذه الشريحة مهمة لأنها تُظهر النمط الكامل من Controller إلى DB، وتحتوي أيضاً على JWT وتشفير كلمة المرور.</p>`;

h += `<h3>6.1 User Entity</h3><p><strong>المسار:</strong> <code>DataAccessLayer/Entites/User.cs</code> — يمثل جدول Users.</p><pre>${esc(read('DataAccessLayer/Entites/User.cs'))}</pre>
<p><strong>الشرح:</strong></p>
<ul>
<li><code>public partial class User</code>: كلاس يمثل مستخدم. partial يسمح بالتوسعة.</li>
<li>خصائص بسيطة مثل <code>UserId, Username, Email, Password, AccountType, Status, CreatedAt</code>: تمثل أعمدة الجدول.</li>
<li><code>string ... = null!</code>: يخبر المترجم أن القيمة ستُضبط (من EF/DB) ولن تبقى null فعلياً.</li>
<li><code>AccountType = "User"</code> و <code>Status</code>: قيم افتراضية في الكلاس (وأيضاً DB لها defaults).</li>
<li><code>DateTime ?CreatedAt</code>: Nullable (قد يكون null).</li>
<li>Navigation Properties مثل <code>ICollection&lt;Ad&gt; Ads</code>: علاقات واحد-إلى-كثير. مستخدم واحد له عدة إعلانات.</li>
<li><code>Role Role</code>: علاقة كثير-إلى-واحد (كل مستخدم له دور واحد).</li>
<li><code>Profile? Profile</code>: علاقة واحد-إلى-واحد/اختيارية.</li>
</ul>
<p><strong>لو حذفناه:</strong> لا يمكن تمثيل المستخدمين ولن تعمل كل ميزات الحساب.</p>`;

h += `<h3>6.2 UserConfiguration</h3><pre>${esc(read('DataAccessLayer/Configurations/UserConfiguration.cs'))}</pre>
<ul>
<li><code>IEntityTypeConfiguration&lt;User&gt;</code>: واجهة EF لتحديد إعدادات كيان User.</li>
<li><code>HasKey(e =&gt; e.UserId)</code>: المفتاح الأساسي.</li>
<li><code>HasMaxLength / IsRequired</code>: قيود طول/إلزام.</li>
<li><code>HasIndex(...).IsUnique()</code>: يمنع تكرار Username و Email على مستوى DB.</li>
<li><code>HasDefaultValueSql("(getdate())")</code>: تاريخ الإنشاء من SQL Server.</li>
<li><code>HasDefaultValue("Active")</code> و <code>"PersonalUser"</code>: قيم افتراضية.</li>
<li><code>HasOne(d =&gt; d.Role).WithMany(p =&gt; p.Users).HasForeignKey(d =&gt; d.RoleId)</code>: علاقة الدور بالمستخدمين.</li>
<li><code>OnDelete(DeleteBehavior.ClientSetNull)</code>: سلوك الحذف من جهة العميل/EF.</li>
</ul>`;

h += `<h3>6.3 DTOs للمستخدم</h3>
<h4>RegisterDto</h4><pre>${esc(read('BusinesssLayer/Dto/UserRegisterDto.cs'))}</pre>
<p>يستقبل بيانات التسجيل. DataAnnotations مثل <code>[Required]</code>, <code>[EmailAddress]</code>, <code>[MinLength(8)]</code> يتحقق منها ASP.NET Core تلقائياً قبل دخول Action (إذا ModelState صالح).</p>
<h4>LoginDto</h4><pre>${esc(read('BusinesssLayer/Dto/UserLoginDto.cs'))}</pre>
<p>يستقبل اسم مستخدم/إيميل + كلمة مرور.</p>
<h4>UserResponseDto</h4><pre>${esc(read('BusinesssLayer/Dto/UserResponseDto.cs'))}</pre>
<p>ما نرجعه للعميل. لاحظ: <strong>لا يحتوي Password</strong> وهذا صحيح أمنياً.</p>
<h4>UserUpdateDto</h4><pre>${esc(read('BusinesssLayer/Dto/UserUpdateDto.cs'))}</pre>
<h4>ChangePasswordDto</h4><pre>${esc(read('BusinesssLayer/Dto/UserChangePasswordDto.cs'))}</pre>
<h4>LoginResponseDto</h4><pre>${esc(read('BusinesssLayer/Dto/LoginResponseDto.cs'))}</pre>
<p>يعيد Token وتاريخ انتهائه وبيانات المستخدم.</p>`;

h += `<h3>6.4 IUserRepository / UserRepository</h3>
<pre>${esc(read('DataAccessLayer/Interfaces/IUserRepository.cs'))}</pre>
<pre>${esc(read('DataAccessLayer/Repositories/UserRepository.cs'))}</pre>
<p><strong>الشرح:</strong> IUserRepository يرث عمليات Generic ويضيف دوال خاصة بالمستخدم (بحث بالإيميل/اسم المستخدم). UserRepository يرث GenericRepository&lt;User&gt; وينفذ الدوال باستخدام <code>FirstOrDefaultAsync</code>.</p>`;

h += `<h3>6.5 IJwtService / JwtService</h3>
<pre>${esc(read('BusinesssLayer/Interfaces/IJwtService.cs'))}</pre>
<pre>${esc(read('BusinesssLayer/Services/JwtService.cs'))}</pre>
<p><strong>الشرح سطرًا بسطر لأهم النقاط:</strong></p>
<ul>
<li>يقرأ إعدادات Jwt من configuration.</li>
<li>يتأكد أن المفتاح موجود وإلا يرمي Exception.</li>
<li>ينشئ <code>SymmetricSecurityKey</code> و<code>SigningCredentials</code> بخوارزمية HmacSha256.</li>
<li>يحسب وقت الانتهاء (DurationInMinutes أو 60).</li>
<li>يبني Claims (Sub/NameIdentifier/Name/Email/Role/Jti). هذه المعلومات تُحفظ داخل التوكن وتُقرأ لاحقاً.</li>
<li>ينشئ JwtSecurityToken ثم يكتبه كسلسلة نصية.</li>
</ul>`;

h += `<h3>6.6 IUserService / UserService (تفصيلي)</h3>
<pre>${esc(read('BusinesssLayer/Interfaces/IUserService.cs'))}</pre>
<pre>${esc(read('BusinesssLayer/Services/UserService.cs'))}</pre>
<p><strong>شرح الدوال:</strong></p>
<table>
<tr><th>الدالة</th><th>ماذا تفعل</th><th>من يستدعيها</th><th>ملاحظات</th></tr>
<tr><td>Register</td><td>تنظف المدخلات، تتحقق من تكرار username/email، تجلب دور User، تنشئ User مع هاش كلمة المرور، تحفظ في DB.</td><td>UsersController.Register</td><td>تستخدم BCrypt.HashPassword. تنشئ Profile فارغاً أيضاً.</td></tr>
<tr><td>Login</td><td>تجد المستخدم بالإيميل أو اسم المستخدم، تتحقق من الحالة Active، تتحقق من كلمة المرور، تحدث كلمة المرور القديمة (plaintext legacy) إلى BCrypt عند النجاح، تنشئ JWT.</td><td>UsersController.Login</td><td>ترجع LoginResponseDto. فيها توافق خلفي مع كلمات مرور قديمة غير مشفرة.</td></tr>
<tr><td>GetById</td><td>تجلب مستخدم أو ترمي KeyNotFoundException.</td><td>UsersController.GetById/GetMe</td><td>تحول إلى DTO.</td></tr>
<tr><td>Update</td><td>تتحقق أن المعدّل هو نفسه أو Admin، تمنع تكرار username/email، تحفظ التعديل.</td><td>UsersController.Update</td><td>تستخدم Guard.EnsureSelf.</td></tr>
<tr><td>ChangePassword</td><td>تتحقق من الصلاحية وكلمة المرور الحالية ثم تحفظ هاش الجديدة.</td><td>UsersController.ChangePassword</td><td>لا تخزن كلمة المرور كنص صريح.</td></tr>
<tr><td>Delete</td><td>تحقق صلاحية ثم تجعل Status = Inactive (Soft delete منطقي) بدل حذف فعلي.</td><td>UsersController.Delete</td><td>اسم الدالة Delete لكن التنفيذ تعطيل الحساب.</td></tr>
<tr><td>VerifyPassword/IsBCryptHash/MapToResponseDto</td><td>دوال مساعدة خاصة.</td><td>داخل UserService</td><td>IsBCryptHash يتعرف على بادئات $2a$/$2b$/$2y$.</td></tr>
</table>`;

h += `<h3>6.7 UsersController</h3>
<pre>${esc(read('API/Controllers/UsersController.cs'))}</pre>
<p><strong>شرح:</strong></p>
<ul>
<li><code>[Route("api/users")]</code>: المسار الأساسي.</li>
<li><code>[ApiController]</code>: يفعّل سلوكيات API مثل التحقق التلقائي من ModelState.</li>
<li>الكونستركتر يأخذ <code>IUserService</code> عبر DI.</li>
<li><code>Register</code>: AllowAnonymous + POST، يعيد 201 Created.</li>
<li><code>Login</code>: AllowAnonymous + POST، يعيد 200 OK مع token.</li>
<li><code>GetById</code>: Authorize، يتحقق Guard ثم يعيد المستخدم.</li>
<li><code>GetMe</code>: يعيد المستخدم الحالي من التوكن.</li>
<li><code>Update/ChangePassword/Delete</code>: Authorize وتمرير CurrentUser للـ Service.</li>
</ul>`;

fs.appendFileSync(out, h, 'utf8');
console.log('part5');
