// app/constants.js — הנתונים: שמות הטבלאות, הרשימות, המחרוזות והקבועים
import { appConfigure } from '../core/util.js';

// ── מסירת התצורה ──
// כאן הנתונים שהליבה קוראת, והחיווט — ב-main.js; הקובץ הזה נטען ראשון, לפני כל קריאה לליבה.
// העידן עולה בשינוי צורת רשומה או מפתחה, ושינוי שם טבלה הוא שינוי כזה — המראה ממופתחת בשם.
// עותק בעידן ישן אינו נדחף — הממתין בו נרשם ביומן, והוא נזרק ונמשך מלא.
var DATA_ERA = 1;

appConfigure({ DATA_ERA: DATA_ERA });

var SUPABASE_URL = self.APP.supabase.url;

var SUPABASE_ANON_KEY = self.APP.supabase.key;

// ── הרשימות — hg_lookups ──
// הרשימה עצמה בטבלה וניתנת לעריכה ולגרירה; dflt — נקודת פתיחה להתקנה טרייה בלבד, והזריעה בפעולת המשתמש הראשונה.
var LK_SECTION = 'section';
var LK_PTYPE = 'ptype';
var LK_AFFIL = 'affiliation';
var LK_AMBASSADOR = 'ambassador';
var LK_DOMAIN = 'domain';
var LK_STAFF_ROLE = 'staff_role';
var LK_PAY_TYPE = 'pay_type';
var LK_TRANSFER = 'transfer';
var LK_ABS_ACT = 'absence_action';

var LISTS = [
  // הקטגוריות — הדשבורד וחלונות היומן מחולקים לפיהן, והתכנית — לפי השגרירים
  { kind: LK_SECTION, title: 'קטגוריות', one: 'קטגוריה',
    dflt: ['הוראות קבע', 'תרומות', 'מגביות', 'הקדשות', 'פלעדזש'] },
  { kind: LK_PTYPE, title: 'סוגי התחייבויות', one: 'סוג', dflt: [] },
  { kind: LK_AFFIL, title: 'שייכויות', one: 'שייכות', dflt: [] },
  { kind: LK_AMBASSADOR, title: 'שגרירים', one: 'שגריר', dflt: [] },
  { kind: LK_DOMAIN, title: 'תחומי משימות', one: 'תחום', dflt: ['כספים', 'שימור תורמים', 'תשתיות'] },
  // המשכורות — pay: בהגדרות, בחלק משלהן
  { kind: LK_STAFF_ROLE, title: 'תפקידים', one: 'תפקיד', dflt: [], pay: true },
  { kind: LK_PAY_TYPE, title: 'סוגי משכורת', one: 'סוג', dflt: ['תלוש', 'מילגה', 'מזומן', 'הסדר'], pay: true },
  { kind: LK_TRANSFER, title: 'אמצעי העברה', one: 'אמצעי', dflt: ['צ׳ק', 'העברה בנקאית', 'מזומן', 'הסדר', 'אחר'], pay: true },
  { kind: LK_ABS_ACT, title: 'פעולות בהיעדרות', one: 'פעולה', dflt: ['הורדת משכורת', 'העלאת משכורת', 'אזהרה', 'שיחה', 'רישום'], pay: true }
];

// ── המשימות ──

var STAGES = [
  { id: 'בעבודה', cls: 'run' },
  { id: 'הושלם', cls: 'done' },
  { id: 'לא רלוונטי', cls: 'off' }
];

// ── התכנית ──
var PLAN_KINDS = ['גבייה', 'התרמה'];

// ── ההלוואות ──
// בסדר הטיפול — מה שמחכה לפעולה ראשון, ומה שנמסר בסוף; זה גם סדר המיון לפי סטטוס.

// ── הפתקים — צבעי הרקע ──
var NOTE_COLORS = ['sand', 'terra', 'sage', 'sky', 'rose', 'plum'];


// ── החלקים ──
// המסך הראשי בוחר בין החלקים, ולכל חלק — שורת ניווט משלו; admin — למנהלים בלבד.
// app — אפליקציה אחרת של הישיבה: במחשב — הכתובת שלה, ובאפליקציה המותקנת — האפליקציה עצמה, ובלעדיה הכתובת.
var AREAS = [
  { id: 'gius', ic: 'gius', label: 'גיוס', first: 'dash' },
  { id: 'pay', ic: 'pay', label: 'משכורות', first: 'sal', admin: true },
  { id: 'schar', ic: 'schar', label: 'שכר לימוד', app: 'schar-limud', pkg: 'com.schar.limud' },
  { id: 'ruchanit', ic: 'ruchanit', label: 'הנהלה רוחנית', app: 'hanhala-ruchanit', pkg: 'com.hanhala.ruchanit' }
];

// ── הניווט ──
// ארבעה ראשיים ו«עוד» — והמשניים בלוח שנפתח מלמטה. ic — שם אייקון מהסט שב-app/icons.js.
var TABS = [
  { id: 'dash', ic: 'dash', label: 'דשבורד' },
  { id: 'cards', ic: 'cards', label: 'כרטיסים', title: 'כרטיסים ותשלומים' },
  { id: 'plan', ic: 'plan', label: 'תכנית' },
  { id: 'tasks', ic: 'tasks', label: 'משימות' }
];

var MORE = [
  { id: 'parnas', ic: 'cert', label: 'פרנס היום' },
  { id: 'so', ic: 'so', label: 'הו״ק' },
  { id: 'journal', ic: 'journal', label: 'יומן', title: 'יומן עבודה' },
  { id: 'notes', ic: 'notes', label: 'פתקים' },
  { id: 'screen', ic: 'screen', label: 'מסך', title: 'מסך התצוגה' },
  { id: 'settings', ic: 'settings', label: 'הגדרות' }
];

// המסכים שמחוץ לחלק הגיוס — הראשי, והמשכורות
var HOME = { id: 'home', ic: 'home', label: 'ראשי', title: 'הנהלה גשמית' };
var PAY_TABS = [
  { id: 'sal', ic: 'pay', label: 'חודש שכר' },
  { id: 'abs', ic: 'absence', label: 'היעדרויות' },
  { id: 'staff', ic: 'staff', label: 'הצוות' },
  { id: 'over', ic: 'stats', label: 'סקירה' }
];
// הו״ק — הרשימות, והסימונים: [הערך שנשמר, השם במסך, הגוון, הטיפול הסתיים]
var SO_LISTS = [['so', 'הוראות קבע'], ['once', 'חד־פעמיים'], ['alumni', 'בוגרים'], ['parents', 'הורים']];
var SO_RESULTS = [
  ['פעילה', 'פעילה', 'ok', true], ['טופל: פעיל באור הגאולה', 'פעיל באור הגאולה', 'ok', true], ['הקים הו"ק באור הגאולה', 'הקים הו״ק באור הגאולה', 'ok', true],
  ['תרומה חד פעמית', 'תרומה חד־פעמית', 'ok', true], ['ימשיך לתרום חד פעמי', 'ימשיך חד־פעמי', 'ok', true], ['נשלח קישור לתרומה', 'נשלח קישור', 'gold', false],
  ['לחזור אליו מאוחר יותר - ראה בהערות', 'לחזור אליו', 'warn', false], ['לא ענה – לנסות שוב', 'לא ענה', 'warn', false], ['תקלה טכנית - ראה בהערות', 'תקלה טכנית', 'warn', false],
  ['טופל: סירב לחידוש', 'סירב לחידוש', 'bad', true], ['לא מעוניין', 'לא מעוניין', 'bad', true], ['טופל: שותפות הורים, לא מעוניין להקמת הו"ק', 'שותפות הורים בלבד', '', true], ['לא לפנות', 'לא לפנות', '', true], ['הערה', 'הערה', '', false]
];

// ── הודעות פר-אפליקציה ──
// החודש הראשון של האפליקציה — הגרפים מתחילים בו, ומה שלפניו אינו נתון של הדשבורד.
var APP_FIRST_MONTH = '2026-01';
var MSG_NEED_NAME = 'נא למלא שם';
var MSG_PICK_DATE = 'בוחרים תאריך — עברי או לועזי';
// הטלפון בכרטיס — חיוג ו-וואטסאפ מהפס, והקידומת והמספר בטופס
var MSG_NO_PHONE = 'אין מספר טלפון בכרטיס';
var MSG_PHONE_PRE = 'חסרה קידומת לטלפון';
var MSG_PHONE_NUM = 'חסר מספר הטלפון אחרי הקידומת';
var MSG_PHONE_IL = 'מספר ישראלי — 9 או 10 ספרות עם הקידומת';
// סוג ההלוואה — לפי ההחזר: בתשלומים (תשלום חודשי — צ׳ק, העברה או מלגה; ההחזר — הוצאה של התקציב) או לטווח ארוך (מועד החזר אחד, ונספר במדד החוב); בלי סוג — «לא מסווג».
// שמות החודשים המקוצרים — בתוויות הגרפים (הדשבורד וההלוואות).
var MONTH_SHORT = ['ינו׳', 'פבר׳', 'מרץ', 'אפר׳', 'מאי', 'יוני', 'יולי', 'אוג׳', 'ספט׳', 'אוק׳', 'נוב׳', 'דצמ׳'];
var LOAN_KINDS = { checks: 'החזר בתשלומים', long: 'החזר לטווח ארוך' };
var MSG_CK_COUNT = 'נא להזין את מספר התשלומים';
var MSG_CK_AMT = 'נא להזין סכום לכל תשלום';
var MSG_CK_FIRST = 'נא לבחור את חודש התשלום הראשון';
var MSG_LOAN_KIND = 'נא לבחור את סוג ההחזר';
var MSG_CK_SUM_PRE = 'סך התשלומים פחות מסכום ההלוואה: ';
var MSG_NEED_TITLE = 'נא למלא כותרת';
// מסך המשימות — החלקים של «בעבודה», בסדרם, והשאלות שבעיגול
var TASK_SECTIONS = [['soon', 'החודש הקרוב'], ['late', 'באיחור'], ['none', 'ללא תאריך'], ['later', 'מאוחר יותר']];
var TASK_SOON_DAYS = 30;
var MSG_TASK_DONE_PRE = 'להעביר את «';
var MSG_TASK_DONE_POST = '» להושלמה?';
var MSG_TASK_DONE_ACT = 'הושלמה';
var MSG_TASK_BACK_PRE = 'להחזיר את «';
var MSG_TASK_BACK_POST = '» לעבודה?';
var MSG_TASK_BACK_ACT = 'חזרה לעבודה';
var MSG_TASK_NEXT = 'המשימה החוזרת נקבעה ל-';
var MSG_NEED_VALUE = 'נא להזין ערך';
var MSG_VALUE_EXISTS = 'הערך כבר קיים ברשימה';
var MSG_PICK_DONOR = 'נא לבחור כרטיס';
var MSG_PICK_TYPE = 'נא לבחור סוג';
var MSG_PICK_AMB = 'נא לבחור שגריר';
var MSG_PICK_SEC = 'נא לבחור קטגוריה';
var MSG_PLEDGE_NO_AMB = 'להתחייבות אין שגריר — יש לבחור אותו בעריכת ההתחייבות';
var MSG_AMOUNT_POSITIVE = 'נא להזין סכום גדול מאפס';
// האמצעי שפותח את הפעימות — שורה ברשימת האמצעים, והתשלום עצמו מסווג לפי installments ולא לפי התווית.
var METHOD_SO = 'הו״ק';
var METHOD_DEBIT = 'הרשאה לחיוב חשבון'; // הוראת קבע בבנק — כל מה שחל על הו״ק חל עליה
function isSoMethod(m) { return m === METHOD_SO || m === METHOD_DEBIT; }
var MSG_NEED_DATE = 'נא לבחור תאריך';
var MSG_DONOR_CREATED = 'הכרטיס נוצר';
var DONOR_NEW_LABEL = '＋ כרטיס חדש';
var DONOR_NO_PHONE = 'ללא טלפון';
var MSG_DELETE_ACT = 'מחיקה';
var MSG_REMOVE_ACT = 'הסרה';
var MSG_DEL_DONOR = 'למחוק את הכרטיס? ההתחייבויות, התשלומים ושורות התכנית שלו יימחקו איתו.';
var MSG_DEL_PLEDGE = 'למחוק את ההתחייבות? התשלומים שלה יימחקו איתה.';
var MSG_DEL_PAY = 'למחוק את התשלום?';
var MSG_DEL_PLAN = 'למחוק את השורה מהתכנית?';
var MSG_DEL_TASK = 'למחוק את המשימה?';
var MSG_DEL_NOTE = 'למחוק את הפתק?';
var MSG_DEL_DED = 'למחוק את ההקדשה?';
var MSG_DEL_LOOKUP = 'להסיר את הערך מהרשימה? רשומות שכבר משתמשות בו יישארו כמות שהן.';

// ── עמידות אחסון מקומי ──
var KV_TABLE = 'hg_settings';

// ── PUSH_CFG ──
// הסדר שומר על המפתח הזר — כרטיסים לפני התחייבויות ושורות תכנית, התחייבויות לפני תשלומים, והלוואות לפני תנועותיהן;
var PUSH_TABLES = ['hg_donors', 'hg_dates', 'hg_pledges', 'hg_txns', 'hg_plan_items', 'hg_tasks',
                   'hg_notes', KV_TABLE, 'hg_lookups', 'hg_journal', 'hg_screen',
                   'hg_so_people', 'hg_so_calls', 'hg_parnas', 'hg_certs', 'hg_staff', 'hg_pay_months', 'hg_pay_rows', 'hg_absences'];

// אין כאן סדר תצוגה — המיון של כל רשומה בפונקציה אחת בתחום.
var TABLES = [
  { t: 'hg_donors',       key: 'client_id', soft: true },
  { t: 'hg_dates',        key: 'client_id', soft: true },
  { t: 'hg_pledges',      key: 'client_id', soft: true },
  { t: 'hg_txns',         key: 'client_id', soft: true },
  { t: 'hg_plan_items',   key: 'client_id', soft: true },
  { t: 'hg_tasks',        key: 'client_id', soft: true },
  { t: 'hg_notes',        key: 'client_id', soft: true },
  { t: KV_TABLE,         key: 'key',       soft: false },
  { t: 'hg_lookups',      key: 'client_id', soft: true },
  { t: 'hg_journal',      key: 'client_id', soft: true },
  { t: 'hg_screen',       key: 'client_id', soft: true },
  { t: 'hg_so_people',    key: 'client_id', soft: true },
  { t: 'hg_so_calls',     key: 'client_id', soft: true },
  { t: 'hg_parnas',       key: 'client_id', soft: true },
  { t: 'hg_certs',        key: 'client_id', soft: true },
  // admin — נקראות רק למנהל, כמו במסד
  { t: 'hg_staff', key: 'client_id', soft: true, admin: true },
  { t: 'hg_pay_months', key: 'client_id', soft: true, admin: true },
  { t: 'hg_pay_rows', key: 'client_id', soft: true, admin: true },
  { t: 'hg_absences', key: 'client_id', soft: true, admin: true }
];

var EPS = 0.005;


// כותרות החלונות והודעות השמירה — מחרוזת למשתמש היא קבוע.
var TTL_MORE = 'עוד';
var TTL_EDIT_PRE = 'עריכת ';
var TTL_ADD_PRE = 'הוספת ';
var TTL_GOAL_YEAR = 'יעד שנתי';
var TTL_GOAL_DEFAULT = 'יעד חודשי קבוע';
var TTL_GOAL_BONUS = 'יעד בונוס';
var TTL_DONOR_EDIT = 'עריכת כרטיס';
var TTL_DONOR_NEW = 'כרטיס חדש';
var TTL_PLEDGE_EDIT = 'עריכת התחייבות — ';
var TTL_PLEDGE_NEW = 'התחייבות — ';
var TTL_PLAN_EDIT = 'עריכת שורה';
var TTL_PLAN_NEW = 'שורה חדשה — ';
var TTL_TASK_EDIT = 'עריכת משימה';
var TTL_TASK_NEW = 'משימה חדשה';
var MSG_SAVE_ACT = 'שמירה';
var MSG_DELETED = 'נמחק';
var MSG_SAVED_OK = 'נשמר';
var MSG_TASK_SAVED = 'המשימה נשמרה';
var MSG_REMOVED = 'הוסר';
var MSG_GOAL_DEFAULT_SAVED = 'היעד הקבוע נשמר';
var MSG_GOAL_BONUS_SAVED = 'יעד הבונוס נשמר';

// אמצעי שאינו תשלום ישיר — קבועים, מתחת לאמצעים שבהגדרות: [השם, האייקון]
var PAY_OTHER = [['תרומה', 'heart'], ['קיזוז', 'coins'], ['ספק חיצוני', 'building'], ['משלם חיצוני', 'user'], ['מלווה חיצוני', 'loans']];
export { LK_ABS_ACT, LK_PAY_TYPE, LK_STAFF_ROLE, LK_TRANSFER, SO_LISTS, SO_RESULTS, AREAS, HOME, PAY_TABS, PAY_OTHER, TASK_SECTIONS, TASK_SOON_DAYS, MSG_TASK_DONE_PRE, MSG_TASK_DONE_POST, MSG_TASK_DONE_ACT, MSG_TASK_BACK_PRE, MSG_TASK_BACK_POST, MSG_TASK_BACK_ACT, MSG_TASK_NEXT, DONOR_NEW_LABEL, DONOR_NO_PHONE, EPS, KV_TABLE, LISTS, LK_AFFIL, LK_AMBASSADOR,
         LK_DOMAIN, LK_PTYPE, LK_SECTION, MORE,
         METHOD_SO, METHOD_DEBIT, isSoMethod, MSG_AMOUNT_POSITIVE, MSG_DELETE_ACT, MSG_REMOVE_ACT, MSG_DEL_DONOR,
         MSG_DEL_LOOKUP, MSG_DEL_NOTE, MSG_DEL_DED, MSG_DEL_PAY, MSG_DEL_PLAN, MSG_DEL_PLEDGE,
         MSG_DEL_TASK, MSG_DONOR_CREATED, MSG_NEED_DATE,
         APP_FIRST_MONTH, MSG_PICK_DATE, MSG_NO_PHONE, MSG_PHONE_PRE, MSG_PHONE_NUM, MSG_PHONE_IL, MSG_NEED_NAME, LOAN_KINDS, MONTH_SHORT, MSG_CK_AMT, MSG_CK_COUNT, MSG_CK_FIRST, MSG_CK_SUM_PRE, MSG_LOAN_KIND, MSG_NEED_TITLE, MSG_NEED_VALUE, MSG_PICK_AMB, MSG_PICK_DONOR, MSG_PICK_SEC,
         MSG_PICK_TYPE, MSG_PLEDGE_NO_AMB, MSG_VALUE_EXISTS, NOTE_COLORS, PLAN_KINDS,
         PUSH_TABLES, STAGES, SUPABASE_ANON_KEY, SUPABASE_URL, TABLES, TABS,
         TTL_MORE, TTL_EDIT_PRE, TTL_ADD_PRE, TTL_GOAL_DEFAULT, TTL_GOAL_BONUS, MSG_GOAL_BONUS_SAVED, TTL_GOAL_YEAR, TTL_DONOR_EDIT, TTL_DONOR_NEW, TTL_PLEDGE_EDIT, TTL_PLEDGE_NEW, TTL_PLAN_EDIT, TTL_PLAN_NEW, TTL_TASK_EDIT, TTL_TASK_NEW, MSG_SAVE_ACT, MSG_DELETED, MSG_SAVED_OK, MSG_TASK_SAVED, MSG_REMOVED, MSG_GOAL_DEFAULT_SAVED };
