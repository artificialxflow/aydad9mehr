# QA فاز UI — aydad.ir — {YYYY-MM-DD}

مرجع: [UI-CONTRACT.md](../UI-CONTRACT.md) · viewport **375×812**

## محیط

- URL: https://aydad.ir
- مرورگر:
- Incognito + hard refresh: بله / خیر

## چک‌ها

| سناریo | URL | نتیجه | یادداشت |
|--------|-----|--------|---------|
| بدون flash نام پس از F5 | /home | PASS / FAIL | |
| scroll افقی document | /home, /profile | PASS / FAIL | scrollWidth vs clientWidth |
| امتیاز فارسی | /home (مکان امن) | PASS / FAIL | |
| ریدایرکت از /auth اگر لاگین | /auth | PASS / FAIL | |

## خلاصه

- PASS: n / FAIL: m
