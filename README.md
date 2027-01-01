# הנהלה גשמית

אפליקציית PWA להנהלה הגשמית של הישיבה — שני חלקים, גיוס ומשכורות, והמסך הראשי בוחר ביניהם. עברית מלאה, RTL, מותאמת לטלפון ולמחשב. הכניסה — בחשבון Google מתוך רשימת המשתמשים.

**כתובת האפליקציה** — `android.url` שבתצורה.

## פיתוח

הקליפה ב-`index.html`, והקוד ב-`app/` וב-`core/` — מודולים שהדפדפן טוען כמות שהם. אין build.

```bash
node tools/guard.mjs       # שומר הדחיפה — חובה לפני כל push
node tools/gen-app.mjs     # מחדש מהתצורה את קובצי הפלטפורמה והאייקונים
```

<!-- SHARED:start id="readme-gate" -->
השומר בודק את תחביר `sw.js`, `core/`, `app/` וכל סקריפט מוטבע, ⛔ ושכל קובץ
ברשימת המטמון קיים — ⚠️ ורץ גם בכל דחיפה ובכל PR.
<!-- SHARED:end -->

<!-- SHARED:start id="readme-apk" -->
## APK

מעטפת אנדרואיד מסוג **WebView** (⛔ לא TWA) ב-[`android/`](android/README.md),
שטוענת את כתובת ה-Pages מהרשת. בנייה: Actions → **Build APK** → Run workflow.
שחרור קוד web אינו מצריך APK חדש.

<!-- SHARED:end -->
