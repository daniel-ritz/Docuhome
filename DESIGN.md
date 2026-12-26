# DESIGN.md: העיצוב של DocuHome

מסמך העיצוב של האתר. הערכים כאן נלקחו מהמסכים שעוצבו ב-Google Stitch (`design/stitch/`), והם מוגדרים כמשתני CSS ב-`src/styles/globals.css`. אם משנים ערך, משנים אותו בשני המקומות.

## אופי
- בהיר, רגוע ומסודר. הרבה לבן, צבע ראשי אחד (טורקיז כהה).
- ירוק, כתום ואדום שמורים רק למצב האחריות: בתוקף, פג בקרוב, פג תוקף.
- האתר בעברית, מימין לשמאל.
- כרטיסים שטוחים עם קו מסגרת דק, בלי צללים.

## צבעים
| משתנה | ערך | איפה משתמשים |
|---|---|---|
| `--color-primary` | `#005A71` | כפתור ראשי, קישורים, לוגו |
| `--color-primary-container` | `#0E7490` | כפתור ראשי במעבר עכבר |
| `--color-primary-soft` | `#DEF4FF` | רקע עדין: פריט פעיל בתפריט, עיגולי אייקון |
| `--color-on-primary-soft` | `#003544` | טקסט על רקע עדין |
| `--color-success-container` | `#DCFCE7` | תגית "בתוקף" |
| `--color-warning-container` | `#FEF3C7` | תגית "פג בקרוב" ובאנר ההתראה |
| `--color-error-container` | `#FFDAD6` | תגית "פג תוקף" וכפתור מחיקה |
| `--color-surface` | `#FFFFFF` | רקע של כרטיסים |
| `--color-surface-container-low` | `#F7FAFC` | רקע של העמוד |
| `--color-on-surface` | `#181C1E` | טקסט ראשי |
| `--color-on-surface-variant` | `#3F484C` | טקסט משני |
| `--color-outline` | `#6F787D` | אייקונים שקטים, טקסט רמז |
| `--color-outline-variant` | `#DAE4E9` | קווי מסגרת |
| `--color-error` | `#BA1A1A` | הודעת שגיאה |
| `--color-inverse-surface` | `#2D3133` | רקע של הודעה קופצת |
| `--color-surface-container` | `#F1F4F6` | רקע לתגית ניטרלית |
| `--color-success` | `#15803D` | פס התקדמות תקין |
| `--color-warning` | `#B45309` | טקסט "פג בקרוב" |
| `--color-secondary-container` | `#C9E7F5` | כפתור עדין במעבר עכבר |
| `--color-background` | `#FFFFFF` | רקע דף הכניסה |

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
