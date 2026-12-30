// يطبّق إعدادات settings.js على الصفحة. العناصر اللي تقدر تتحكم فيها لوحة التحكم:
// [المعرّف, الاسم, العناصر في الصفحة, هل له مسافة فوقه]
window.SITE_ITEMS = [
  ['title', 'العنوان كامل مع القمر', 'h1', '.hero'],
  ['moon', 'القمر', 'h1 .moon,h1 .halo'],
  ['hallat', 'كلمة هلّت', 'h1 .hallat'],
  ['azayimah', 'كلمة عزايمه', 'h1 .azayimah'],
  ['intro', 'النص تحت العنوان', '.hero p'],
  ['pick', 'شريط «اختر التصميم المناسب»', '#pickBar', '#pickBar'],
  ['flow', 'عرض التصاميم', '#flow', '#flow'],
  ['arrows', 'أسهم التنقل', '.nav', '.nav'],
  ['line', 'الخط الفاصل', 'hr', 'hr'],
  ['card', 'البطاقة المختارة', '#card', '#editor'],
  ['name', 'خانة الاسم', '.name'],
  ['tools', 'أدوات النص', '.tools'],
  ['save', 'شريط «تحميل الصورة»', '#saveBar'],
  ['dua', 'لا تنسوني من دعواتكم', '.dua', 'footer'],
  ['logo', 'الشعار مع الاسم', '.logo'],
  ['sign', 'اسم نادر البقمي', '.logo span'],
  ['social', 'حسابات التواصل', '#social']
];
window.applySite = function (site, editing) {
  var css = '';
  [['desktop', '(min-width:761px)'], ['mobile', '(max-width:760px)']].forEach(function (d) {
    var rules = '', set = site[d[0]] || {};
    window.SITE_ITEMS.forEach(function (it) {
      var v = set[it[0]]; if (!v) return;
      var n = function (k, def) { return isFinite(v[k]) ? +v[k] : def; }, r = '';
      if (n('x', 0) || n('y', 0)) r += 'translate:calc(' + n('x', 0) + '*var(--u)) calc(' + n('y', 0) + '*var(--u));';
      if (n('s', 1) !== 1) r += 'scale:' + n('s', 1) + ';';
      if (v.hide) r += editing ? 'filter:grayscale(1) opacity(.25);' : 'display:none!important;';
      if (r) rules += it[2] + '{' + r + '}';
      if (it[3] && n('g', 0)) rules += it[3] + '{--g:calc(' + n('g', 0) + '*var(--u))}';
    });
    if (rules) css += '@media ' + d[1] + '{' + rules + '}\n';
  });
  var st = document.getElementById('siteCss');
  if (!st) { st = document.createElement('style'); st.id = 'siteCss'; document.head.appendChild(st); }
  st.textContent = css;
};
window.SITE = window.SITE || { write: 4.5, desktop: {}, mobile: {} };
window.applySite(window.SITE);
