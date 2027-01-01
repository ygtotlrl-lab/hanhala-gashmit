// app.config.js — תצורת האפליקציה
self.APP = Object.freeze({
  // ממנו נגזרים ה-scope, קידומת המטמון ושם הפרויקט באנדרואיד
  id: 'hanhala-gashmit',
  name: 'הנהלה גשמית',
  shortName: 'הנהלה גשמית',
  description: 'ההנהלה הגשמית של הישיבה — גיוס ומשכורות.',
  prefix: 'hg_',
  colors: { theme: '#A3161B', background: '#f8f4f3' },
  // דף האופליין של ה-service worker — הכהה לפי אסימוני הערכה הכהה של האפליקציה
  offline: { light: { bg: '#f8f4f3', ink: '#2b1d1c' }, dark: { bg: '#1a1312', ink: '#f3e9e7' } },
  // מפתח anon ציבורי ולא מפתח שירות — ההרשאות נאכפות במסד.
  supabase: {
    url: 'https://esnnvjlhsjunfvrqgsaz.supabase.co',
    // האזור של המסד — פונקציות Edge נקראות בו (fnUrl)
    region: 'eu-central-1',
    key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVzbm52amxoc2p1bmZ2cnFnc2F6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczNDkzNDksImV4cCI6MjExMjkyNTM0OX0.ZQt6_I7inxW2ZDd_ZlMaMd4-X0h8Ab9EoaniZPFVk6I'
  },
  // הכניסה — חובה, בחשבון Google מתוך רשימת המשתמשים (core/gauth.js); דרכים: google · password
  auth: { required: true, ways: ['google'] },
  android: {
    package: 'com.hanhala.gashmit',
    // ממנה נגזר המקור היחיד שגשר השיתוף מקבל
    url: 'https://ygtotlrl-lab.github.io/hanhala-gashmit/',
    // משפט שלם ולא שם בלבד — הפועל מתאים למין השם
    offlineLine: 'הנהלה גשמית לא הצליחה להתחבר.',
    // לעולם אינו יורד — בלי קידום המכשיר המותקן אינו מקבל את ה-APK החדש.
    versionCode: 1,
    versionName: '1.0',
    launcherBg: { kind: 'solid', color: '#FFFFFF' },
    // אפליקציות אחרות שקישור intent: רשאי לפתוח — שם ⟵ חבילה; ריק — המעטפת אינה פותחת אף אחת
    // כפתור «יציאה» שהמעטפת קולטת וסוגרת בו את האפליקציה
    exit: false,
    // ההתראות — FCM במעטפת; google-services.json שב-android/app — של האפליקציה הזו בלבד
    push: true,
    // הכניסה עם Google במעטפת — לקוח ה-Web של פרויקט Google (הקהל של אסימון הזהות); ריק — אין כניסה עם Google
    google: '70417039776-dnml8frsqn7ab5llguegi492tiin6h76.apps.googleusercontent.com',
    // גשר השיתוף (FileProvider ו-androidx) וגשר ההדפסה — בכל האפליקציות, אחידים
    share: { chooser: 'שיתוף הקובץ', print: true }
  },
  // sign-apk.sh מסרב לחתום בכל מפתח אחר
  signSha256: '39:D5:CA:F8:FE:2F:B3:9F:68:13:77:ED:22:78:3E:07:F5:2F:65:03:23:F5:1A:66:FC:6F:B7:89:6F:33:B4:58',
  icon: {
    // המאסטר הוא ציור ולא צורות — תיאור בפרימיטיבים היה מייצר סמל אחר.
    // ולכן הצורה המוצהרת רסטרית, ותואמת את סיומת המאסטר — הצהרה אחרת שולחת את המחולל למסלול שגוי.
    art: 'master',
    master: 'design/icon-master.png',
    bgKey: [252, 253, 252],
    keyTol: 40,
    // הדיו נמדד מהמאסטר, והחזית והאריח נצבעים בו שניהם — דיו אחר לחזית בלבד מפריד את האריח מהציור.
    ink: [188, 21, 27],
    bg: { kind: 'solid', color: [255, 255, 255] },
    mark: { w: 684, h: 612 },
  }
});
