// app/screens/salary.js — המשכורות: חודש השכר · ההיעדרויות · הצוות · הסקירה; למנהלים בלבד, וכך גם במסד
// אף סכום מחושב אינו נשמר: הברוטו במצב «אוטומטי», הנטו, הסכום לתשלום והעלות נגזרים מהשורה ומההיעדרויות.
import { esc, openModal, toast } from '../../core/ui.js';
import { bar } from '../../core/chart.js';
import { pendTag } from '../../core/sync.js';
import { dayNoon, dayToday, readNum, sortCompare } from '../../core/util.js';
import { hebDate, hebDayLabel } from '../../core/hebrew.js';
import { LK_ABS_ACT, LK_PAY_TYPE, LK_STAFF_ROLE, LK_TRANSFER, MONTH_SHORT, MSG_NEED_NAME } from '../constants.js';
import { state } from '../state.js';
import { icon } from '../icons.js';
import { $, checked, dmyDate, emptyBox, emptyHint, ils, insert, lookupLabels, monthKeyOf, monthLabel, num, nullable, pendRowKey, selectHTML,
         shiftMonth, sum, update, val } from '../domain.js';

var SECTIONS = { 1: 'אור הגאולה', 2: 'מילגה', 3: 'יגל ישראל' };
var KINDS = [['none', 'ללא חיוב'], ['hours', 'שעות'], ['days', 'ימים'], ['amount', 'סכום קבוע']];
var ACT_DOWN = 'הורדת משכורת', ACT_UP = 'העלאת משכורת';
var MONTH_DAYS = 22; // ימי עבודה בחודש, למי שלא נקבעו לו ימים בשבוע
var r2 = function (v) { return Math.round(v * 100) / 100; };
var has = function (v) { return v !== null && v !== undefined && v !== ''; };
// סכום מדויק — אגורות רק כשיש
function ilsx(v) { var n = r2(num(v)); return n === Math.round(n) ? ils(n) : n.toLocaleString('he-IL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₪'; }

// ── החישוב ──
function staffById(id) { return state.staff.filter(function (p) { return p.client_id === id; })[0] || null; }
function staffSorted() { return state.staff.slice().sort(function (a, b) { return a.section - b.section || sortCompare(a.name, b.name); }); }
// ימים בחודש — מה שנקבע, ובלעדיו לפי הימים בשבוע: ארבעה ומעלה — כפול ארבע ועוד שניים, ופחות — כפול ארבע
function monthDays(p) { var w = num(p.days_week); return num(p.days_month) || (w ? (w >= 4 ? w * 4 + 2 : w * 4) : MONTH_DAYS); }
function hourRate(p) {
  var h = num(p.hours_day), b = has(p.hour_base) ? num(p.hour_base) : has(p.agreed) ? num(p.agreed) : null;
  return h && b !== null ? r2(b / (h * monthDays(p))) : null;
}
function dayValue(p) { var r = hourRate(p); return r === null ? null : r2(r * num(p.hours_day)); }
function absDir(a) { return a.action === ACT_DOWN ? -1 : a.action === ACT_UP ? 1 : 0; }
// ההשפעה על הברוטו, עם סימן; null — חסר סכום
function absAmount(a) { var d = absDir(a); return !d || a.kind === 'none' ? 0 : has(a.amount) ? d * Math.abs(num(a.amount)) : null; }
function absPrice(p, kind, qty) { var v = !p || !has(qty) ? null : kind === 'hours' ? hourRate(p) : kind === 'days' ? dayValue(p) : null; return v === null ? null : r2(num(qty) * v); }
function absFor(staffId, m) { return state.absences.filter(function (a) { return a.staff_client_id === staffId && a.pay_month === m; }); }
function autoGross(r) {
  var list = absFor(r.staff_client_id, r.month), add = 0, miss = 0, down = 0, up = 0;
  list.forEach(function (a) { var v = absAmount(a), d = absDir(a); if (v === null) miss++; else add += v; if (d && a.kind !== 'none') { if (d < 0) down++; else up++; } });
  return { gross: r2(num(r.agreed) + add), miss: miss, detail: [down ? 'פיחות שעות' : '', up ? 'תוספת שעות' : ''].filter(Boolean).join(', ') };
}
function calc(r) {
  var a = r.gross_mode === 'auto' ? autoGross(r) : null, gross = a ? a.gross : num(r.gross);
  var net = has(r.net_override) ? num(r.net_override) : r2(gross + num(r.travel) + num(r.bonus) - num(r.mand));
  return { gross: gross, net: net, pay: has(r.pay_override) ? num(r.pay_override) : r2(net - num(r.opt_ded)), auto: a };
}
function rowsOf(m) {
  return state.payRows.filter(function (r) { return r.month === m; }).sort(function (a, b) { return a.section - b.section || sortCompare(rowName(a), rowName(b)); });
}
function rowName(r) { var p = staffById(r.staff_client_id); return p ? p.name : r.name; }
function monthRow(m) { return state.payMonths.filter(function (x) { return x.client_id === m; })[0] || null; }
function totals(m) {
  var rows = rowsOf(m), E = monthRow(m) || {}, t = { n: rows.length, paidN: 0, paid: 0 };
  ['agreed', 'gross', 'net', 'pay', 'mand', 'bonus'].forEach(function (k) { t[k] = 0; });
  rows.forEach(function (r) {
    var c = calc(r);
    t.agreed += num(r.agreed); t.gross += c.gross; t.net += c.net; t.pay += c.pay; t.mand += num(r.mand); t.bonus += num(r.bonus);
    if (r.paid) { t.paidN++; t.paid += has(r.paid_amount) ? num(r.paid_amount) : c.pay; }
  });
  t.ded = r2(t.mand + num(E.fund) + num(E.inst)); t.cost = r2(t.ded + t.pay); t.left = r2(t.pay - t.paid);
  return t;
}
function payMonthKeys() { return state.payMonths.map(function (x) { return x.client_id; }).sort(); }

// ── חודש השכר ──
function monthNav(act, label, prev, next) {
  return '<div class="monthnav"><button class="btn ghost sm ic" data-act="' + act + '" data-d="-1" aria-label="הקודם"' + (prev ? '' : ' disabled') + '>' + icon('prev') + '</button>' +
    '<b>' + esc(label) + '</b><button class="btn ghost sm ic" data-act="' + act + '" data-d="1" aria-label="הבא"' + (next ? '' : ' disabled') + '>' + icon('next') + '</button></div>';
}
function stat(l, v, cls) { return '<div class="stat' + (cls ? ' ' + cls : '') + '"><span>' + l + '</span><b>' + v + '</b></div>'; }
function payMonthShown() { var k = payMonthKeys(); return state.payMonth && k.indexOf(state.payMonth) >= 0 ? state.payMonth : k[k.length - 1] || ''; }
function viewPayMonth() {
  var keys = payMonthKeys(), m = payMonthShown(), i = keys.indexOf(m);
  var nx = keys.length ? shiftMonth(keys[keys.length - 1], 1) : monthKeyOf(dayToday());
  // בלי צוות אין ממי לפתוח חודש — וכך גם לפני שהנתונים הגיעו מהענן
  var open = !state.staff.length ? '' : '<button class="btn" data-act="pay-open" data-m="' + nx + '">' + icon('plus') + 'פתיחת ' + esc(monthLabel(nx)) + '</button>';
  if (!m) return '<section class="card">' + emptyBox('pay', 'אין עדיין חודשי שכר') + open + '</section>';
  var t = totals(m), E = monthRow(m) || {}, rows = rowsOf(m), sec = 0;
  var h = '<section class="card">' + monthNav('pay-month', monthLabel(m), i > 0, i < keys.length - 1) +
    '<div class="sal-top"><small>עלות החודש</small><b>' + ils(t.cost) + '</b></div>' +
    '<div class="hero-stats stats-3">' + stat('לתשלום', ils(t.pay)) + stat('ניכויים והפרשות', ils(t.ded)) + stat('נותר לשלם', ils(Math.max(0, t.left)), t.left > 0.5 ? 'warn' : 'ok') + '</div>' +
    bar(t.n ? Math.round(t.paidN / t.n * 100) : 0, t.n && t.paidN === t.n ? 'ok' : '') + '<div class="hint">שולמו ' + t.paidN + ' מתוך ' + t.n + '</div></section>';
  var al = rows.map(function (r) {
    var c = calc(r), list = absFor(r.staff_client_id, m).filter(function (a) { return absDir(a) && a.kind !== 'none'; });
    if (r.gross_mode !== 'auto' && list.length) return rowName(r) + ' — ' + list.length + ' היעדרויות לא נקלטו: הברוטו ידני';
    return c.auto && c.auto.miss ? rowName(r) + ' — ' + c.auto.miss + ' היעדרויות בלי סכום' : '';
  }).filter(Boolean);
  if (al.length) h += '<section class="card sal-al">' + al.map(function (x) { return '<div>' + icon('warn') + esc(x) + '</div>'; }).join('') + '</section>';
  h += '<section class="card"><h2>משכורות<span class="cnt">' + rows.length + '</span></h2>' + rows.map(function (r) {
    var c = calc(r), d = r2(c.gross - num(r.agreed)), head = '';
    if (r.section !== sec) { sec = r.section; head = '<div class="list-sub">' + esc(SECTIONS[sec]) + '</div>'; }
    return head + '<div class="sal-row"><button class="sal-ok' + (r.paid ? ' on' : '') + '" data-act="pay-paid" data-id="' + esc(r.client_id) + '" aria-pressed="' + !!r.paid + '" aria-label="שולם">' + icon('check') + '</button>' +
      '<button class="sal-main" data-act="pay-row" data-id="' + esc(r.client_id) + '"><span><b>' + esc(rowName(r)) + pendTag(pendRowKey('hg_pay_rows', r.client_id)) + '</b>' +
        '<small>' + esc([r.pay_type, r.transfer, r.detail || (c.auto && c.auto.detail)].filter(Boolean).join(' · ')) + '</small></span>' +
      '<span class="sal-fig"><b>' + ilsx(c.pay) + '</b>' + (d ? '<small class="' + (d < 0 ? 'down' : 'up') + '">' + (d < 0 ? 'הופחתו ' : 'נוספו ') + ilsx(Math.abs(d)) + '</small>' : '') + '</span></button></div>';
  }).join('') + '</section>';
  h += '<section class="card"><h2>עלויות מעסיק<button class="btn ghost sm ic sp" data-act="pay-emp" aria-label="עריכת עלויות מעסיק">' + icon('edit') + '</button></h2>' +
    '<dl class="sal-dl"><dt>קופות גמל — מעסיק</dt><dd>' + ils(E.fund) + '</dd><dt>תשלומי מוסדות — מעסיק</dt><dd>' + ils(E.inst) + '</dd><dt>ניכויי חובה</dt><dd>' + ils(t.mand) + '</dd>' +
    '<dt>דווח להנהלת החשבונות</dt><dd>' + (E.reported ? 'כן' : 'עוד לא') + '</dd></dl></section>';
  return h + (i === keys.length - 1 ? '<div class="sal-open">' + open + '</div>' : '');
}
// חודש חדש — שורה לכל איש צוות, מהסכומים של היום
function payOpen(m) {
  insert('hg_pay_months', { client_id: m, fund: null, inst: null, reported: false });
  staffSorted().forEach(function (p) {
    insert('hg_pay_rows', { month: m, staff_client_id: p.client_id, name: p.name, section: p.section, agreed: p.agreed, gross: null, gross_mode: 'auto', detail: null, travel: p.travel || null, bonus: null,
      opt_ded: null, opt_detail: null, paid: false, paid_amount: null, mand: null, pay_type: p.pay_type, transfer: p.transfer });
  });
  state.payMonth = m;
}
function rowById(id) { return state.payRows.filter(function (r) { return r.client_id === id; })[0]; }
function payPaid(id) { var r = rowById(id); return update('hg_pay_rows', id, { paid: !r.paid }); }
function amtFld(id, label, v) { return '<label class="fld"><span>' + label + '</span><input class="inp" data-amt id="' + id + '" inputmode="decimal" value="' + (has(v) ? esc(num(v)) : '') + '"></label>'; }
function txtFld(id, label, v) { return '<label class="fld"><span>' + label + '</span><input class="inp" id="' + id + '" value="' + esc(v || '') + '"></label>'; }
function amtVal(id) { var e = $('#' + id); return e && String(e.value).trim() ? readNum(e, 0) : null; }
function foot(act, id, del) {
  return '<button class="btn ghost" data-act="modal-close">ביטול</button>' + (del ? '<button class="btn danger" data-act="' + del + '" data-id="' + esc(id) + '">מחיקה</button>' : '') +
    '<button class="btn" data-act="' + act + '" data-id="' + esc(id || '') + '" data-ksave>' + icon('save') + 'שמירה</button>';
}
function formPayRow(id) {
  var r = rowById(id), c = calc(r), auto = r.gross_mode === 'auto';
  openModal(rowName(r) + ' — ' + monthLabel(r.month),
    '<div class="f2 f2-tight">' + amtFld('pr-agreed', 'סכום מוסכם', r.agreed) + amtFld('pr-gross', 'ברוטו בפועל', c.gross) + '</div>' +
    '<label class="fld chk"><input type="checkbox" id="pr-auto"' + (auto ? ' checked' : '') + '><span>ברוטו אוטומטי — הסכום המוסכם וההיעדרויות של החודש</span></label>' +
    txtFld('pr-detail', 'פירוט', r.detail) +
    '<div class="f2 f2-tight">' + amtFld('pr-travel', 'דמי נסיעות', r.travel) + amtFld('pr-bonus', 'בונוס / הבראה', r.bonus) + amtFld('pr-mand', 'ניכויי חובה', r.mand) + amtFld('pr-opt', 'ניכויי רשות', r.opt_ded) + '</div>' +
    txtFld('pr-optd', 'פירוט ניכויי הרשות', r.opt_detail) +
    '<div class="f2 f2-tight"><label class="fld"><span>סוג משכורת</span>' + selectHTML('pr-type', lookupLabels(LK_PAY_TYPE), r.pay_type, '— ללא —') + '</label>' +
      '<label class="fld"><span>אמצעי העברה</span>' + selectHTML('pr-tr', lookupLabels(LK_TRANSFER), r.transfer, '— ללא —') + '</label></div>' +
    '<dl class="sal-dl"><dt>נטו</dt><dd>' + ilsx(c.net) + '</dd><dt>לתשלום</dt><dd>' + ilsx(c.pay) + '</dd></dl>',
    foot('pay-row-save', id, 'pay-row-del'));
}
function savePayRow(id) {
  var auto = checked('pr-auto'), r = rowById(id), n = { agreed: amtVal('pr-agreed'), gross: auto ? null : amtVal('pr-gross'), travel: amtVal('pr-travel'), bonus: amtVal('pr-bonus'), mand: amtVal('pr-mand') };
  // נטו שנקבע ביד נשאר כל עוד לא השתנה אף סכום שהוא נגזר ממנו
  var same = auto === (r.gross_mode === 'auto') && Object.keys(n).every(function (k) { return k === 'gross' && auto ? true : num(n[k]) === num(r[k]); });
  return update('hg_pay_rows', id, { agreed: amtVal('pr-agreed'), gross_mode: auto ? 'auto' : 'manual', gross: auto ? null : amtVal('pr-gross'), detail: nullable(val('pr-detail')), travel: amtVal('pr-travel'),
    bonus: amtVal('pr-bonus'), mand: amtVal('pr-mand'), opt_ded: amtVal('pr-opt'), opt_detail: nullable(val('pr-optd')), pay_type: nullable(val('pr-type')), transfer: nullable(val('pr-tr')), net_override: same ? r.net_override : null, pay_override: same && num(amtVal('pr-opt')) === num(r.opt_ded) ? r.pay_override : null });
}
function formPayEmp() {
  var m = payMonthShown(), E = monthRow(m) || {};
  openModal('עלויות מעסיק — ' + monthLabel(m), amtFld('pe-fund', 'קופות גמל — מעסיק', E.fund) + amtFld('pe-inst', 'תשלומי מוסדות — מעסיק', E.inst) +
    '<label class="fld chk"><input type="checkbox" id="pe-rep"' + (E.reported ? ' checked' : '') + '><span>דווח להנהלת החשבונות</span></label>', foot('pay-emp-save', m));
}
function savePayEmp(m) { return update('hg_pay_months', m, { fund: amtVal('pe-fund'), inst: amtVal('pe-inst'), reported: checked('pe-rep') }); }

// ── ההיעדרויות ──
function hebShort(iso) { var h = hebDate(dayNoon(iso)); return h.ok ? hebDayLabel(h.day) + ' ' + h.monthName : ''; }
function absQty(a) {
  var q = num(a.qty), d = a.kind === 'days';
  return a.kind !== 'hours' && !d ? '' : q === 1 ? (d ? 'יום אחד' : 'שעה אחת') : q + (d ? ' ימים' : ' שעות');
}
function absWho(a) { var p = staffById(a.staff_client_id); return p ? p.name : a.name || '—'; }
function viewAbsences() {
  var f = state.absF, months = {};
  state.absences.forEach(function (a) { if (a.pay_month) months[a.pay_month] = 1; });
  var list = state.absences.filter(function (a) { return (!f.who || a.staff_client_id === f.who) && (!f.m || a.pay_month === f.m); })
    .sort(function (a, b) { var x = a.adate || (a.pay_month || ''), y = b.adate || (b.pay_month || ''); return x < y ? 1 : x > y ? -1 : 0; });
  var tot = sum(list, function (a) { return absAmount(a) || 0; });
  var h = '<section class="card"><div class="f2 f2-tight sal-flt"><select class="inp" data-chg="abs-who" aria-label="איש צוות"><option value="">כל הצוות</option>' + staffSorted().map(function (p) {
      return '<option value="' + esc(p.client_id) + '"' + (f.who === p.client_id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' +
    '<select class="inp" data-chg="abs-m" aria-label="חודש שכר"><option value="">כל החודשים</option>' + Object.keys(months).sort().reverse().map(function (m) {
      return '<option value="' + m + '"' + (f.m === m ? ' selected' : '') + '>' + esc(monthLabel(m)) + '</option>'; }).join('') + '</select></div>' +
    '<div class="hero-stats">' + stat('רישומים', list.length) + stat('השפעה על השכר', (tot < 0 ? '−' : '') + ils(Math.abs(tot))) + '</div></section>';
  return h + '<section class="card"><h2>היעדרויות<span class="cnt">' + list.length + '</span></h2>' + (list.length ? list.map(function (a) {
    var v = absAmount(a), d = absDir(a);
    return '<div class="row" data-act="abs-edit" data-id="' + esc(a.client_id) + '"><div class="main"><b>' + esc(absWho(a)) + pendTag(pendRowKey('hg_absences', a.client_id)) + '</b><small>' +
      esc([a.adate ? dmyDate(a.adate) + ' · ' + hebShort(a.adate) : a.heb_date, a.reason].filter(Boolean).join(' · ')) + '</small></div>' +
      '<div class="end"><span class="badge ' + (d < 0 ? 'bad' : d > 0 ? 'ok' : 'warn') + '">' + esc(a.action) + '</span><small>' +
      esc([absQty(a), v === null ? 'חסר סכום' : v ? ilsx(Math.abs(v)) : '', a.approved ? 'מאושרת' : ''].filter(Boolean).join(' · ')) + '</small></div></div>';
  }).join('') : emptyBox('absence', 'אין עדיין היעדרויות')) + '</section>';
}
function formAbs(id) {
  var a = state.absences.filter(function (x) { return x.client_id === id; })[0] || null, k = a ? a.kind : 'hours';
  openModal(a ? 'עריכת היעדרות' : 'היעדרות חדשה',
    '<label class="fld"><span>איש צוות *</span><select class="inp" id="ab-who"><option value="">— בחירה —</option>' + staffSorted().map(function (p) {
      return '<option value="' + esc(p.client_id) + '"' + (a && a.staff_client_id === p.client_id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></label>' +
    '<div class="f2 f2-tight"><label class="fld"><span>תאריך</span><input class="inp" type="date" id="ab-date" value="' + esc(a ? a.adate || '' : dayToday()) + '"></label>' +
      '<label class="fld"><span>חודש השכר *</span><input class="inp" type="month" id="ab-m" value="' + esc(a ? a.pay_month || '' : monthKeyOf(dayToday())) + '"></label></div>' +
    '<label class="fld"><span>סיבה</span><input class="inp" id="ab-why" value="' + esc(a ? a.reason || '' : '') + '"></label>' +
    '<div class="f2 f2-tight"><label class="fld"><span>פעולה</span>' + selectHTML('ab-act', lookupLabels(LK_ABS_ACT), a ? a.action : ACT_DOWN, '') + '</label>' +
      '<label class="fld"><span>חיוב לפי</span><select class="inp" id="ab-kind">' + KINDS.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === k ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>' +
      '<label class="fld"><span>כמות (שעות / ימים)</span><input class="inp" id="ab-qty" inputmode="decimal" value="' + (a && has(a.qty) ? num(a.qty) : '') + '"></label>' + amtFld('ab-amt', 'סכום', a && a.amount) + '</div>' +
    '<div class="hint">בשעות ובימים הסכום מחושב מערך השעה של איש הצוות, ובלעדיו — מהשדה.</div>' +
    '<label class="fld chk"><input type="checkbox" id="ab-ok"' + (a && a.approved ? ' checked' : '') + '><span>היעדרות מאושרת</span></label>', foot('abs-save', id, a ? 'abs-del' : ''));
}
function saveAbs(id) {
  var who = val('ab-who'), p = staffById(who), m = val('ab-m') || val('ab-date').slice(0, 7), kind = val('ab-kind'), q = val('ab-qty') ? num(val('ab-qty')) : null;
  if (!p) { toast('נא לבחור איש צוות', null, 'warn'); return; }
  if (!m) { toast('נא לבחור חודש שכר', null, 'warn'); return; }
  var price = absPrice(p, kind, q);
  var row = { staff_client_id: who, name: p.name, adate: nullable(val('ab-date')), reason: nullable(val('ab-why')), approved: checked('ab-ok'), action: val('ab-act'), kind: kind, pay_month: m,
    qty: kind === 'hours' || kind === 'days' ? q : null, amount: kind === 'none' ? null : price !== null ? price : amtVal('ab-amt'), rate_used: price !== null ? hourRate(p) : null, hours_used: price !== null && kind === 'days' ? p.hours_day : null };
  if (row.adate) row.heb_date = hebShort(row.adate);
  return id ? update('hg_absences', id, row) : insert('hg_absences', row);
}

// ── הצוות ──
function viewStaff() {
  var list = staffSorted(), sec = 0;
  return '<section class="card"><div class="hero-stats">' + stat('אנשי צוות', list.length) + stat('סכום מוסכם לחודש', ils(sum(list, function (p) { return num(p.agreed); }))) + '</div></section>' +
    '<section class="card"><h2>הצוות<span class="cnt">' + list.length + '</span></h2>' + (list.length ? list.map(function (p) {
      var head = '', hr = hourRate(p);
      if (p.section !== sec) { sec = p.section; head = '<div class="list-sub">' + esc(SECTIONS[sec]) + '</div>'; }
      return head + '<div class="row" data-act="staff-edit" data-id="' + esc(p.client_id) + '"><div class="main"><b>' + esc(p.name) + pendTag(pendRowKey('hg_staff', p.client_id)) + '</b><small>' + esc([p.role, p.pay_type, p.transfer].filter(Boolean).join(' · ')) + '</small></div>' +
        '<div class="end"><b>' + ils(p.agreed) + '</b><small>' + (hr === null ? '' : ilsx(hr) + ' לשעה') + '</small></div></div>';
    }).join('') : emptyBox('user', 'אין עדיין אנשי צוות')) + '</section>';
}
function formStaff(id) {
  var p = staffById(id), v = p || { section: 3 };
  var n = function (i, l, x) { return '<label class="fld"><span>' + l + '</span><input class="inp" id="' + i + '" inputmode="decimal" value="' + (has(x) ? num(x) : '') + '"></label>'; };
  openModal(p ? 'עריכת איש צוות' : 'איש צוות חדש', txtFld('sf-name', 'שם *', v.name) +
    '<div class="f2 f2-tight"><label class="fld"><span>תפקיד</span>' + selectHTML('sf-role', lookupLabels(LK_STAFF_ROLE), v.role, '— ללא —') + '</label>' +
    '<label class="fld"><span>קבוצה</span><select class="inp" id="sf-sec">' + [1, 2, 3].map(function (s) { return '<option value="' + s + '"' + (s === v.section ? ' selected' : '') + '>' + SECTIONS[s] + '</option>'; }).join('') + '</select></label>' +
    amtFld('sf-agreed', 'סכום מוסכם (ברוטו)', v.agreed) + amtFld('sf-travel', 'דמי נסיעות', v.travel) +
    '<label class="fld"><span>סוג משכורת</span>' + selectHTML('sf-type', lookupLabels(LK_PAY_TYPE), v.pay_type, '— ללא —') + '</label><label class="fld"><span>אמצעי העברה</span>' + selectHTML('sf-tr', lookupLabels(LK_TRANSFER), v.transfer, '— ללא —') + '</label>' +
    n('sf-week', 'ימים בשבוע', v.days_week) + n('sf-month', 'ימי עבודה בחודש', v.days_month) + n('sf-hours', 'שעות ביום', v.hours_day) + amtFld('sf-base', 'סכום לפי שעות', v.hour_base) + '</div>' +
    (p && hourRate(p) !== null ? '<div class="hint">ערך שעה ' + ilsx(hourRate(p)) + ' · ערך יום ' + ilsx(dayValue(p)) + '</div>' : ''), foot('staff-save', id, p ? 'staff-del' : ''));
}
function saveStaff(id) {
  var nn = function (i) { return val(i) ? num(val(i)) : null; }, row = { name: val('sf-name'), role: nullable(val('sf-role')), section: +val('sf-sec'), agreed: amtVal('sf-agreed'), travel: amtVal('sf-travel'), pay_type: nullable(val('sf-type')),
    transfer: nullable(val('sf-tr')), days_week: nn('sf-week'), days_month: nn('sf-month'), hours_day: nn('sf-hours'), hour_base: amtVal('sf-base') };
  if (!row.name) { toast(MSG_NEED_NAME, null, 'warn'); return; }
  return id ? update('hg_staff', id, row) : insert('hg_staff', row);
}

// ── הסקירה ──
function viewPayOver() {
  var all = payMonthKeys(), ys = all.map(function (k) { return k.slice(0, 4); }).filter(function (y, i, a) { return a.indexOf(y) === i; });
  if (!all.length) return '<section class="card">' + emptyBox('stats', 'אין עדיין חודשי שכר') + '</section>';
  var y = ys.indexOf(state.payYear) >= 0 ? state.payYear : ys[ys.length - 1], yi = ys.indexOf(y);
  var T = all.filter(function (k) { return k.slice(0, 4) === y; }).map(function (k) { return { k: k, t: totals(k) }; }), max = Math.max.apply(null, T.map(function (x) { return x.t.cost; })) || 1;
  var cost = sum(T, function (x) { return x.t.cost; }), who = staffById(state.payWho);
  var h = '<section class="card">' + monthNav('pay-year', y, yi > 0, yi < ys.length - 1) + '<div class="hero-stats stats-3">' + stat('עלות השנה', ils(cost)) + stat('ממוצע לחודש', ils(cost / T.length)) + stat('לתשלום', ils(sum(T, function (x) { return x.t.pay; }))) + '</div>' +
    '<div class="sal-ch">' + T.map(function (x) {
      return '<button data-act="pay-go" data-m="' + x.k + '" title="' + esc(monthLabel(x.k) + ' — ' + ils(x.t.cost)) + '"><small>' + Math.round(x.t.cost / 1000) + 'K</small><i style="height:' + Math.round(x.t.ded / max * 130) + 'px" class="d"></i><i style="height:' + Math.round(x.t.pay / max * 130) + 'px"></i><span>' + MONTH_SHORT[+x.k.slice(5) - 1] + '</span></button>';
    }).join('') + '</div><div class="sal-lg"><span><i></i>משכורות לתשלום</span><span><i class="d"></i>ניכויים והפרשות</span></div></section>';
  h += '<section class="card"><h2>היסטוריה לאיש צוות</h2><select class="inp" data-chg="pay-who" aria-label="איש צוות"><option value="">— בחירה —</option>' + staffSorted().map(function (p) {
    return '<option value="' + esc(p.client_id) + '"' + (who && who.client_id === p.client_id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' +
    (!who ? '' : T.slice().reverse().map(function (x) {
      var r = rowsOf(x.k).filter(function (z) { return z.staff_client_id === who.client_id; })[0]; if (!r) return '';
      var c = calc(r);
      return '<div class="row" data-act="pay-row" data-id="' + esc(r.client_id) + '"><div class="main"><b>' + esc(monthLabel(x.k)) + '</b><small>' + esc(['ברוטו ' + ilsx(c.gross), r.detail || (c.auto && c.auto.detail)].filter(Boolean).join(' · ')) + '</small></div><div class="end"><b>' + ilsx(c.pay) + '</b></div></div>';
    }).join('') || emptyHint('אין עדיין משכורות בשנה זו')) + '</section>';
  return h;
}

export { formAbs, formPayEmp, formPayRow, formStaff, payMonthKeys, payMonthShown, payOpen, payPaid, saveAbs, savePayEmp, savePayRow, saveStaff, viewAbsences, viewPayMonth, viewPayOver, viewStaff };
