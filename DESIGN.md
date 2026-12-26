# DESIGN.md: העיצוב של DocuHome

מסמך העיצוב של האתר. הערכים כאן נלקחו מהמסכים שעוצבו ב-Google Stitch (`design/stitch/`), והם מוגדרים כמשתני CSS ב-`src/styles/globals.css`. אם משנים ערך, משנים אותו בשני המקומות.

## אופי
- כהה, עמוק ומודרני (ערכה כהה מ-26/12/2026). רקע כמעט שחור עם גוון כחול-ירוק, וצבע ראשי אחד: טורקיז זוהר.
- ירוק, כתום ואדום שמורים רק למצב האחריות: בתוקף, פג בקרוב, פג תוקף.
- האתר בעברית, מימין לשמאל.
- כרטיסים עם קו מסגרת דק. במעבר עכבר כרטיס מתרומם מעט ומקבל זוהר עדין בצבע הראשי.
- מסך הכניסה הוא סצנה בתלת מימד (מוצרי בית ומסמכים שמסתובבים עם העכבר).

## צבעים
| משתנה | ערך | איפה משתמשים |
|---|---|---|
| `--color-primary` | `#4FD8EB` | כפתור ראשי, קישורים, לוגו |
| `--color-primary-container` | `#0E7490` | כפתור ראשי במעבר עכבר, צד כהה של מעברי צבע |
| `--color-primary-soft` | `#0F2F3A` | רקע עדין: פריט פעיל בתפריט, עיגולי אייקון |
| `--color-on-primary-soft` | `#A5ECF7` | טקסט על רקע עדין |
| `--color-success` | `#4ADE80` | בתוקף: פס, נקודה, טקסט |
| `--color-success-container` | `#0E2D1C` | תגית "בתוקף" |
| `--color-warning` | `#FBBF24` | פג בקרוב: פס, נקודה, טקסט |
| `--color-warning-container` | `#33270B` | תגית "פג בקרוב" ובאנר ההתראה |
| `--color-error` | `#FF7A70` | פג תוקף והודעת שגיאה |
| `--color-error-container` | `#3B1517` | תגית "פג תוקף" וכפתור מחיקה |
| `--color-background` | `#060C10` | רקע דף הכניסה |
| `--color-surface-container-low` | `#081117` | רקע של העמוד |
| `--color-surface` | `#0E1920` | רקע של כרטיסים |
| `--color-surface-container` | `#14222A` | רקע לתגית ניטרלית ולפס ריק |
| `--color-secondary-container` | `#1D3A46` | כפתור עדין במעבר עכבר |
| `--color-on-surface` | `#E6F1F5` | טקסט ראשי |
| `--color-on-surface-variant` | `#A3B6BE` | טקסט משני |
| `--color-outline` | `#71878F` | אייקונים שקטים, טקסט רמז |
| `--color-outline-variant` | `#1F313A` | קווי מסגרת |
| `--color-inverse-surface` | `#E6F1F5` | רקע של הודעה קופצת |

הרשימה המלאה נמצאת ב-`globals.css`. צבע שמתחיל ב-`on-` הוא צבע הטקסט שמונח על הצבע בעל אותו שם.

## פונטים
| משתנה | פונט | שימוש |
|---|---|---|
| `--font-heading` | Rubik 600, 700 | כותרות |
| `--font-body` | Heebo 400, 500, 600 | כל שאר הטקסט |
| `--font-mono` | Source Code Pro 500 | מספרים סידוריים וטלפונים |

אייקונים: Material Symbols Outlined.

## גדלי טקסט
| סגנון | גודל / גובה שורה | משקל | שימוש |
|---|---|---|---|
| `display-lg` | 40px / 48px | 700 | כותרת דף הכניסה במחשב |
| `display-lg-mobile` | 30px / 38px | 700 | כותרת דף הכניסה בנייד |
| `headline-lg` | 28px / 36px | 700 | כותרת עמוד |
| `headline-md` | 22px / 30px | 600 | כותרת אזור גדול |
| `headline-sm` | 18px / 26px | 600 | כותרת כרטיס |
| `title-md` | 16px / 24px | 600 | שם פריט |
| `body-lg` | 16px / 24px | 400 | טקסט פתיחה |
| `body-md` | 14px / 22px | 400 | טקסט רגיל |
| `label-lg` | 14px / 20px | 600 | כפתורים ושמות שדות |
| `label-md` | 12px / 16px | 600 | תגיות |
| `label-sm` | 12px / 16px | 500 | הערות קטנות |
| `mono-sm` | 13px / 18px | 500 | מספר סידורי וטלפון |

## מרווחים
`--space-xs` 4px, `--space-sm` 8px, `--space-md` 16px, `--space-lg` 24px, `--space-xl` 32px, `--space-section` 40px.
שולי העמוד (`--space-page`): 32px במחשב, 16px בנייד.

## פינות
`--radius-sm` 6px, `--radius-default` 10px, `--radius-md` 12px (כפתורים ושדות), `--radius-lg` 16px (כרטיס מוצר), `--radius-xl` 24px (כרטיס גדול), `--radius-full` (תגיות).

## מסכים
| מסך | כתובת | קובץ Stitch |
|---|---|---|
| כניסה | `/login` | `1-login.html` |
| לוח בקרה | `/` | `2-dashboard.html` |
| הוספת מוצר | `/add` | `3-add-product.html` |
| סריקת קבלה | `/scan` | `4-scan-receipt.html` |
| פרטי מוצר | `/product/:id` | `5-product-details.html` |
| תזכורות | `/reminders` | `6-reminders.html` |
| הגדרות | `/settings` | `7-settings.html` |

## נייד ומחשב
- מ-1024px ומעלה: תפריט צד קבוע מימין.
- מתחת ל-1024px: פס עליון עם הלוגו, תפריט תחתון עם חמשת המסכים, והכל בעמודה אחת.
- גובה לחיצה מינימלי בנייד: 44px.
