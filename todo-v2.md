# بک‌اند آیداد (aydad9mehr) — فازبندی v2 (production + سه بخش)

مرجع پیاده‌سازی: [aydadpre/](aydadpre/) (SMS تابان، Bale، OTP، emergency API، ادمین).  
اسکیما: [prisma/schema.prisma](prisma/schema.prisma) — Postgres production + جداول additive.

**آدرس تست (همیشه):** [https://aydad.ir/](https://aydad.ir/) — مرورگر VS Code + Copilot؛ OTP را **شما دستی** وارد می‌کنید.

---

## جریان کار (بدون تست لوکال)

```text
Cursor (کد) → git push → Runflare deploy → prisma migrate deploy (یا db push طبق تصمیم) → تست Copilot روی aydad.ir → گزارش qa-reports/ → فیکس در Cursor
```

| مرحله | یادداشت |
|--------|---------|
| Env | فقط Runflare / production — `.env` محلی الزامی نیست |
| Migration | ترجیحاً فولدر `prisma/migrations` در git + `migrate deploy` روی shell سرور |
| QA | پرامپت Copilot انتهای هر **بخش** — اسکرین‌شات + `qa-reports/part-N-YYYY-MM-DD.md` (قالب: [qa-reports/TEMPLATE.md](qa-reports/TEMPLATE.md)) |

**وضعیت کلی (خط پایه):** B0، B1، B4 انجام شده؛ B3 نیمه‌کاره؛ B2 و بخش‌های ۱–۳ باز؛ UI هنوز عمدتاً [data/mockData.ts](data/mockData.ts) + [context/AppContext.tsx](context/AppContext.tsx).

---

## براورد زمان

| مرحله | محتوا | جلسات Agent (تخمینی) | چرخه push + Copilot شما |
|--------|--------|-------------------------|---------------------------|
| پیش‌نیاز | B2 در repo + seed تنظیمات + promote ادمین | ۱ | ۱ |
| **بخش ۱** | Emergency، Bale، مخاطبین، wire شهروند | ۳–۴ | ۱–۲ |
| **بخش ۲** | تنظیمات، مشاوران، مشاوره، بلاگ، ادمین | ۴–۵ | ۲–۳ |
| **بخش ۳** | فریلنس، کیف پول، مکان امن، اعلان، AI، middleware | ۳–۴ | ۲ |
| **جمع** | | **~۱۱–۱۴** | **~۶–۸** |

ریسک: `UPLOAD_ROOT` روی Runflare، env Bale/SMS، refactor تدریجی `AppContext` (mock per-domain حذف شود، نه یک‌باره).

---

## فاز B0 — آماده‌سازی و طراحی

- [x] بررسی فرانت ([types/index.ts](types/index.ts), mock، UI شهروند/وکیل/ادمین)
- [x] هم‌ترازی env با [aydadpre/env.example](aydadpre/env.example) / production
- [x] طراحی Prisma جامع
- [x] ایجاد [todo-v2.md](todo-v2.md)

---

## فاز B1 — Env و Prisma bootstrap

- [x] [env.example](env.example)
- [x] ~~`.env` محلی~~ — **N/A** (فقط env سرور)
- [x] `prisma` / `@prisma/client` و اسکریپت‌ها در [package.json](package.json)
- [x] [prisma/schema.prisma](prisma/schema.prisma)
- [x] `npx prisma validate` / `generate`

متغیرهای env: همان [env.example](env.example) و aydadpre (`TABANSMS_*`, `BALE_*`, `UPLOAD_*`, `JWT_*`, …).  
**بعداً (بخش ۳):** `GEMINI_API_KEY`.  
**امنیت:** مقادیر production را commit نکنید.

---

## فاز B2 — Migration additive (production)

**قبل از اجرا:** بکاپ DB.

- [ ] `npx prisma migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel prisma/schema.prisma --script > prisma/migrations/_draft_additive.sql`
- [ ] بازبینی SQL: فقط `CREATE` / `ADD` — بدون `DROP` مخاطب
- [ ] `npx prisma migrate dev --name aydad9mehr_additive` (commit) سپس روی سرور: `npx prisma migrate deploy`
- [ ] (اختیاری) `npx prisma db pull` برای sanity
- [ ] Seed **حداقلی:** `SiteSettings` با `id=default` — اسکریپت [scripts/seed-site-settings.ts](scripts/seed-site-settings.ts) (`npm run db:seed-settings` روی سرور)
- [x] یادداشت rollback در [prisma/migrations/README.md](prisma/migrations/README.md)

**ستون‌ها / جداول جدید:** همان جدول خلاصهٔ نسخهٔ قبلی (User، TrustedContact، EmergencyEvent، SiteSettings، Post، ConsultantProfile، ConsultationRequest + UserSecuritySettings، FreelanceProject، Proposal، WalletTransaction، SafePlace، SafePlaceFavorite، AppNotification).

---

## فاز B3 — لایه مشترک (پورت aydadpre)

- [x] `lib/prisma.ts`, `lib/tabanSms.ts`
- [x] `lib/auth/jwt.ts`, `otp.ts`, `server.ts` (cookie `aydad_token`)
- [x] `lib/bale.ts` ← [aydadpre/lib/bale.ts](aydadpre/lib/bale.ts)
- [x] `lib/emergency/notify.ts`, `smsTemplates.ts`, `clientActions.ts` ← `aydadpre/lib/emergency/`
- [x] `bcryptjs`, `jsonwebtoken`

*(تیک Bale/emergency در پایان **بخش ۱** زده شود.)*

---

## فاز B4 — API احراز هویت

- [x] `POST /api/auth/request-otp`, `verify-otp`, `GET /api/auth/me`, `POST /api/auth/logout`
- [x] `POST /api/consultants/apply`
- [x] صفحات [`/auth`](app/(auth)/auth/page.tsx), [`/auth/lawyer`](app/(auth)/auth/lawyer/page.tsx)

---

## پیش‌نیاز — ادمین اصلی `09126723365`

بعد از اولین ورود OTP با این شماره، روی **shell سرور** (یک‌بار یا پس از هر reset نقش):

- [x] اسکریپت [scripts/promote-primary-admin.ts](scripts/promote-primary-admin.ts) (`npm run db:promote-admin` یا `npx tsx scripts/promote-primary-admin.ts`)
  - `User`: `phone=09126723365`, `role=ADMIN`, `displayName` (پیش‌فرض: «مهندس حیدری»؛ env: `PRIMARY_ADMIN_PHONE`, `PRIMARY_ADMIN_DISPLAY_NAME`)
  - `Admin`: `upsert` با `userId`
- [ ] اجرا روی **سرور** بعد از اولین OTP (یک‌بار)
- [ ] تأیید: `GET https://aydad.ir/api/auth/me` → نقش admin؛ UI `/admin` در دسترس

| نقش | DB |
|-----|-----|
| ادمین اصلی | `09126723365` + `User.role=ADMIN` + رکورد `Admin` |

---

# بخش ۱ — امنیت شهروند: Emergency، مخاطبین، Bale

**هدف:** رویدادهای اضطراری و مخاطبین از DB + SMS/Bale؛ حذف mock مربوط برای کاربر لاگین‌شده.

### چک‌لیست پیاده‌سازی

- [ ] Env روی Runflare: `BALE_*`, `TABANSMS_EMERGENCY_*`, `UPLOAD_ROOT`, `MAX_UPLOAD_BYTES`, `PUBLIC_FILES_BASE_URL` (تأیید دستی)
- [x] `lib/bale.ts` + `lib/emergency/*` (شامل **`VIDEO`**)
- [x] `POST /api/emergency/sos`, `location`, `notify`, `media`
- [x] `GET/POST` `/api/trusted-contacts` + `[id]` + `toggle` — **سقف ۵**
- [ ] (اختیاری) `POST /api/bale/webhook` ← aydadpre
- [x] اتصال UI: `EmergencyQuickActions`, SOS در `AppContext`, Profile مخاطبین (API)
- [x] `AppContext`: `trustedContacts` از API وقتی `isAuthenticated`؛ SOS از API
- [ ] پاکسازی کامل mock رویدادها / `HiddenAudioCard` آپلود واقعی (باقی‌مانده جزئی)

### چک‌لیست QA (بعد از deploy)

- [ ] ورود شهروند با `09126723365` (OTP دستی)
- [ ] مخاطبین + SOS + یک quick action (موقعیت یا رسانه)
- [ ] گزارش Copilot ذخیره شد

### دادهٔ تست پیشنهادی (به Copilot بدهید)

| فیلد | مقدار |
|------|--------|
| شماره لاگین | `09126723365` |
| مخاطب ۱ | نام: `تست امن یک`، موبایل: شمارهٔ ثانویهٔ خودتان یا `09121111111`، اولویت ۱، SOS فعال |
| مخاطب ۲ | نام: `تست بله`، `baleUsername` مطابق مخاطب واقعی با Bale (اگر SMS تست ندارید) |

### پرامپت تست Copilot (بخش ۱) — کپی کنید

```text
تو در VS Code Simple Browser روی https://aydad.ir کار می‌کنی. کاربر OTP را دستی وارد می‌کند؛ بعد از لاگین ادامه بده.

1) برو https://aydad.ir/auth — منتظر بمان تا کاربر با 09126723365 وارد شود.
2) برو https://aydad.ir/citizen (یا تب خانه شهروند). اسکرین‌شات: داشبورد.
3) پروفایل → مخاطبین امن: دو مخاطب با نام «تست امن یک» و «تست امن دو» (شماره‌هایی که کاربر در چت داده) اضافه کن؛ سقف ۵ را تست نکن مگر درخواست شود. اسکرین‌شات لیست.
4) SOS: نگه‌داشتن دکمه SOS تا dispatch (یا flow موجود UI). اسکرین‌شات toast/وضعیت.
5) یک اقدام سریع: «ارسال موقعیت» یا «ارسال تصویر/ویدئو» با فایل کوچک تست. اسکرین‌شات نتیجه.
6) هر خطا: URL، انتظار، واقعیت، متن toast یا Network 4xx/5xx.
7) خروجی: فایل qa-reports/part-1-YYYY-MM-DD.md + نام فایل اسکرین‌شات‌ها.
```

---

# بخش ۲ — پلتفرم: تنظیمات، مشاوران، مشاوره، بلاگ، ادمین

**هدف:** `SiteSettings` و پنل ادمین داینامیک؛ مشاوران از DB.

### چک‌لیست پیاده‌سازی

- [ ] `GET /api/settings/public`, `PATCH /api/admin/settings`
- [ ] `GET /api/consultants`, `GET/PATCH /api/consultant/me`, `status` (هم‌تراز apply موجود)
- [ ] `GET/POST /api/consultation/requests` (+ `[id]` در صورت نیاز)
- [ ] `GET /api/blog`, `GET /api/blog/[slug]`; admin blog CRUD
- [ ] `GET /api/admin/events`, `[id]`, `users`, `stats` (+ `analytics` اگر در UI هست)
- [ ] `GET/POST /api/admin/consultants`, `applications`
- [ ] Wire: [AdminDashboard](components/admin/AdminDashboard.tsx)، مشاوره شهروند، footer/about
- [ ] `AppContext`: `siteSettings`, `specialists`, `blogPosts`, `users` (ادمین) از API
- [ ] پاکسازی mock: `initialSiteSettings`, `initialSpecialists`, `initialBlogPosts`, لیست users ادمین

### چک‌لیست QA

- [ ] promote ادمین انجام شده
- [ ] تنظیمات ادمین → نمایش در سایت
- [ ] تأیید درخواست وکیل (ثبت‌نام از `/auth/lawyer` با شمارهٔ دوم)
- [ ] CRUD بلاگ + مشاهده عمومی
- [ ] گزارش Copilot

### دادهٔ تست پیشنهادی

| سناریو | داده |
|--------|------|
| ادمین | `09126723365` |
| وکیل تست | شمارهٔ دوم شما؛ نام نمایشی: `وکیل تست آیداد` |
| تنظیمات | تغییر `supportPhoneDisplay` به مقدار قابل تشخیص (مثلاً `۰۲۱-تست-۱۲۳`) |
| بلاگ | عنوان: `پست تست QA بخش ۲`, slug: `qa-part-2` |

### پرامپت تست Copilot (بخش ۲)

```text
Base: https://aydad.ir — OTP دستی.

1) ورود ادمین 09126723365 → https://aydad.ir/admin — اسکرین داشبورد ادمین.
2) تب تنظیمات: تغییر supportPhoneDisplay به «۰۲۱-تست-بخش۲»، ذخیره. برو صفحه اصلی/فوتر — همان مقدار را ببین. اسکرین‌شات.
3) تب مشاوران/درخواست‌ها: اگر درخواست pending هست تأیید کن؛ اگر نیست به کاربر بگو از /auth/lawyer با شماره دوم ثبت‌نام کند سپس تأیید کن.
4) بلاگ ادمین: پست جدید با عنوان «پست تست QA بخش ۲» و slug qa-part-2. مشاهده در مسیر عمومی بلاگ سایت.
5) تب رویدادها: لیست از API (خالی یا پس از بخش ۱). اسکرین‌شات.
6) گزارش: qa-reports/part-2-YYYY-MM-DD.md + اسکرین‌شات‌ها.
```

---

# بخش ۳ — فریلنس، کیف پول، مکان امن، اعلان، AI، middleware

**هدف:** مارکت‌پلیس و تکمیلی‌ها؛ حذف mock برای لاگین؛ محافظت مسیر.

### چک‌لیست پیاده‌سازی

- [ ] `/api/freelance/projects`, proposals, accept
- [ ] `/api/lawyer/wallet` (+ درخواست تسویه MVP)
- [ ] `GET /api/safe-places` + favorites
- [ ] API `AppNotification` + `NotificationsDrawer`
- [ ] `UserSecuritySettings` ↔ `SecuritySettingsModal`
- [ ] `GEMINI_API_KEY` + `AIAssistantDrawer` (graceful اگر env خالی)
- [ ] [middleware.ts](middleware.ts): محافظت `/citizen`, `/lawyer`, `/admin` — redirect `/auth`
- [ ] حذف وابستگی عملیاتی به [data/mockData.ts](data/mockData.ts) در `AppContext` برای `isAuthenticated`
- [ ] (اختیاری) mock فقط برای landing بدون لاگین

### چک‌لیست QA

- [ ] پروژه فریلنس شهروند
- [ ] وکیل تأیید‌شده: پیشنهاد + کیف پول
- [ ] مکان امن + favorite
- [ ] اعلان‌ها
- [ ] `/admin` بدون کوکی → redirect
- [ ] گزارش Copilot

### پرامپت تست Copilot (بخش ۳)

```text
Base: https://aydad.ir — OTP دستی.

1) شهروند 09126723365: بخش فریلنس/خدمات — ایجاد پروژه «پروژه QA بخش۳» با توضیح کوتاه. اسکرین لیست.
2) خروج؛ ورود با شماره وکیل تأیید‌شده (کاربر می‌دهد): پیشنهاد روی پروژه؛ تب کیف پول. اسکرین‌شات.
3) تب امنیت/مکان امن: لیست مکان‌ها، یک favorite. اسکرین‌شات.
4) باز کردن اعلان‌ها (drawer). اسکرین‌شات.
5) بدون لاگین باز کن https://aydad.ir/admin — باید به /auth هدایت شود. اسکرین‌شات.
6) (اگر AI فعال است) یک سوال حقوقی کوتاه در دستیار. اسکرین‌شات.
7) qa-reports/part-3-YYYY-MM-DD.md
```

---

## پیوست A — مدل‌های Prisma

User, UserSecuritySettings, ConsultantProfile, SiteSettings, OtpCode, TrustedContact, EmergencyEvent, EmergencyNotification, Admin, Post, ConsultationRequest, FreelanceProject, Proposal, WalletTransaction, SafePlace, SafePlaceFavorite, AppNotification.

---

## پیوست B — mapping رویداد (فرانت ↔ DB ↔ SMS/Bale)

| فرانت `EventType` | DB | SMS/Bale |
|-------------------|-----|----------|
| SOS | SOS | SOS |
| LOCATION | LOCATION | LOCATION |
| IMAGE | IMAGE | IMAGE |
| AUDIO | AUDIO | AUDIO |
| VIDEO | VIDEO | VIDEO |
| THREAT | THREAT / CAR_THREAT | THREAT |
| HELP_WOMEN | HELP_WOMEN | HELP_WOMEN |
| HELP_ELDERLY | HELP_ELDERLY | HELP_ELDERLY |
| SHAKE | SHAKE | SHAKE |
| STALKING | STALKING | STALKING |
| HARASSMENT | HARASSMENT | سفارشی |
| ACCIDENT | ACCIDENT | ACCIDENT |

---

## پیوست C — نقش کاربر

| فرانت | DB |
|--------|-----|
| citizen | `User.role=CITIZEN` |
| lawyer | `LAWYER` + `ConsultantProfile` |
| admin | `ADMIN` + `Admin` |

**ادمین اصلی production:** `09126723365` (پس از `promote-primary-admin`).

---

## پیوست D — نقشه API (مرجع aydadpre → هدف aydad9mehr)

**پیاده‌شده در aydad9mehr:** `auth/*`, `consultants/apply`.

| مسیر (aydadpre) | بخش |
|-----------------|-----|
| `POST/GET` `/api/auth/request-otp`, `verify-otp`, `me`, `logout` | B4 ✅ |
| `POST` `/api/bale/webhook` | ۱ |
| `POST` `/api/emergency/sos`, `location`, `notify`, `media` | ۱ |
| `GET/POST` `/api/trusted-contacts` | ۱ |
| `PATCH/DELETE` `/api/trusted-contacts/[id]` | ۱ |
| `POST` `/api/trusted-contacts/[id]/toggle`, `alert` | ۱ |
| `GET` `/api/settings/public` | ۲ |
| `PATCH` `/api/admin/settings` | ۲ |
| `GET` `/api/consultants` | ۲ |
| `POST` `/api/consultant/apply`, `GET me`, `GET status` | B4 + ۲ |
| `GET/POST` `/api/admin/consultants`, `applications` | ۲ |
| `GET/POST` `/api/consultation/requests`, `[id]` | ۲ |
| `GET` `/api/blog`, `/api/blog/[slug]` | ۲ |
| `GET/POST/PATCH/DELETE` `/api/admin/blog`, `[id]` | ۲ |
| `GET` `/api/admin/events`, `PATCH [id]` | ۲ |
| `GET` `/api/admin/users`, `PATCH [id]` | ۲ |
| `GET` `/api/admin/stats`, `analytics` | ۲ |
| `freelance/projects`, proposals, accept | ۳ |
| `lawyer/wallet` | ۳ |
| `safe-places` + favorites | ۳ |
| notifications API | ۳ |

---

## چک‌لیست QA — استایل و اعداد فارسی (production)

**ابزار:** VS Code Simple Browser روی `https://aydad.ir` + Copilot.  
**کد:** [lib/format/fa.ts](lib/format/fa.ts) (`toFaDigits`, `formatFaNumber`, `formatFaPhone` — فقط نمایش؛ input/API لاتین).

### چک‌لیست پیاده‌سازی

- [x] ماژول `lib/format/fa.ts`
- [x] شهروند: Home، Profile/مخاطبین، Safety، Cases/Services، SOS Hero
- [x] ادمین: کارت آمار، نمودارها، جداول، مبالغ
- [x] وکیل: کیف پول، پیشنهاد، رتبه، روز تحویل
- [x] `pb-28 md:pb-12` صفحات موبایل شهروند/وکیل؛ padding پایین ادمین
- [ ] بازبینی دستی پس از deploy (چک‌لیست Copilot پایین)

### چک‌لیست بازبینی تصویری (هر مسیر)

| مسیر | تم / RTL | padding پایین | اعداد فارسی | border/surface |
|------|----------|---------------|-------------|----------------|
| `/`, `/auth` | | N/A | OTP input لاتین OK | |
| `/home`, `/safety`, `/profile`, `/cases`, `/services` | | | | |
| `/lawyer/*` | | | | |
| `/admin` و تب‌ها | | | | |

**گزارش:** `updates/todo-v2/qa-reports/ui-style-YYYY-MM-DD.md` + اسکرین‌شات هر مسیر.

### پرامپت Copilot — ارزیابی استایل و اعداد

```text
Base: https://aydad.ir — بعد از لاگین OTP (شماره را کاربر وارد می‌کند).

برای هر URL زیر: اسکرین‌شات بگیر و در گزارش ui-style-YYYY-MM-DD.md ثبت کن:
- /home, /safety, /profile, /cases, /services
- /admin (داشبورد + یک تب رویدادها)
- /lawyer/wallet (اگر نقش وکیل دارید)

در هر صفحه بررسی کن:
1) آیا اعداد نمایشی (تعداد، مبلغ، درصد، رتبه) با ارقام ۰-۹ فارسی هستند؟ (شماره input لاگین لاتین مجاز است)
2) آیا متن فارسی با font-mono نمایش داده نشده؟
3) آیا محتوا با نوار پایین موبایل overlap ندارد؟
4) یکدستی bg-surface / border-border / text-muted

ستون «اعداد لاتین دیده شد» را با محل دقیق (selector یا متن) پر کن.
```

---

## پیوست E — قالب گزارش QA (Copilot)

متغیرها برای پرامپت سفارشی: `BASE_URL=https://aydad.ir`, `ADMIN_PHONE=09126723365`, `PHASE=N`, `PATHS[]` از چک‌لیست بخش.

فایل: `qa-reports/part-{N}-{YYYY-MM-DD}.md` — کپی از [qa-reports/TEMPLATE.md](qa-reports/TEMPLATE.md)

```markdown
# QA بخش N — aydad.ir — {date}
- محیط: production
- مرورگر: VS Code Simple Browser
- کاربران تست: ...

## سناریو 1 — {عنوان}
- URL: ...
- مراحل: ...
- نتیجه: PASS | FAIL
- اسکرین‌شات: screenshot-1.png
- خطا (در صورت FAIL): ...

## خلاصه
- PASS: n / FAIL: m
```

---

## پیوست F — Deploy Runflare (خلاصه)

1. `git push` → build روی Runflare با env کامل ([env.example](env.example)).
2. Shell: `npx prisma migrate deploy` (یا `db push` فقط اگر عمداً بدون history).
3. `npm run db:seed-settings`؛ یک‌بار `npm run db:promote-admin` (بعد از OTP با `09126723365`).
4. بررسی volume/path: `UPLOAD_ROOT` برای emergency media.
5. smoke: `https://aydad.ir/api/settings/public`, `https://aydad.ir/auth`.

---

## نگاشت قدیم B5–B8 → سه بخش

| قبلی | بخش جدید |
|------|-----------|
| B5 emergency + contacts | **بخش ۱** |
| B6 settings + consultants + blog + admin | **بخش ۲** |
| B7 freelance + wallet | **بخش ۳** |
| B8 safe-places + notifications + security + AI + mock + middleware | **بخش ۳** |
