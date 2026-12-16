const fs = require('fs');
const path = require('path');
const root = 'D:\\final project\\AdsPlatform_Final';
const out = path.join(root, 'docs_learning', 'DALEEL_Backend_Guide.html');
function esc(s){ return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function read(rel){ return fs.readFileSync(path.join(root, rel),'utf8'); }

let h = '';
h += `<h2 id="s7">7) شريحة Ad كاملة (تمثيلية تفصيلية)</h2>`;
h += `<p>هذه الشريحة تمثل ميزة أساسية في مشروع الإعلانات: إنشاء/عرض/بحث/تعديل/حذف إعلان مع صور وخصائص ووسوم.</p>`;

h += `<h3>7.1 Ad Entity</h3><pre>${esc(read('DataAccessLayer/Entites/Ad.cs'))}</pre>
<p>يمثل إعلان. يحتوي مفاتيح خارجية (UserId, CategoryId, RegionId, BusinessItemId?) وعلاقات مع الصور والخصائص والوسوم والتعليقات...</p>`;

h += `<h3>7.2 AdConfiguration</h3><pre>${esc(read('DataAccessLayer/Configurations/AdConfiguration.cs'))}</pre>
<p>يحدد أنواع الأعمدة والأطوال والعلاقات. مثال: Price decimal(18,2)، Description/Content حتى 4000، CreatedAt default getdate()، علاقات مع Users/Categories/Regions/BusinessItems.</p>`;

h += `<h3>7.3 Ad DTOs</h3>
<p><strong>AdCreateDto</strong> (من الكود): يستقبل بيانات إنشاء إعلان بما فيها Images (IFormFile) و AttributesJson و TagIds.</p>
<pre>${esc(read('BusinesssLayer/Dto/AdCreateDto.cs'))}</pre>
<p><strong>AdUpdateDto</strong>:</p><pre>${esc(read('BusinesssLayer/Dto/AdUpdateDto.cs'))}</pre>
<p><strong>AdResponseDto</strong>:</p><pre>${esc(read('BusinesssLayer/Dto/AdResponseDto.cs'))}</pre>`;

h += `<h3>7.4 IAdRepository / AdRepository</h3>
<pre>${esc(read('DataAccessLayer/Interfaces/IAdRepository.cs'))}</pre>
<pre>${esc(read('DataAccessLayer/Repositories/AdRepository.cs'))}</pre>
<p><strong>شرح مهم:</strong></p>
<ul>
<li>يرث GenericRepository&lt;Ad&gt; ويضيف دوال خاصة بالإعلانات.</li>
<li><code>WithImages()</code> يبني استعلاماً مع Include للصور وصور عنصر العمل. هذا يمنع مشكلة N+1 ويجهز البيانات للـ DTO.</li>
<li><code>BuildPagedQuery</code> تم override له حتى الـ Pagination يعيد الصور أيضاً.</li>
<li><code>HasActiveAdForBusinessItem</code> يتحقق إن كان هناك إعلان نشط لنفس العنصر.</li>
</ul>`;

h += `<h3>7.5 IAdService / AdService</h3>
<pre>${esc(read('BusinesssLayer/Interfaces/IAdService.cs'))}</pre>
<p>واجهة الخدمة تحدد العمليات: GetAll/GetById/GetByUserId/GetByCategoryId/GetByRegionId/Search/Add/Update/Delete.</p>
<p>أدناه تنفيذ AdService (كود فعلي طويل لكنه مهم):</p>
<pre>${esc(read('BusinesssLayer/Services/AdService.cs'))}</pre>
<p><strong>شرح أهم الدوال:</strong></p>
<table>
<tr><th>الدالة</th><th>الشرح</th></tr>
<tr><td>GetAll</td><td>يأخذ صفحة من المستودع + العدد الكلي ثم يحولها إلى DTOs داخل PagedResult.</td></tr>
<tr><td>GetById</td><td>يجلب الإعلان مع الصور؛ إن لم يوجد يرمي KeyNotFoundException (تصبح 404).</td></tr>
<tr><td>GetByUserId / GetByCategoryId / GetByRegionId</td><td>يتحقق أن الكيان المطلوب موجود أولاً، ثم يطبق فلتر ويعيد نتيجة مقسمة صفحات.</td></tr>
<tr><td>Search</td><td>يبني فلتر على Title/Description/Content باستخدام Contains. لو keyword فارغ يعيد الكل.</td></tr>
<tr><td>Add</td><td>دالة طويلة: تتحقق من المستخدم/الفئة/المنطقة/العنصر التجاري/الوسوم/الخصائص JSON/الصور، تبني كائن Ad، تحفظ الصور على القرص، تحفظ الإعلان في DB. عند الفشل تحذف الملفات المرفوعة (تنظيف).</td></tr>
<tr><td>Update</td><td>يتحقق من وجود الإعلان والملكية/الأدمن، يتحقق من الفئة والمنطقة، يمنع تغيير BusinessItemId، يحدث الحقول ويحفظ.</td></tr>
<tr><td>Delete</td><td>يتحقق من الملكية ثم يحذف الإعلان من DB.</td></tr>
<tr><td>PrepareImages / DeleteUploadedImageFiles</td><td>حفظ الصور في wwwroot/uploads/ads مع اسم GUID والتحقق عبر UploadValidator. حذف الملفات عند الحاجة مع حماية من path traversal.</td></tr>
<tr><td>MapToResponse</td><td>تحويل Entity إلى DTO (يشمل ترتيب الصور).</td></tr>
</table>
<div class="note"><strong>ملاحظات:</strong> رسائل الأخطاء العربية في المصدر تالفة الترميز. أيضاً service يستخدم DateTime.Now في عدة أماكن. منطق BusinessItem يفرض قيود ملكية وحالة العنصر ومنع وجود إعلان نشط آخر.</div>`;

h += `<h3>7.6 AdsController</h3>
<pre>${esc(read('API/Controllers/AdsController.cs'))}</pre>
<p>يعرض endpoints: قائمة/بحث/حسب id/حسب user/category/region، وإنشاء إعلان (multipart/form-data) وتعديل وحذف. يستخدم <code>AllowAnonymous</code> للقراءة و<code>Authorize</code> للتعديل/الإنشاء/الحذف. يستخرج المستخدم الحالي عبر <code>User.GetCurrentUser()</code>.</p>`;

fs.appendFileSync(out, h, 'utf8');
console.log('part6');
