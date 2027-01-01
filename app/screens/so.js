// app/screens/so.js — הו״ק: סגירת יגל ישראל וקארדקום — השיחות עם בעלי ההוראות, התורמים החד־פעמיים, הבוגרים וההורים
// המצב של כל איש נגזר מהשיחה האחרונה שלו ואינו נשמר.
import { esc, openModal, toast } from '../../core/ui.js';
import { bar } from '../../core/chart.js';
import { pendTag } from '../../core/sync.js';
import { dayToday, sortCompare } from '../../core/util.js';
import { gauthUser } from '../../core/gauth.js';
import { LK_AMBASSADOR, MSG_NEED_NAME, MSG_NO_PHONE, SO_LISTS, SO_RESULTS } from '../constants.js';
import { state } from '../state.js';
import { icon } from '../icons.js';
import { $, dmyDate, donorById, emptyBox, ils, insert, lookupLabels, nullable, pendRowKey, phoneDigits, phoneTel, phoneWa, selectHTML, update, val } from '../domain.js';

var PAGE = 60;
function soResult(v) { return SO_RESULTS.filter(function (r) { return r[0] === v; })[0] || [v, v, '', false]; }
// השיחות של כל איש, מהחדשה — נבנה פעם אחת לציור
function callsMap() {
  var m = {};
  state.soCalls.forEach(function (c) { (m[c.person_client_id] = m[c.person_client_id] || []).push(c); });
  Object.keys(m).forEach(function (k) { m[k].sort(function (a, b) { var x = (a.called_on || '') + (a.created_at || ''), y = (b.called_on || '') + (b.created_at || ''); return x < y ? 1 : x > y ? -1 : 0; }); });
  return m;
}
// המצב — התוצאה האחרונה שאינה הערה בלבד
function soState(calls) { var c = (calls || []).filter(function (x) { return x.result !== 'הערה'; })[0]; return c ? c.result : ''; }
function soPerson(id) { return state.soPeople.filter(function (p) { return p.client_id === id; })[0] || null; }
function soInfo(p) {
  var i = p.info || {};
  if (p.list === 'alumni') return [i.cycle, i.parents_phone ? 'הורים ' + i.parents_phone : ''];
  if (p.list === 'once') return [i.total ? 'תרם ' + ils(i.total) : '', i.count > 1 ? i.count + ' תרומות' : '', i.last ? 'אחרונה ' + dmyDate(i.last) : ''];
  return [i.amount ? ils(i.amount) + ' לחודש' : '', i.system];
}
function soShown(m) {
  var f = state.so, q = f.q.trim(), d = q.replace(/\D/g, '');
  return state.soPeople.filter(function (p) {
    if (p.list !== f.list || (f.amb && (p.ambassador || '') !== (f.amb === '-' ? '' : f.amb))) return false;
    var s = soState(m[p.client_id]);
    if (f.st && (f.st === '-' ? s : s !== f.st)) return false;
    return !q || q.split(/\s+/).every(function (w) { return p.name.indexOf(w) >= 0; }) || (d.length > 2 && phoneDigits(p.phone || '').indexOf(d) >= 0);
  }).sort(function (a, b) {
    // מי שעוד לא טופל — ראשון, ואחריו מי שממתינים לו, ומי שהסתיים — בסוף
    var w = function (p) { var s = soState(m[p.client_id]); return !s ? 0 : soResult(s)[3] ? 2 : 1; };
    return w(a) - w(b) || (a.sort || 0) - (b.sort || 0) || sortCompare(a.name, b.name);
  });
}
function viewSo() {
  var f = state.so, m = callsMap(), all = state.soPeople.filter(function (p) { return p.list === f.list; });
  var by = {}, ambs = {};
  all.forEach(function (p) { var s = soState(m[p.client_id]); by[s] = (by[s] || 0) + 1; ambs[p.ambassador || ''] = 1; });
  var did = all.length - (by[''] || 0), pct = all.length ? Math.round(did / all.length * 100) : 0;
  var opt = function (v, l, cur) { return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(l) + '</option>'; };
  return '<section class="card list-tools"><div class="seg seg-wide so-seg">' + SO_LISTS.map(function (l) {
      return '<button data-act="so-list" data-v="' + l[0] + '" class="' + (f.list === l[0] ? 'on' : '') + '">' + l[1] + '<small>' + state.soPeople.filter(function (p) { return p.list === l[0]; }).length + '</small></button>';
    }).join('') + '</div>' +
    '<label class="search-box"><input class="inp search" data-inp="so-q" aria-label="חיפוש לפי שם או טלפון" placeholder="חיפוש לפי שם או טלפון" value="' + esc(f.q) + '"><span class="search-ic">' + icon('search') + '</span></label>' +
    '<div class="f2 f2-tight sal-flt"><select class="inp" data-chg="so-st" aria-label="סינון לפי סימון">' + opt('', 'כל הסימונים', f.st) + opt('-', 'טרם סומנו · ' + (by[''] || 0), f.st) +
      SO_RESULTS.filter(function (r) { return by[r[0]]; }).map(function (r) { return opt(r[0], r[1] + ' · ' + by[r[0]], f.st); }).join('') + '</select>' +
      '<select class="inp" data-chg="so-amb" aria-label="סינון לפי שגריר">' + opt('', 'כל השגרירים', f.amb) + Object.keys(ambs).filter(Boolean).sort(sortCompare).map(function (a) { return opt(a, a, f.amb); }).join('') + (ambs[''] ? opt('-', 'ללא שגריר', f.amb) : '') + '</select></div>' +
    '<div class="so-prog">' + bar(pct, pct >= 100 ? 'ok' : '') + '<span>סומנו ' + did + ' מתוך ' + all.length + ' · ' + pct + '%</span></div></section>' +
    '<section class="card" id="so-list">' + soListHTML(m) + '</section>';
}
function soListHTML(m) {
  m = m || callsMap();
  var list = soShown(m), n = state.so.n;
  if (!list.length) return emptyBox('so', state.soPeople.length ? 'אין שם התואם את החיפוש או הסינון' : 'אין עדיין שמות');
  return list.slice(0, n).map(function (p) {
    var c = m[p.client_id] || [], s = soState(c), r = soResult(s), info = soInfo(p).filter(Boolean).join(' · ');
    return '<div class="row so-row' + (r[3] ? ' end-st' : '') + '" data-act="so-open" data-id="' + esc(p.client_id) + '"><div class="main"><b>' + esc(p.name) + pendTag(pendRowKey('hg_so_people', p.client_id)) + '</b>' +
      '<small>' + esc([p.ambassador, info].filter(Boolean).join(' · ')) + '</small></div><div class="end">' +
      (s ? '<span class="badge ' + r[2] + '">' + esc(r[1]) + '</span>' : '<span class="badge">טרם סומן</span>') + (c[0] && c[0].called_on ? '<small>' + dmyDate(c[0].called_on) + '</small>' : '') + '</div></div>';
  }).join('') + (list.length > n ? '<button class="btn ghost block" data-act="so-more">הצג עוד · ' + (list.length - n) + '</button>' : '');
}
function soOpen(id) {
  var p = soPerson(id), i = p.info || {}, c = callsMap()[id] || [], d = p.donor_client_id && donorById(p.donor_client_id), me = (gauthUser() || {}).full_name || '';
  var dl = [['שגריר', p.ambassador], ['טלפון', p.phone], ['מייל', p.email], ['כתובת', p.address], ['מערכת', i.system], ['סכום חודשי', i.amount ? ils(i.amount) : ''], ['קטגוריה', i.category], ['מספר הוראות', i.orders], ['נפתחה', i.opened ? dmyDate(i.opened) : ''],
    ['מצב ההוראה', i.state], ['חיובים שבוצעו', i.charges], ['סך התרומות', i.total ? ils(i.total) : ''], ['מספר תרומות', i.count], ['תרומה ראשונה', i.first ? dmyDate(i.first) : ''], ['תרומה אחרונה', i.last ? dmyDate(i.last) : ''], ['התרומה הגדולה', i.max ? ils(i.max) : ''], ['מחזור', i.cycle], ['טלפון הורים', i.parents_phone], ['הערה', p.note]];
  openModal(p.name,
    '<div class="so-acts"><button class="btn ghost" data-act="so-dial" data-k="tel" data-id="' + esc(id) + '">' + icon('call') + 'חיוג</button><button class="btn ghost" data-act="so-dial" data-k="wa" data-id="' + esc(id) + '">' + icon('whatsapp') + 'וואטסאפ</button>' +
      '<button class="btn ghost" data-act="so-edit" data-id="' + esc(id) + '">' + icon('edit') + 'עריכה</button>' + (d ? '<button class="btn ghost" data-act="card-go" data-id="' + esc(d.client_id) + '">' + icon('cards') + 'הכרטיס</button>' : '') + '</div>' +
    '<h4 class="so-h">שיחה חדשה</h4><div class="f2 f2-tight"><label class="fld"><span>סימון *</span><select class="inp" id="so-res"><option value="">— בחירה —</option>' + SO_RESULTS.map(function (r) { return '<option value="' + esc(r[0]) + '">' + esc(r[1]) + '</option>'; }).join('') + '</select></label>' +
      '<label class="fld"><span>מי התקשר</span><input class="inp" id="so-who" value="' + esc(me) + '"></label>' +
      '<label class="fld"><span>תאריך השיחה</span><input class="inp" type="date" id="so-date" value="' + dayToday() + '"></label><label class="fld"><span>לחזור אליו ב־</span><input class="inp" type="date" id="so-back"></label></div>' +
    '<label class="fld"><span>הערות מהשיחה</span><textarea class="inp" id="so-note" rows="2"></textarea></label>' +
    (c.length ? '<h4 class="so-h">שיחות קודמות · ' + c.length + '</h4>' + c.map(function (x) {
      var r = soResult(x.result);
      return '<div class="row"><div class="main"><b><span class="badge ' + r[2] + '">' + esc(r[1]) + '</span></b><small>' + esc([x.called_on ? dmyDate(x.called_on) : '', x.caller, x.back_on ? 'לחזור ב־' + dmyDate(x.back_on) : ''].filter(Boolean).join(' · ')) + (x.note ? '<br>' + esc(x.note) : '') + '</small></div>' +
        '<button class="btn ghost sm ic so-x" data-act="so-call-del" data-id="' + esc(x.client_id) + '" aria-label="מחיקת השיחה">' + icon('trash') + '</button></div>';
    }).join('') : '') +
    '<h4 class="so-h">פרטים</h4><dl class="sal-dl">' + dl.filter(function (x) { return x[1]; }).map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl>',
    '<button class="btn ghost" data-act="modal-close">סגירה</button><button class="btn" data-act="so-call-save" data-id="' + esc(id) + '" data-ksave>' + icon('save') + 'שמירת השיחה</button>');
}
function soCallSave(id) {
  var r = val('so-res');
  if (!r) { toast('נא לבחור סימון', null, 'warn'); return; }
  return insert('hg_so_calls', { person_client_id: id, called_on: nullable(val('so-date')), caller: nullable(val('so-who')), result: r, back_on: nullable(val('so-back')), note: nullable(val('so-note')) });
}
function soDial(id, k) {
  var p = soPerson(id);
  if (!p.phone || !phoneDigits(p.phone)) { toast(MSG_NO_PHONE, null, 'warn'); return; }
  var a = document.createElement('a'); a.href = k === 'wa' ? phoneWa(p.phone) : phoneTel(p.phone);
  if (k === 'wa') { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  document.body.appendChild(a); a.click(); a.remove();
}
function soForm(id) {
  var p = id ? soPerson(id) : { list: state.so.list }, f = function (i, l, v, t) { return '<label class="fld"><span>' + l + '</span><input class="inp" id="' + i + '"' + (t || '') + ' value="' + esc(v || '') + '"></label>'; };
  openModal(id ? 'עריכת פרטים' : 'שם חדש', f('sp-name', 'שם *', p.name) + '<div class="f2 f2-tight">' + f('sp-phone', 'טלפון', p.phone, ' inputmode="tel" dir="ltr"') + f('sp-mail', 'מייל', p.email, ' dir="ltr"') +
    '<label class="fld"><span>רשימה</span><select class="inp" id="sp-list">' + SO_LISTS.map(function (l) { return '<option value="' + l[0] + '"' + (l[0] === p.list ? ' selected' : '') + '>' + l[1] + '</option>'; }).join('') + '</select></label>' +
    '<label class="fld"><span>שגריר</span>' + selectHTML('sp-amb', lookupLabels(LK_AMBASSADOR), p.ambassador, '— ללא —') + '</label></div>' + f('sp-addr', 'כתובת', p.address) + f('sp-note', 'הערה', p.note),
    '<button class="btn ghost" data-act="modal-close">ביטול</button>' + (id ? '<button class="btn danger" data-act="so-del" data-id="' + esc(id) + '">מחיקה</button>' : '') + '<button class="btn" data-act="so-save" data-id="' + esc(id || '') + '" data-ksave>' + icon('save') + 'שמירה</button>');
}
function soSave(id) {
  var row = { name: val('sp-name'), phone: nullable(val('sp-phone')), email: nullable(val('sp-mail')), list: val('sp-list'), ambassador: nullable(val('sp-amb')), address: nullable(val('sp-addr')), note: nullable(val('sp-note')) };
  if (!row.name) { toast(MSG_NEED_NAME, null, 'warn'); return; }
  return id ? update('hg_so_people', id, row) : insert('hg_so_people', Object.assign(row, { info: {}, donor_client_id: null, sort: 0 }));
}

export { PAGE, soCallSave, soDial, soForm, soListHTML, soOpen, soSave, viewSo };
