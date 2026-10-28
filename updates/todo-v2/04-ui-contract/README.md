# فاز UI — QA قرارداد (U4)

پس از deploy تغییرات [UI-CONTRACT.md](../../../UI-CONTRACT.md):

1. پوشهٔ گزارش: `04-ui-contract-YYYY-MM-DD/` (تاریخ deploy).
2. فایل: `qa-reports/ui-contract-YYYY-MM-DD.md` (یا کپی در همین پوشه).
3. پرامپت Copilot: بخش **«پرامپت Copilot — فاز UI (375px)»** در [todo-v2.md](../../../todo-v2.md).

چک‌لیست کوتاه:

- viewport 375px — `document.documentElement.scrollWidth <= clientWidth` در `/home` و `/profile`
- F5 روی `/home` — بدون flash نام/آواتار دمو
- امتیاز مکان‌های امن — ارقام فارسی
- Incognito + hard refresh

## پس از PR ویرایش مخاطب / بله (۲۰۲۶-۱۰-۲۸)

- `/profile` — ویرایش مخاطب موجود و ذخیره شناسه چت بله؛ badge «بله فعال»
- viewport 375px — همان چک‌لیست بالا + بدون scroll افقی در `/admin` (تب‌ها فقط داخل نوار scroll)
- `/lawyer/cases` — آخرین کارت بالای نوار پایین (padding امن)
