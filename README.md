# DocuHome

כל מסמכי הבית במקום אחד: קבלות, תעודות אחריות, פוליסות ביטוח והיסטוריית תיקונים של מוצרי חשמל וריהוט, עם תזכורת לפני שהאחריות פגה.

פרויקט בקורס Vibe Coding. העיצוב מבוסס על מסכי Google Stitch.

![לוח הבקרה, עם נתונים לדוגמה](design/screens/dashboard.jpg)

## מסכים
| מסך | כתובת | קובץ |
|---|---|---|
| דף נחיתה | `/` למבקר חדש, `/welcome` תמיד | `src/pages/LandingPage.jsx` |
| כניסה והרשמה | `/login` | `src/pages/LoginPage.jsx` |
| לוח בקרה | `/` | `src/pages/DashboardPage.jsx` |
| הוספת מוצר | `/add` | `src/pages/AddProductPage.jsx` |
| סריקת קבלה | `/scan` | `src/pages/ScanPage.jsx` |
| פרטי מוצר | `/product/:id` | `src/pages/ProductPage.jsx` |
| עריכת מוצר | `/product/:id/edit` | `src/pages/EditProductPage.jsx` |
| תזכורות | `/reminders` | `src/pages/RemindersPage.jsx` |
| הגדרות | `/settings` | `src/pages/SettingsPage.jsx` |
| אישור כניסה מהטלפון | `/phone-login` | `src/pages/PhoneLoginPage.jsx` |
| צילום מסמך מהטלפון | `/phone-capture` | `src/pages/PhoneCapturePage.jsx` |

## איך זה בנוי
- **Vite + React**, עם **React Router** לניווט בין המסכים.
- **עיצוב**: `DESIGN.md` מתאר את הצבעים, הפונטים והמרווחים, והם מוגדרים כמשתני CSS ב-`src/styles/globals.css`.
- **Supabase**: הרשמה וכניסה, טבלאות `items` ו-`settings`, ותיקייה פרטית `docs` לקבלות. כל משתמש רואה רק את שלו.
- **סריקת קבלות**: פונקציית `scan` ב-Supabase שולחת את התמונה ל-Gemini ומחזירה את הפרטים.
- **תזכורות במייל**: פעם ביום מסד הנתונים מפעיל את הפונקציה `reminders`, והיא שולחת מייל דרך Gmail למי שאחריות או ביטוח שלו עומדים להסתיים. כל תאריך מקבל מייל אחד.
- **Vercel** מארח את האתר. ההגדרות ב-`vercel.json`.

## תיקיות
| תיקייה | מה יש בה |
|---|---|
| `src/pages/` | המסכים |
| `src/components/` | חלקים שחוזרים: כפתור, שדה, כרטיס, תפריט |
| `src/context/` | מידע משותף: חשבון, מוצרים, הודעות |
| `src/hooks/` | הפעולות של המסכים: טופס, העלאה, QR |
| `src/lib/` | פונקציות עזר: תאריכים, סריקה, קבצים |
| `design/` | מסכי Stitch המקוריים וצילומי מסך של האתר |
| `supabase/` | מסד הנתונים והפונקציה |

## הרצה במחשב
```
npm install
npm run dev
```

## הקמה מאפס
1. ב-Supabase, ב-SQL Editor, מריצים את `supabase/schema.sql`, `supabase/qr_login.sql` ו-`supabase/phone_capture.sql`.
2. מעלים את הפונקציה `supabase/functions/scan` ומגדירים סוד בשם `GEMINI_API_KEY`.
3. לתזכורות במייל: מעלים את `supabase/functions/reminders` עם Verify JWT כבוי, מגדירים את הסודות `GMAIL_USER` ו-`GMAIL_APP_PASSWORD` (סיסמת אפליקציה של Google), ומריצים את `supabase/reminders.sql`. בפרויקט אחר מחליפים בקובץ את כתובת הפרויקט.
4. לפרויקט Supabase אחר מגדירים `VITE_SUPABASE_URL` ו-`VITE_SUPABASE_KEY` (המפתח הציבורי).
5. לכניסה עם Google: יוצרים OAuth Client ב-Google Cloud, ומפעילים את Google ב-Supabase תחת Authentication → Sign In / Providers. הסוד נשמר רק ב-Supabase.
6. ב-Vercel מייבאים את המאגר ולוחצים Deploy.
