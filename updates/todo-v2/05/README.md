# QA / deploy — دور 05 (2026-10-28)

## داشبورد ادمین — داده واقعی

پس از deploy این commit:

- KPIها از `GET /api/admin/stats`
- نمودارها و توزیع نوع از `GET /api/admin/analytics`
- نوار تب ادمین: فقط scroll افقی؛ خط «مدیر سیستم» حذف شد (تداخل RTL/منو)
- مودال رویداد: `<audio controls>` به‌جای موج فیک

اگر `/api/admin/stats` خطا داد (مثلاً جدول `FreelanceProject` نیست)، ابتدا migration additive production را درست کنید.

## پوشه

- اسکرین‌شات‌ها: `*.png`
- گزارش‌ها: `qa-reports/`
