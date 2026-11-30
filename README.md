# [Baruch Odem](https://baruchiro.com/)

To be a computer science student.

## About

My blog, mainly about programming, in Hebrew.

Built with [Next.js](https://nextjs.org/) and deployed on [Vercel](https://vercel.com/), based on [Tailwind Nextjs Starter Blog](https://github.com/timlrx/tailwind-nextjs-starter-blog).

[![Deployed on Vercel](https://vercel.com/button)](https://baruchiro.com/)

## מדדי התנהגות ובדיקות

המימוש ב־`src/analytics` וב־`Measurement` שולח דרך ערכת ה־SDK של PostHog:

- צפיות בדפים, כולל זמן בדף ועומק גלילה בעזיבה.
- כוונת יצירת קשר (`contact_intent`): לחיצה על קישור דוא"ל, טלפון או וואטסאפ מחוץ לגוף המאמר. נשלח רק סוג הערוץ.
- אירועי רכיב ההזמנה: `booking_widget_ready` ו־`booking_intent`.

מסנן פרטיות (`before_send`) מעביר רק שדות שמוגדרים בסכמה: בלי replay,
בלי איסוף תוכן טפסים ובלי פרופילי משתמש. כתובות נשלחות בלי פרמטרים וללא hash.
מקור ההגעה נשלח בצפיות בלבד: אתר מפנה (כתובת ללא פרמטרים) ופרמטרי `utm_*`
בערכים בטוחים, בלי מזהי לחיצה כמו `gclid`. לחיצה אינה פנייה שהתקבלה, וגם
אין מדידת הזמנה שהושלמה.

בדיקות היחידה בודקות את מסנן הפרטיות, את אפשרויות האתחול, את זיהוי קישורי
יצירת הקשר ואת רישום והסרת ה־callbacks של Cal:

```sh
node .yarn/releases/yarn-3.6.1.cjs install --immutable --mode=skip-build
node .yarn/releases/yarn-3.6.1.cjs test:analytics
```

## Communities Collection

To add a new community:

1. Create a markdown file in `data/communities/` (e.g., `my-community.md`).
2. Use the following frontmatter structure:

```yaml
---
name: 'Community Name'
description: 'Short description in Hebrew.'
image: '/static/images/communities/community-image.png'
links:
  Telegram: 'https://t.me/community'
  Website: 'https://community.com'
tags:
  - tag-one
  - tag-two
---
```

- Store images in `public/static/images/communities/`.
- Use 2-5 tags, lowercase, hyphens for spaces, and prefer existing tags.
- Write all content in Hebrew and follow RTL conventions.
