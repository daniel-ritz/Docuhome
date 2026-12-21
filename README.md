# DocuHome

כל מסמכי הבית במקום אחד: קבלות, תעודות אחריות, פוליסות ביטוח והיסטוריית תיקונים של מוצרי חשמל וריהוט, עם תזכורת לפני שהאחריות פגה.

פרויקט בקורס Vibe Coding. העיצוב מבוסס על מסכי Google Stitch.

## איך זה בנוי
- **אתר סטטי** (HTML + JavaScript + Tailwind), מתארח ב-**Vercel**.
- **Supabase**: הרשמה וכניסה (Auth), טבלאות `items` ו-`settings` (Postgres עם Row Level Security), ותיקייה פרטית `docs` לקבלות (Storage). כל משתמש רואה רק את שלו.
- תמונות קבלה מוקטנות בדפדפן לכ-200KB לפני ההעלאה.

## קבצים
| קובץ | מה זה |
|---|---|
| `index.html` | האתר עצמו (נבנה מ-`src/`) |
| `config.js` | כתובת הפרויקט ב-Supabase והמפתח הציבורי |
| `supabase.js` | ספריית supabase-js 2.120.0 |
| `supabase/schema.sql` | טבלאות והרשאות. מריצים פעם אחת ב-SQL Editor |
| `src/` | קוד המקור ותהליך הבנייה (`src/build.sh`) |

## הקמה
1. ב-Supabase: SQL Editor ← להדביק את `supabase/schema.sql` ← Run.
2. Authentication ← Sign In / Providers ← Email: לכבות Confirm email (או להשאיר ולהגדיר Site URL לכתובת של Vercel).
3. Vercel: Add New Project ← לייבא את המאגר ← Deploy (בלי הגדרות נוספות).
