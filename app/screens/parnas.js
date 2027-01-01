// app/screens/parnas.js — פרנס היום: התאריכים שחוזרים בכל שנה, מה נתרם בכל שנה, והנפקת התעודה
// התעודה — בעיצוב התעודות של הישיבה (app/img/cert-bg.svg): הרקע קבוע, והטקסטים עליו. היא יוצאת כתמונה (core/snap.js) או כ-PDF (printFile),
// ומה שהונפק נשמר (`hg_certs`), כך שאפשר להנפיק שוב. «הנפקה ידנית» — תעודה חד־פעמית, בלי פרנס קבוע.
import { esc, openModal, toast } from '../../core/ui.js';
import { pendTag } from '../../core/sync.js';
import { dayDiff, dayNoon, dayToday, errMsg, sortCompare } from '../../core/util.js';
import { HEB_DOW, hebDate, hebDayLabel, hebNext, hebYearLabelFull } from '../../core/hebrew.js';
import { datePairHTML } from '../../core/datepair.js';
import { printFile } from '../../core/share.js';
import { snapShare } from '../../core/snap.js';
import { state } from '../state.js';
import { icon } from '../icons.js';
import { dmyDate, emptyBox, insert, nullable, pendRowKey, update, val } from '../domain.js';

var KINDS = ['יארצייט', 'יום הולדת', 'יום הולדת ילד', 'הקדשת התוועדות', 'הקדשת חג / יום הבהיר'];
var SOON_DAYS = 14;
var CERT = { title: 'פרנס היום', head: 'הלימוד והתפילות של תלמידי התמימים', act: 'מוקדשים היום', yechi: 'יחי אדוננו מורנו ורבינו מלך המשיח לעולם ועד' };
// פתיח ההקדשה — נחתך מהנוסח של הפרנס כשממלאים את התעודה
var INTROS = ['לעילוי נשמת', 'לזכות ולהצלחת', 'לזכות', 'לרפואת', 'לרגל יום ההולדת של'];
var _years = {};

function next(p) { return hebNext(p.ddate, dayNoon(dayToday())); }
function hyOf(iso) { return hebDate(dayNoon(iso)).year; }
function hebShort(iso) { var h = hebDate(dayNoon(iso)); return hebDayLabel(h.day) + ' ' + h.monthName; }
function whenText(iso) { var d = dayDiff(dayToday(), iso); return d === 0 ? 'היום' : d === 1 ? 'מחר' : 'בעוד ' + d + ' ימים'; }
function paid(p, hy) { var y = (p.years || {})[hy]; return !!(y && y.paid); }
function byId(id) { return state.parnas.filter(function (p) { return p.client_id === id; })[0] || null; }

function rowHTML(p, iso, soon) {
  var h = hebDate(dayNoon(iso)), ok = paid(p, h.year);
  return '<div class="row pn-row" data-act="pn-edit" data-id="' + esc(p.client_id) + '"><span class="pn-day"><b>' + hebDayLabel(h.day) + '</b><small>' + dmyDate(iso).slice(0, 5) + '</small></span>' +
    '<div class="main"><b>' + esc(p.details) + pendTag(pendRowKey('hg_parnas', p.client_id)) + '</b><small>' + esc([soon ? whenText(iso) + ' · יום ' + HEB_DOW[dayNoon(iso).getDay()] : p.kind, p.donor ? 'תורם: ' + p.donor : '', p.responsible].filter(Boolean).join(' · ')) + '</small></div>' +
    '<div class="end"><span class="badge ' + (ok ? 'ok' : 'warn') + '">' + (ok ? 'נתרם ' : 'טרם נתרם ') + esc(hebYearLabelFull(h.year).replace(/^ה׳/, '')) + '</span>' +
    '<button class="btn ghost sm pn-c" data-act="pn-cert" data-id="' + esc(p.client_id) + '">' + icon('cert') + 'תעודה</button></div></div>';
}
function viewParnas() {
  var q = state.pnQ.trim(), list = state.parnas.map(function (p) { return { p: p, iso: next(p) }; }).filter(function (x) { return x.iso; })
    .sort(function (a, b) { return a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : sortCompare(a.p.details, b.p.details); });
  var soon = list.filter(function (x) { return dayDiff(dayToday(), x.iso) <= SOON_DAYS; });
  return '<section class="card"><div class="pn-top"><button class="btn" data-act="pn-manual">' + icon('cert') + 'הנפקה ידנית</button><button class="btn ghost" data-act="pn-certs">' + icon('history') + 'שהונפקו · ' + state.certs.length + '</button></div>' +
    '<label class="search-box"><input class="inp search" data-inp="pn-q" aria-label="חיפוש פרנס" placeholder="חיפוש לפי שם, הקדשה או תורם" value="' + esc(state.pnQ) + '"><span class="search-ic">' + icon('search') + '</span></label></section>' +
    (soon.length && !q ? '<section class="card"><h2>בשבועיים הקרובים<span class="cnt">' + soon.length + '</span></h2>' + soon.map(function (x) { return rowHTML(x.p, x.iso, true); }).join('') + '</section>' : '') +
    '<section class="card" id="pn-list">' + parnasListHTML(list) + '</section>';
}
function parnasListHTML(list) {
  var q = state.pnQ.trim(), m = '';
  list = (list || state.parnas.map(function (p) { return { p: p, iso: next(p) }; }).filter(function (x) { return x.iso; }).sort(function (a, b) { return a.iso < b.iso ? -1 : 1; }))
    .filter(function (x) { return !q || [x.p.details, x.p.donor, x.p.responsible, x.p.note].join(' ').indexOf(q) >= 0; });
  if (!list.length) return emptyBox('cert', state.parnas.length ? 'אין פרנס התואם את החיפוש' : 'אין עדיין פרנסים');
  return '<h2>כל השנה<span class="cnt">' + list.length + '</span></h2>' + list.map(function (x) {
    var h = hebDate(dayNoon(x.iso)), k = h.monthName + ' ' + h.year, head = k === m ? '' : '<div class="list-sub">' + esc(h.monthName + ' ' + hebYearLabelFull(h.year)) + '</div>';
    m = k; return head + rowHTML(x.p, x.iso);
  }).join('');
}

// ── הפרנס ──
function yearsHTML(iso) {
  var ks = Object.keys(_years).filter(function (k) { return _years[k].paid; }).sort().reverse(), cur = hyOf(iso || dayToday()), opts = '';
  for (var y = cur - 1; y < cur + 10; y++) if (ks.indexOf(String(y)) < 0) opts += '<option value="' + y + '"' + (!/selected/.test(opts) && y >= cur ? ' selected' : '') + '>' + esc(hebYearLabelFull(y)) + '</option>';
  return ks.map(function (k) {
    return '<div class="pn-y"><b>' + esc(hebYearLabelFull(+k)) + '</b><input class="inp" data-y="' + k + '" placeholder="סכום / הערה" value="' + esc(_years[k].note || '') + '">' +
      '<button class="btn ghost sm ic so-x" data-act="pn-y-del" data-y="' + k + '" aria-label="הסרה">' + icon('trash') + '</button></div>';
  }).join('') + '<div class="pn-y"><select class="inp" id="pn-year" aria-label="שנה">' + opts + '</select><button class="btn ghost" data-act="pn-y-add">' + icon('plus') + 'נתרם בשנה זו</button></div>';
}
function yearsRead() { document.querySelectorAll('#pn-years [data-y]').forEach(function (e) { if (e.tagName === 'INPUT') _years[e.dataset.y].note = e.value.trim(); }); }
function yearsDraw() { document.getElementById('pn-years').innerHTML = yearsHTML(); }
function pnYearAdd() { yearsRead(); _years[val('pn-year')] = { paid: true, note: '' }; yearsDraw(); }
function pnYearDel(y) { yearsRead(); delete _years[y]; yearsDraw(); }
function formParnas(id) {
  var p = id ? byId(id) : null, f = function (i, l, v) { return '<label class="fld"><span>' + l + '</span><input class="inp" id="' + i + '" value="' + esc(v || '') + '"></label>'; };
  _years = JSON.parse(JSON.stringify(p && p.years || {}));
  openModal(p ? 'עריכת פרנס' : 'פרנס חדש', '<label class="fld"><span>ההקדשה *</span><textarea class="inp" id="pn-det" rows="2" placeholder="לעילוי נשמת…">' + esc(p ? p.details : '') + '</textarea></label>' +
    '<div class="f2 f2-tight dp-pair">' + datePairHTML('pn', p ? p.ddate : '', { empty: true }) + '</div>' +
    '<div class="f2 f2-tight"><label class="fld"><span>סוג</span><select class="inp" id="pn-kind">' + KINDS.map(function (k) { return '<option' + (p && p.kind === k ? ' selected' : '') + '>' + esc(k) + '</option>'; }).join('') + '</select></label>' + f('pn-donor', 'שם התורם', p && p.donor) + f('pn-resp', 'באחריות', p && p.responsible) + f('pn-note', 'הערה', p && p.note) + '</div>' +
    '<h4 class="so-h">התרומות לפי שנים</h4><div id="pn-years">' + yearsHTML(p ? next(p) : '') + '</div>',
    '<button class="btn ghost" data-act="modal-close">ביטול</button>' + (p ? '<button class="btn danger" data-act="pn-del" data-id="' + esc(id) + '">מחיקה</button>' : '') + '<button class="btn" data-act="pn-save" data-id="' + esc(id || '') + '" data-ksave>' + icon('save') + 'שמירה</button>');
}
function saveParnas(id) {
  yearsRead();
  var row = { details: val('pn-det'), ddate: val('pn-date'), kind: val('pn-kind'), donor: nullable(val('pn-donor')), responsible: nullable(val('pn-resp')), note: nullable(val('pn-note')), years: _years };
  if (!row.details) { toast('נא למלא את ההקדשה', null, 'warn'); return; }
  if (!row.ddate) { toast('נא לבחור תאריך', null, 'warn'); return; }
  return id ? update('hg_parnas', id, row) : insert('hg_parnas', row);
}

// ── התעודה ──
// «לעילוי נשמת רחל בת שמחה» ⟵ הפתיח והשם; ומה שלפני הפתיח (התוועדות י״ט כסלו – …) נשאר מחוץ לתעודה
function certOf(p) {
  var t = p.details, x = INTROS.filter(function (i) { return t.indexOf(i + ' ') >= 0; })[0];
  return { cday: next(p), head: CERT.head, act: CERT.act, intro: x || (/הולדת/.test(p.kind) ? INTROS[4] : ''), name: (x ? t.slice(t.indexOf(x) + x.length) : t.replace(/^.*[–—]\s*/, '')).trim(), tail: '', parnas_client_id: p.client_id };
}
function certById(id) { return state.certs.filter(function (c) { return c.client_id === id; })[0]; }
// c — תעודה שהונפקה, או מה שנגזר מהפרנס; ובלעדיהם — הנפקה ידנית
function formCert(c) {
  c = c || { cday: dayToday(), head: CERT.head, act: CERT.act, intro: INTROS[0], name: '', tail: '' };
  var f = function (i, l, v, x) { return '<label class="fld"><span>' + l + '</span><input class="inp" id="' + i + '" data-inp="ct" value="' + esc(v || '') + '"' + (x || '') + '></label>'; };
  openModal('הנפקת תעודה', '<div class="ct-w"><div><div class="f2 f2-tight dp-pair">' + datePairHTML('ct', c.cday, { short: true }) + '</div>' + f('ct-head', 'מה מוקדש', c.head) +
    '<div class="f2 f2-tight">' + f('ct-act', 'הפעולה', c.act) + f('ct-intro', 'הפתיח', c.intro, ' list="ct-intros"') + '</div><datalist id="ct-intros">' + INTROS.map(function (i) { return '<option value="' + i + '">'; }).join('') + '</datalist>' +
    f('ct-name', 'השם *', c.name) + f('ct-tail', 'תוספת מתחת לשם', c.tail) + '<input type="hidden" id="ct-pn" value="' + esc(c.parnas_client_id || '') + '"></div>' +
    '<div class="ct-prev" id="ct-prev">' + certHTML(c) + '</div></div>',
    '<button class="btn ghost" data-act="modal-close">סגירה</button><button class="btn ghost" data-act="ct-pdf">PDF</button><button class="btn" data-act="ct-img">' + icon('share') + 'תמונה</button>');
  certFit();
}
function certRead() {
  return { cday: val('ct-date'), head: val('ct-head'), act: val('ct-act'), intro: val('ct-intro'), name: val('ct-name'), tail: val('ct-tail'), parnas_client_id: val('ct-pn') || null };
}
function certHTML(c, bg) {
  var h = hebDate(dayNoon(c.cday));
  return '<div class="cert"><img alt="" src="' + (bg || 'app/img/cert-bg.svg') + '"><p class="c-d">ב״ה, ימות המשיח | יום ' + HEB_DOW[dayNoon(c.cday).getDay()] + ', ' + hebDayLabel(h.day) + ' ' + esc(h.monthName) + ' ' + esc(hebYearLabelFull(h.year)) + '</p>' +
    '<p class="c-t">' + CERT.title + '</p><div class="c-h"><p>' + esc(c.head) + '</p><p>' + esc(c.act) + '</p><p>' + esc(c.intro || '') + '</p></div>' +
    '<div class="c-n"><b>' + esc(c.name) + '</b>' + (c.tail ? '<span>' + esc(c.tail) + '</span>' : '') + '</div><p class="c-y">' + CERT.yechi + '</p></div>';
}
// שם ארוך — קטן עד שנכנס בין שני הקווים
function fitIn(root) {
  var n = root.querySelector('.c-n'), b = n && n.querySelector('b'); if (!b) return;
  var s = 50;
  do { b.style.fontSize = 'calc(' + s + '*var(--k))'; s -= 2; } while (s > 16 && n.scrollHeight > n.clientHeight + 1);
}
function certFit() { var p = document.getElementById('ct-prev'); if (p) fitIn(p); }
function certDraw() { var p = document.getElementById('ct-prev'), c = certRead(); if (p && c.cday) { p.innerHTML = certHTML(c); certFit(); } }
// הרישום — כשהתעודה יוצאת; אותה תעודה פעם אחת
function certLog(c) {
  var k = function (x) { return [x.cday, x.head, x.act, x.intro || '', x.name, x.tail || ''].join('|'); };
  if (!state.certs.some(function (x) { return k(x) === k(c); })) insert('hg_certs', c);
}
function certReady() { var c = certRead(); if (!c.name) { toast('נא למלא את השם', null, 'warn'); return null; } certDraw(); return c; }
function certTitle(c) { return 'פרנס היום - ' + hebShort(c.cday) + ' - ' + c.name; }
function certImg() {
  var c = certReady(); if (!c) return;
  snapShare('<div class="cert-out">' + document.getElementById('ct-prev').innerHTML + '</div>', certTitle(c));
  certLog(c);
}
function dataUrl(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.blob(); }).then(function (b) { return new Promise(function (ok, no) { var f = new FileReader(); f.onload = function () { ok(f.result); }; f.onerror = no; f.readAsDataURL(b); }); }); }
function certPdf() {
  var c = certReady(); if (!c) return;
  return Promise.all(['app/img/cert-bg.svg', 'app/fonts/suez-one-hebrew.woff2', 'core/fonts/frank-ruhl-libre-hebrew.woff2', 'core/fonts/frank-ruhl-libre-latin.woff2'].map(dataUrl)).then(function (d) {
    var css = Array.prototype.map.call(document.styleSheets, function (s) { try { return Array.prototype.filter.call(s.cssRules, function (r) { return /^\.(cert|c-)/.test(r.selectorText || ''); }).map(function (r) { return r.cssText; }).join(''); } catch (e) { return ''; } }).join('');
    var ff = function (n, u, w) { return '@font-face{font-family:"' + n + '";font-weight:' + w + ';src:url(' + u + ') format("woff2")}'; };
    var b = document.getElementById('ct-prev').querySelector('.c-n b').style.fontSize;
    printFile('<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>' + esc(certTitle(c)) + '</title><style>@page{size:A4;margin:0}html,body{margin:0}' +
      ff('Suez One', d[1], 400) + ff('Frank Ruhl Libre', d[2], '300 900') + ff('FRL', d[3], '300 900') + css + '.cert{--k:1pt;width:595pt;height:841pt;font-family:"Frank Ruhl Libre",FRL,serif}.c-n b{font-size:' + b + '}</style></head><body>' + certHTML(c, d[0]) + '</body></html>', certTitle(c));
    certLog(c);
  }).catch(function (e) { console.error('[cert]', e); toast('יצירת המסמך נכשלה — יש לנסות שוב (' + errMsg(e) + ')', null, 'bad'); });
}
function certsOpen() {
  var l = state.certs.slice().sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; });
  openModal('תעודות שהונפקו', l.length ? l.map(function (c) {
    return '<div class="row" data-act="ct-open" data-id="' + esc(c.client_id) + '"><div class="main"><b>' + esc(c.name) + '</b><small>' + esc([hebShort(c.cday), c.intro].filter(Boolean).join(' · ')) + '</small></div>' +
      '<button class="btn ghost sm ic so-x" data-act="ct-del" data-id="' + esc(c.client_id) + '" aria-label="מחיקה">' + icon('trash') + '</button></div>';
  }).join('') : emptyBox('cert', 'אין עדיין תעודות'), '<button class="btn ghost" data-act="modal-close">סגירה</button>');
}

export { byId as parnasById, certById, certDraw, certImg, certOf, certPdf, certsOpen, formCert, formParnas, parnasListHTML, pnYearAdd, pnYearDel, saveParnas, viewParnas };
