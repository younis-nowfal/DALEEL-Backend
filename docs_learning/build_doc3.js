const fs = require('fs');
const path = require('path');
const root = 'D:\\final project\\AdsPlatform_Final';
const out = path.join(root, 'docs_learning', 'DALEEL_Backend_Guide.html');
function esc(s){ return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
const program = fs.readFileSync(path.join(root,'API','Program.cs'),'utf8');
let h = '';
h += `<h2 id="s4">4) شرح Program.cs سطرًا بسطر</h2>`;
h += `<p>هذا الملف هو نقطة تشغيل التطبيق. عندما يعمل المشروع، يبدأ التنفيذ من هنا.</p>`;
h += `<pre>${esc(program)}</pre>`;
h += `<h3>الشرح التفصيلي</h3>
<table>
<tr><th>الكود/الجزء</th><th>الشرح المبسط</th></tr>
<tr><td><code>using ...</code></td><td>استيراد Namespaces نحتاجها: DbContext، JWT، EF Core، Encoding وغيرها.</td></tr>
<tr><td><code>var builder = WebApplication.CreateBuilder(args);</code></td><td>إنشاء "باني" التطبيق. هذا الكائن يُستخدم لتسجيل الخدمات (Services) وقراءة الإعدادات قبل بناء التطبيق.</td></tr>
<tr><td><code>builder.Services.AddDbContext&lt;AppDbContext&gt;(...)</code></td><td>تسجيل <code>AppDbContext</code> في نظام Dependency Injection. يعني: عندما يطلب أي كلاس AppDbContext، النظام ينشئه. الخيار <code>UseSqlServer</code> يحدد أننا نستخدم SQL Server ويمرر له ConnectionString من appsettings.json.</td></tr>
<tr><td><code>builder.Configuration.GetConnectionString("ConnectionString")</code></td><td>يقرأ قيمة الاتصال من ملف الإعدادات (appsettings.json) تحت قسم ConnectionStrings.</td></tr>
<tr><td>سطر <code>AddScoped&lt;IUserRepository, UserRepository&gt;()</code> وبقية AddScoped للمستودعات</td><td>تسجيل كل Repository. <code>Scoped</code> تعني: ينشأ كائن واحد لكل HTTP Request ثم يُتخلص منه بعد انتهاء الطلب. الواجهة (I...) هي العقد، والكلاس (UserRepository) هو التنفيذ. عندما يطلب Service واجهة IUserRepository سيحصل على UserRepository.</td></tr>
<tr><td>سطر <code>AddScoped&lt;IUserService, UserService&gt;()</code> وبقية AddScoped للخدمات</td><td>نفس الفكرة لكن لطبقة Business Services. Controllers تعتمد على Interfaces الخدمات.</td></tr>
<tr><td><code>builder.Services.AddControllers();</code></td><td>يسجل خدمات الـ MVC Controllers حتى يعمل routing للـ API Controllers.</td></tr>
<tr><td><code>builder.Services.AddEndpointsApiExplorer();</code></td><td>يساعد Swagger على اكتشاف endpoints.</td></tr>
<tr><td><code>builder.Services.AddSwaggerGen();</code></td><td>يضيف مولد Swagger (توثيق API).</td></tr>
<tr><td><code>var jwtKey = builder.Configuration["Jwt:Key"] ?? "..."</code></td><td>يقرأ مفتاح JWT من الإعدادات. إذا غير موجود يستخدم قيمة افتراضية (للتطوير فقط). هذا المفتاح يستخدم لتوقيع التوكن.</td></tr>
<tr><td><code>AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(...)</code></td><td>تفعيل مصادقة JWT Bearer. النظام سيتحقق من التوكن المرسل في Header.</td></tr>
<tr><td><code>TokenValidationParameters</code></td><td>قواعد التحقق: ValidateIssuer يتحقق من المُصدر، ValidateAudience يتحقق من الجمهور المستهدف، ValidateLifetime يتحقق أن التوكن غير منتهي، ValidateIssuerSigningKey يتحقق من توقيع المفتاح. <code>ClockSkew = TimeSpan.Zero</code> يلغي التسامح الزمني الافتراضي في انتهاء التوكن.</td></tr>
<tr><td><code>IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))</code></td><td>يبني مفتاح التوقيع من نص المفتاح.</td></tr>
<tr><td><code>builder.Services.AddAuthorization();</code></td><td>تفعيل نظام الصلاحيات (Authorization) لاستخدام [Authorize].</td></tr>
<tr><td><code>AddCors(... "AngularClient" ...)</code></td><td>إعداد CORS للسماح لتطبيق Angular (localhost:4200) باستدعاء API. بدون CORS المتصفح قد يرفض الطلب.</td></tr>
<tr><td><code>var app = builder.Build();</code></td><td>بناء التطبيق بعد تسجيل كل الخدمات. بعد هذه النقطة نضبط الـ Pipeline.</td></tr>
<tr><td><code>using (var scope = app.Services.CreateScope()) { ... }</code></td><td>إنشاء Scope مؤقت للحصول على خدمات Scoped مثل DbContext أثناء الإقلاع.</td></tr>
<tr><td><code>var db = scope.ServiceProvider.GetRequiredService&lt;AppDbContext&gt;();</code></td><td>جلب DbContext من DI.</td></tr>
<tr><td><code>if (!db.Roles.Any(... "User")) ... Add ... SaveChanges()</code></td><td>Seed بسيط: إذا لم يوجد دور User في قاعدة البيانات يضيفه. نفس الشيء لدور Admin. هذا يضمن وجود أدوار أساسية.</td></tr>
<tr><td><code>catch { }</code></td><td>إذا قاعدة البيانات غير متاحة عند التشغيل، لا يوقف التطبيق (لكن هذا يخفي الخطأ أيضاً).</td></tr>
<tr><td><code>app.UseSwagger(); app.UseSwaggerUI();</code></td><td>تفعيل Swagger في الـ pipeline.</td></tr>
<tr><td><code>app.UseExceptionHandler(...)</code></td><td>معالج أخطاء عام. يمسك أي Exception غير معالجة ويحولها إلى JSON + Status Code مناسب: UnauthorizedAccessException → 401، KeyNotFoundException → 404، ArgumentException → 400، InvalidOperationException → 409، غير ذلك → 500.</td></tr>
<tr><td><code>app.UseStaticFiles();</code></td><td>يسمح بخدمة ملفات wwwroot (مثل الصور المرفوعة).</td></tr>
<tr><td><code>app.UseCors("AngularClient");</code></td><td>تطبيق سياسة CORS.</td></tr>
<tr><td><code>app.UseAuthentication();</code></td><td>قراءة التوكن والتحقق منه وتعبئة User Claims. يجب أن يكون قبل Authorization.</td></tr>
<tr><td><code>app.UseAuthorization();</code></td><td>فحص هل المستخدم مسموح له بالدخول للـ endpoint حسب [Authorize].</td></tr>
<tr><td><code>app.MapControllers();</code></td><td>ربط routes الـ Controllers.</td></tr>
<tr><td><code>app.MapFallbackToFile("index.html");</code></td><td>أي مسار غير معروف يرجع index.html (مفيد عند استضافة Angular مع API).</td></tr>
<tr><td><code>app.Run();</code></td><td>تشغيل السيرفر والبدء بالاستماع للطلبات.</td></tr>
</table>
<div class="note"><strong>ملاحظة:</strong> ترتيب الـ Middleware مهم. مثلاً Authentication قبل Authorization. وCORS يجب أن يكون في مكان مناسب قبل endpoints. أيضاً رسالة الخطأ 500 في الكود تحتوي نصاً تالفة الترميز ("??? ??? ?? ??????.") وهذا بسبب مشكلة Encoding في الملف الأصلي.</div>`;
fs.appendFileSync(out, h, 'utf8');
console.log('part3');
