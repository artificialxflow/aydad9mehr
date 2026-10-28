# قرارداد UI — پروژه آیداد (aydad9mehr)

سند مرجع برای توسعه‌دهنده، Cursor Agent و QA Copilot.  
**قانون اساسی UI:** هر تغییر در `components/`، `app/` (صفحات) یا `app/globals.css` باید این قرارداد را رعایت کند.

---

## 1. اهداف

- **Mobile-first RTL** — طراحی از عرض 320px به بالا؛ تست هدف 375px.
- **بدون flash محتوای اشتباه** — کاربر لاگین‌شده نباید لحظه‌ای نام/مخاطب دمو ببیند.
- **بدون پنهان‌سازی overflow** — رفع ریشهٔ بیرون‌زدگی؛ نه «پرده» روی `body`.
- **یکپارچگی بصری** — توکن رنگ از `globals.css`؛ توکن آیکون از `lib/ui/icons.ts`.

---

## 2. Hydration و state

| قانون | جزئیات |
|--------|--------|
| تا `authHydrated === false` | نام کاربر، آواتار، شمارنده مخاطبین و دادهٔ API در UI نشان داده **نشود** — فقط placeholder/اسکلتون خنثی. |
| Mock دمو | فقط پس از `applyGuestDemoState()` (مهمان بدون کوکی). |
| `animate-in` / `fade-in` | **ممنوع** روی محتوای اصلی صفحات (`/home`, `/profile`, shell شهروند، لیست‌های داشبورد). مجاز برای **مودال/drawer/toast** بازشونده با تعامل کاربر. |
| Bootstrap | ترتیب: `AuthBootstrap` → `authHydrated` → `RouteSync` (همان الگوی فعلی). |

---

## 3. Layout موبایل

| قانون | جزئیات |
|--------|--------|
| عرض محتوا شهروند | `max-w-md mx-auto px-3.5` |
| padding پایین | `pb-28 md:pb-12` (یا معادل در shell) برای [BottomNav](components/layout/BottomNav.tsx) |
| Flex | روی children پهن: `min-w-0`؛ از `flex-shrink-0` فقط برای آیکون/دکمهٔ ثابت |
| `overflow-x` | **ممنوع** استفاده از `overflow-x: hidden` روی `body` به‌عنوان fix. مجاز: `overflow-x-clip` روی shell/`main` تا رفع ریشه. |
| اسکرول افقی عمدی | فقط داخل container با `max-w-full overscroll-x-contain` (chip row)، نه کل document |
| عرض ثابت layout | **ممنوع** px ثابت برای عرض کل صفحه (مثلاً `w-[390px]` روی root layout) |

---

## 4. آیکون‌ها

از [lib/ui/icons.ts](lib/ui/icons.ts) — `iconSizeClass()` یا `AppIcon`:

| توکن | کلاس Tailwind | px |
|------|----------------|-----|
| xs | `w-3.5 h-3.5` | 14 |
| sm | `w-4 h-4` | 16 |
| md | `w-5 h-5` | 20 |
| lg | `w-6 h-6` | 24 |

آیکون تزئینی کوچک (مثلاً ستاره در لیست): حداقل **xs**؛ دکمه‌های ناوبری: **md**.

---

## 5. اعداد و تایپوگرافی

- اعداد **نمایشی** (مبلغ، درصد، امتیاز، تعداد): [lib/format/fa.ts](lib/format/fa.ts) (`formatFaNumber`, `formatFaRating`, `formatFaPhone`, …).
- **ورودی** OTP/تلفن API: لاتین مجاز.
- **ممنوع** `font-mono` روی متن فارسی یا اعداد نمایشی فارسی.

---

## 6. رنگ و تم

- از متغیرهای Tailwind: `bg-background`, `bg-surface`, `text-foreground`, `text-muted`, `border-border`.
- تم: اسکریپت اولیه در [app/layout.tsx](app/layout.tsx)؛ `suppressHydrationWarning` فقط روی `<html>`.

---

## 7. چک‌لیست Agent (بعد از هر تغییر UI)

1. `npm run build` بدون خطا.
2. viewport **375×812** — بدون scroll افقی روی `document` (DevTools).
3. لاگین → `/home` + F5 — بدون flash نام دمو.
4. اگر deploy شد: Incognito + hard refresh قبل از QA.

گزارش QA: `updates/todo-v2/NN/` + در صورت نیاز `qa-reports/ui-contract-YYYY-MM-DD.md`.

---

## 8. ممنوعیت‌ها (خط قرمز)

- اضافه کردن لایه CSS/`!important` فقط برای «ثبت شدن» تغییر در مرورگر کش‌دار.
- `overflow-x: hidden` روی `body` به‌عنوان fix موبایل.
- نمایش mock user برای کاربر `isAuthenticated`.
- `animate-in fade-in` روی بلوک اصلی صفحه بعد از load.

---

## 9. ارجاع در roadmap

فاز اجرایی: [todo-v2.md](todo-v2.md) — **فاز UI (U0–U4)**.  
بخش‌های backend ۱–۳: زیربخش «الزامات UI (UI-CONTRACT)».
