const fs=require('fs');
const path=require('path');
const root='D:\\final project\\AdsPlatform_Final';
const out=path.join(root,'docs_learning','DALEEL_Compact_LineByLine.html');
function esc(s){return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function walk(dir){let res=[];for(const e of fs.readdirSync(dir,{withFileTypes:true})){const full=path.join(dir,e.name);if(e.isDirectory()){if(['bin','obj','.vs','.git'].includes(e.name))continue;res=res.concat(walk(full));}else if(e.isFile()&&full.endsWith('.cs'))res.push(full);}return res.sort((a,b)=>a.localeCompare(b));}
function explain(line){
  const t=line.trim();
  if(t==='') return '';
  if(t.startsWith('using ')) return 'استيراد Namespace لاستخدام كلاسات/أنواع موجودة فيه.';
  if(t.startsWith('namespace ')) return 'تحديد مساحة الاسم (تنظيم للكود).';
  if(t==='{' ) return 'بداية بلوك.';
  if(t==='}' ) return 'نهاية بلوك.';
  if(t.startsWith('public class ')||t.startsWith('public partial class ')||t.startsWith('public sealed class ')||t.startsWith('public static class ')||t.startsWith('public abstract class ')) return 'تعريف كلاس (نوع/وحدة كود).';
  if(t.startsWith('public interface ')) return 'تعريف Interface (عقد يحدد الدوال المطلوبة).';
  if(t.startsWith('public record ')) return 'تعريف Record (نوع مناسب لحمل بيانات).';
  if(t.startsWith('public readonly record struct ')) return 'تعريف Record Struct للقراءة فقط (قيمة خفيفة للبيانات).';
  if(t.startsWith('private readonly ') && t.includes(';')) return 'حقل خاص readonly للاعتماد على كلاس آخر (يُحقن غالباً عبر Constructor).';
  if(t.startsWith('protected ') && t.includes(';')) return 'حقل/عضو محمي متاح للكلاس الأب والابن.';
  if(t.startsWith('public ') && t.includes('(') && t.includes(')') && !t.includes(';') && !t.includes('=') && !t.startsWith('public class') && !t.startsWith('public interface') && !t.startsWith('public record')) {
    if(t.includes('Controller(')||t.includes('Service(')||t.includes('Repository(')||t.includes('Context(')||t.endsWith(')')) return 'تعريف Constructor أو دالة (بداية توقيع).';
  }
  if(t.match(/^public .*Controller\(.*\)/)) return 'Constructor للـ Controller يستقبل Service عبر Dependency Injection.';
  if(t.match(/^public .*Service\(.*\)/)) return 'Constructor للـ Service يستقبل Repositories/خدمات عبر DI.';
  if(t.match(/^public .*Repository\(.*\)/)) return 'Constructor للـ Repository يمرر AppDbContext للـ GenericRepository.';
  if(t.match(/^public .*Configuration\(\)/)) return 'Constructor (غالباً غير مطلوب هنا).';
  if(t.startsWith('[Route(')) return 'Attribute يحدد مسار الـ API لهذا Controller.';
  if(t.startsWith('[ApiController]')) return 'Attribute يفعّل سلوكيات API (مثل التحقق التلقائي من ModelState).';
  if(t.startsWith('[Authorize]')) return 'يتطلب مستخدم مسجل دخول (JWT صالح).';
  if(t.startsWith('[AllowAnonymous]')) return 'يسمح بالوصول بدون تسجيل دخول.';
  if(t.startsWith('[HttpGet')||t.startsWith('[HttpPost')||t.startsWith('[HttpPut')||t.startsWith('[HttpDelete')||t.startsWith('[HttpPatch')) return 'Attribute يحدد نوع HTTP وطريقته لهذا Action.';
  if(t.startsWith('[Consumes(')) return 'يحدد نوع المحتوى المتوقع (مثل multipart/form-data).';
  if(t.startsWith('[Required]')) return 'Validation: الحقل إجباري.';
  if(t.startsWith('[EmailAddress]')) return 'Validation: يجب أن يكون بريد إلكتروني صحيح.';
  if(t.startsWith('[StringLength')||t.startsWith('[MaxLength')||t.startsWith('[MinLength')) return 'Validation: قيد على الطول.';
  if(t.startsWith('builder.')) return 'إعداد/تسجيل خدمة أو خيار في نظام التطبيق (DI/Config).';
  if(t.startsWith('app.')) return 'إضافة Middleware أو ربط endpoints في خط معالجة الطلب.';
  if(t.startsWith('var ')) return 'تعريف متغير محلي (النوع يُستنتج تلقائياً).';
  if(t.startsWith('if (')||t.startsWith('if(')) return 'شرط: إذا تحقق نفّذ الكود التالي.';
  if(t.startsWith('else')) return 'الفرع البديل عندما لا يتحقق الشرط.';
  if(t.startsWith('return ')) return 'إرجاع قيمة/نتيجة من الدالة.';
  if(t.startsWith('throw ')) return 'رمي Exception عند خطأ/حالة غير مسموحة.';
  if(t.startsWith('await ')) return 'تنفيذ عملية Async وانتظار نتيجتها (DB/IO).';
  if(t.includes('await ') && t.includes('_')) return 'استدعاء عملية غير متزامنة (عادة Repository/Service/EF) وانتظارها.';
  if(t.startsWith('public async Task')) return 'تعريف دالة غير متزامنة ترجع Task (نتيجة مستقبلية).';
  if(t.startsWith('public Task')||t.startsWith('Task<')) return 'توقيع دالة Async في Interface.';
  if(t.includes('=>')) return 'تعبير مختصر (expression-bodied) يعيد قيمة/نتيجة مباشرة.';
  if(t.startsWith('public ') && t.includes('{ get; set; }')) return 'Property عامة: تمثل بيانات/عمود/حقل DTO.';
  if(t.startsWith('public virtual ')) return 'خاصية/علاقة Navigation (EF Core) أو عضو قابل للتجاوز.';
  if(t.startsWith('private static ')) return 'دالة/حقل مساعد ثابت داخل الكلاس.';
  if(t.startsWith('protected override ')) return 'تجاوز (override) لسلوك موروث من الكلاس الأب.';
  if(t.startsWith('options.')) return 'ضبط خيار لـ EF Core/Authentication/Swagger.';
  if(t.startsWith('policy.')) return 'ضبط سياسة CORS.';
  if(t.includes('new ')) return 'إنشاء كائن جديد.';
  if(t.startsWith('catch')) return 'التقاط Exception ومعالجتها.';
  if(t.startsWith('try')) return 'بداية بلوك تجربة كود قد يرمي خطأ.';
  if(t.startsWith('foreach')) return 'حلقة على عناصر مجموعة.';
  if(t.startsWith('for (')||t.startsWith('for(')) return 'حلقة تكرار بعدد/شرط.';
  if(t.startsWith('switch')||t.startsWith('case ')||t.startsWith('default')) return 'اختيار حسب حالة.';
  if(t.startsWith('using (')||t.startsWith('using(')) return 'إنشاء مورد داخل using لضمان التخلص منه بعد الانتهاء.';
  if(t.startsWith('namespace') && t.includes(';')) return 'Namespace بنمط file-scoped.';
  return 'سطر تنفيذ/تعريف ضمن منطق الكلاس (راجع السياق: شرط/إسناد/استدعاء).';
}

const files=walk(root); // include migrations too? user said continue forward pages; include all .cs
let html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"/>
<title>DALEEL - شرح مختصر سطر سطر</title>
<style>
body{font-family:Tahoma,Arial,sans-serif;line-height:1.7;margin:24px;color:#1f2937;}
h1,h2,h3{color:#0f4c81;}
table{border-collapse:collapse;width:100%;margin:10px 0;font-size:13px;}
th,td{border:1px solid #cbd5e1;padding:5px 7px;vertical-align:top;text-align:right;}
th{background:#e8f1f8;}
code{font-family:Consolas,monospace;direction:ltr;text-align:left;white-space:pre-wrap;}
.ln{width:42px;color:#64748b;text-align:center;}
.src{direction:ltr;text-align:left;}
.note{background:#fff8e6;border:1px solid #f0d98a;padding:10px;border-radius:8px;}
</style></head><body>`;
html+=`<h1>DALEEL - شرح مختصر سطر سطر (متابعة للأمام)</h1>`;
html+=`<p class="note">هذا ملف متابعة مختصر. يعرض كل ملف C# في المشروع بالترتيب مع شرح عربي مختصر لكل سطر. الشرح الآلي مختصر ومبني على نمط السطر؛ للتفصيل العميق راجع ملف <code>DALEEL_Backend_Guide.pdf</code>. لم يتم تعديل أي ملف مشروع.</p>`;
html+=`<p>عدد الملفات: ${files.length}</p>`;

for(const f of files){
  const rel=f.replace(root+'\\','');
  const content=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
  const lines=content.split('\n');
  html+=`<h2>${esc(path.basename(f))}</h2><p><code>${esc(rel)}</code></p>`;
  html+=`<table><tr><th class="ln">#</th><th>السطر (Code)</th><th>الشرح المختصر</th></tr>`;
  lines.forEach((line,i)=>{
    const ex=explain(line);
    html+=`<tr><td class="ln">${i+1}</td><td class="src"><code>${esc(line)}</code></td><td>${esc(ex)}</td></tr>`;
  });
  html+=`</table>`;
}
html+=`</body></html>`;
fs.writeFileSync(out,html,'utf8');
console.log('compact html ok', files.length);
