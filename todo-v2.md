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

**وضعیت کلی (خط پایه):** B0، B1، B3، B4 انجام شده؛ **B2** migration در git. **بخش ۱–۳** ✅؛ **بخش ۰** UX0–UX4 ✅؛ **بخش ۴** ثبت مدرک + بلاگ در repo ✅؛ **بخش ۵** زیبال ✅ در repo — روی سرور: `migrate deploy` (شامل `payment_zibal`) + env زیبال + QA.

**قانون UI برای همه PRها:** [UI-CONTRACT.md](UI-CONTRACT.md) + `.cursor/rules/ui-contract.mdc`.

---

## براورد زمان

| مرحله | محتوا | جلسات Agent (تخمینی) | چرخه push + Copilot شما |
|--------|--------|-------------------------|---------------------------|
| پیش‌نیاز | B2 در repo + seed تنظیمات + promote ادمین | ۱ | ۱ |
| **بخش ۱** | Emergency، Bale، مخاطبین، wire شهروند | ۳–۴ | ۱–۲ |
| **فاز UI** | قرارداد، hydration، موبایل، توکن آیکون ([UI-CONTRACT.md](UI-CONTRACT.md)) | ۲–۳ | ۱ |
| **بخش ۰** | بازخورد QA UI (`updates/01`) — کپی، ترتیب، بنر | ۱ | ۱ |
| **بخش ۲** | تنظیمات، مشاوران، مشاوره، بلاگ، ادمین | ۴–۵ | ۲–۳ |
| **بخش ۳** | فریلنس، کیف پول، مکان امن، اعلان، AI، middleware | ۳–۴ | ۲ |
| **بخش ۵** | زیبال (مشاوره + پرونده + واریز کیف پول) | ۱ (ادغام) | ۱ |
| **جمع** | | **~۱۴–۱۸** | **~۸–۱۰** |

ریسک: `UPLOAD_ROOT` روی Runflare، env Bale/SMS، refactor تدریجی `AppContext` (mock per-domain حذف شود، نه یک‌باره). **UI:** hydration flash و overflow موبایل — فقط با [UI-CONTRACT.md](UI-CONTRACT.md)، نه `overflow-x: hidden` روی body.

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
**بخش ۵:** `ZIBAL_MERCHANT` (لوکال: `zibal`)، `NEXT_PUBLIC_SITE_URL` برای callback.  
**امنیت:** مقادیر production را commit نکنید.

---

## فاز B2 — Migration additive (production)

**قبل از اجرا:** بکاپ DB.

- [x] `npx prisma migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel prisma/schema.prisma --script > prisma/migrations/_draft_additive.sql`
- [x] بازبینی SQL: فقط `CREATE` / `ADD` — بدون `DROP` مخاطب
- [x] `npx prisma migrate dev --name aydad9mehr_additive` (commit) سپس روی سرور: `npx prisma migrate deploy`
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
- [x] کلاینت: `credentials: 'include'` روی verify/me؛ bootstrap `/api/auth/me` در [AuthBootstrap.tsx](components/providers/AuthBootstrap.tsx)
- [x] رفرش صفحه: بدون بازنویسی کاربر دمو توسط `RouteSync` (فقط پس از `authHydrated` و فقط برای مهمان)
- [x] اگر لاگین است و `/auth` یا `/` (لندینگ) باز شود → ریدایرکت به خانه نقش ([AuthSessionRedirect.tsx](components/providers/AuthSessionRedirect.tsx) + [AuthPageGuard.tsx](components/auth/AuthPageGuard.tsx))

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

# فاز UI — قرارداد، hydration، موبایل، توکن‌ها

**مرجع:** [UI-CONTRACT.md](UI-CONTRACT.md) (قانون اساسی) · Cursor: [.cursor/rules/ui-contract.mdc](.cursor/rules/ui-contract.mdc)

### U0 — قرارداد و roadmap

- [x] [UI-CONTRACT.md](UI-CONTRACT.md) در ریشه
- [x] `.cursor/rules/ui-contract.mdc` + بند در [AGENTS.md](AGENTS.md)
- [x] فاز UI در [todo-v2.md](todo-v2.md) (این بخش)

### U1 — Hydration بدون flash

- [x] [Header.tsx](components/layout/Header.tsx): نام/آواتار/لینک ورود تا `authHydrated`
- [x] [HomeScreen.tsx](components/user/HomeScreen.tsx): هدر mini gated؛ حذف `animate-in` از سکشن emergency
- [x] [CitizenShell.tsx](components/layout/CitizenShell.tsx): `overflow-x-clip` روی `main`
- [x] امتیاز/عدد specialist در Home → `formatFaRating` / `formatFaNumber`

### U2 — موبایل (ریشه، نه پرده)

- [x] Header: نقش‌ها در viewport باریک (`sm` scroll داخل نوار یا متن کوتاه)
- [x] [CitizenSOSHero.tsx](components/user/CitizenSOSHero.tsx): contain تصویر absolute
- [x] chip `overflow-x-auto`: `max-w-full overscroll-x-contain` (Freelance، Lawyer، AI drawer)
- [x] حذف `overflow-x: hidden` از `body` در [globals.css](app/globals.css) پس از PASS 375px

### U3 — توکن آیکون

- [x] [lib/ui/icons.ts](lib/ui/icons.ts) + `AppIcon`
- [x] migrate: Header, BottomNav, CitizenSOSHero, SafePlacesSection, Profile (اولویت)

### U4 — QA فاز UI

- [x] پرامپت Copilot (پایین) + گزارش `updates/todo-v2/04-ui-contract-YYYY-MM-DD/`
- [ ] `qa-reports/ui-contract-YYYY-MM-DD.md` (پس از deploy؛ قالب: [qa-reports/ui-contract-TEMPLATE.md](qa-reports/ui-contract-TEMPLATE.md))

### پرامپت Copilot — فاز UI (375px)

```text
Base: https://aydad.ir — viewport 375px (Device Toolbar). مطابق UI-CONTRACT.md.

1) Incognito یا hard refresh پس از deploy.
2) /auth — اگر لاگین: ریدایرکت بدون فرم OTP.
3) /home — F5: بدون flash نام دمو؛ scroll افقی document = FAIL.
4) /profile — بدون flash «سارا»/۳ مخاطب؛ امتیاز مکان‌های امن فارسی.
5) document.documentElement.scrollWidth <= clientWidth در /home و /profile.
6) گزارش: updates/todo-v2/04-ui-contract-YYYY-MM-DD/ + qa-reports/ui-contract-YYYY-MM-DD.md
```

قالب پوشه: [updates/todo-v2/04-ui-contract/README.md](updates/todo-v2/04-ui-contract/README.md)

---

# بخش ۰ — بازخورد QA UI (`updates/01`)

منبع: [updates/01/](updates/01/) (متن + اسکرین‌شات).  
**دامنهٔ کپی:** برچسب‌های قابل‌مشاهدهٔ کاربر (شهروند / وکیل / لندینگ / هدر / ادمین نمایشی) — بدون تغییر مسیر URL یا نام تب فنی (`freelance`).  
**مدرک پروانه:** UX بدون لینک جعلی در همین بخش؛ آپلود واقعی فایل = فاز بعدی (اختیاری).

### UX0 — مدارک پیوست ادمین (`01/01`)

- [x] بدون `licenseDocumentUrl`: نمایش «مدرکی آپلود نشده» (نه لینک جعلی)
- [x] با URL: لینک واقعی + `documentName`
- [x] فیلد `licenseDocumentUrl` در [types/index.ts](types/index.ts) + [lib/consultants/mappers.ts](lib/consultants/mappers.ts)
- [ ] (بعداً) API آپلود پروانه + ذخیره روی `UPLOAD_ROOT` / `UPLOAD_LICENSES_DIR`

### UX1 — متن «فریلنسر» → «وکیل» (`01/02`)

- [x] [HomeScreen.tsx](components/user/HomeScreen.tsx): «وکلای فریلنسر» → «وکلا»
- [x] [FreelanceLawyersScreen.tsx](components/user/FreelanceLawyersScreen.tsx): عنوان بستر بدون «فریلنسری»
- [x] [Header.tsx](components/layout/Header.tsx): زیرعنوان + دکمه نقش
- [x] لندینگ / auth / پروفایل / Help / AI / LawyerApp / AdminDashboard (برچسب‌های فارسی نمایشی)
- [x] toast / نقش در [AppContext.tsx](context/AppContext.tsx)

### UX2 — ترتیب بلوک‌های اضطراری خانه (`01/03`)

- [x] [EmergencyQuickActions.tsx](components/user/EmergencyQuickActions.tsx): ترتیب = دکمه‌های اضطراری → **سایر هشدارها** → **گروه‌های پرریسک**

### UX3 — ترتیب کارت خدمات (`01/04`)

- [x] [FreelanceLawyersScreen.tsx](components/user/FreelanceLawyersScreen.tsx): حقوقی → روانشناسی → آموزش امنیت → بقیه

### UX4 — کنتراست بنر حمایتی (`01/05`)

- [x] بنر «شبکه جامع حمایتی» در خدمات: متن روشن‌تر + overlay برای خوانایی روی تصویر

### UX5 — جریان پرونده شهروند↔وکیل (`01/06`) — QA پس از deploy

- [ ] شهروند: ثبت پرونده → `POST /api/freelance/projects`
- [ ] وکیل: دیدن پروژه + ارسال پیشنهاد قیمت
- [x] شهروند: پذیرش پیشنهاد (پیاده‌سازی از طریق زیبال — QA پرود ⏳)
- [ ] ادمین: مشاهده در تب پروژه‌ها
- [ ] گزارش: `updates/todo-v2/` یا `qa-reports/`

### UX6 — پایداری موبایل / باگ‌های QA `updates/01/done` (۲۰۲۶-۱۱-۰۵)

- [x] هدر: هایلایت نقش از URL (`displayRole`) تا RouteSync — بدون فلش «شهروند» روی `/admin`
- [x] `applySessionFromApi`: نقش اولیه از pathname
- [x] `AuthBootstrap`: `completeAuthHydration` در `finally`
- [x] `showToast` با `useCallback` — قطع حلقه loading نمودار ادمین
- [x] تب کاربران: `refreshAdminPlatform` اگر لیست خالی
- [x] `/` لاگین‌شده: پیام انتقال به‌جای صفحه خالی؛ لوگو → `roleHomePath`
- [x] اسکلتون پایدار `/profile` تا hydrate
- [ ] پس از deploy: تأیید Copilot (پرش، users، charts، `/`)

### پرامپت Copilot — بخش ۰ (UI بازخورد)

```text
Base: https://aydad.ir — viewport 375px. پس از deploy.

1) /home — ترتیب: دکمه‌های اضطراری، سپس سایر هشدارها، سپس گروه‌های پرریسک.
2) /services — بنر خوانا؛ ترتیب کارت‌ها: حقوقی، روانشناسی، آموزش امنیت.
3) متن UI: «وکیل» نه «وکیل فریلنسر» در خانه/خدمات/هدر.
4) ادمین → تأیید مدارک: بدون فایل = «مدرکی آپلود نشده»؛ کلیک جعلی نباشد.
5) شهروند ثبت پرونده → وکیل پیشنهاد → پذیرش (اگر داده خالی است، seed/ثبت دستی).
```

---

# بخش ۴ — ثبت مدرک شخصی + بلاگ حرفه‌ای

**هدف:** «ثبت مدرک» = صندوق شخصی کاربر (بدون SMS/بله پیش‌فرض)؛ بلاگ با کاور، SEO و JSON-LD.

### EV0 — اسکیما مدرک

- [x] مدل `UserEvidence` + relation روی `User`
- [x] migration additive (`20261107090000_evidence_and_blog_seo`)
- [x] `lib/uploads/evidence.ts`

### EV1 — API مدرک

- [x] `POST /api/evidence` (multipart، بدون notify)
- [x] `GET /api/evidence`
- [x] `GET /api/evidence/files/[userId]/[filename]`

### EV2 — UI شهروند

- [x] `EmergencyQuickActions`: file picker + toast ذخیره شخصی
- [x] لیست مدارک در پروفایل

### BL0 — اسکیما بلاگ

- [x] `Post.metaTitle` / `Post.metaDescription`
- [x] types + mappers (`coverImage`, meta)

### BL1 — ادمین بلاگ

- [x] `POST /api/admin/blog/upload` + سرو فایل بلاگ
- [x] API create/patch: cover + slug + meta
- [x] فرم ادمین: کاور / SEO

### BL2 — صفحات عمومی + SEO/GEO

- [x] `/blog` لیست
- [x] `/blog/[slug]` + `generateMetadata` + JSON-LD Article
- [x] لینک از لندینگ/فوتر

### پرامپت Copilot — بخش ۴

```text
Base: https://aydad.ir — پس از deploy + migrate.

1) /home — «ثبت مدرک»: انتخاب فایل → toast ذخیره شخصی؛ مخاطب SMS/بله نگیرد.
2) /profile — لیست مدارک اخیر قابل مشاهده.
3) /admin/blog — مقاله با کاور + metaTitle/metaDescription.
4) /blog و /blog/{slug} — کاور، OG، JSON-LD Article در view-source.
```

---

# بخش ۵ — درگاه پرداخت زیبال (Zibal REST v1)

**هدف:** پرداخت مشاوره و حق‌الوکاله/پرونده؛ واریز خالص به کیف پول وکیل پس از کسر `SiteSettings.platformCommissionPercent`.

**وضعیت:** ✅ پیاده‌سازی در repo — ⏳ QA پرود + migrate سرور + IP پنل زیبال.

### ZP0 — env و تصمیم

- [x] `ZIBAL_MERCHANT` + `NEXT_PUBLIC_SITE_URL` در [env.example](env.example)
- [x] `lib/payment/siteBase.ts` (`NEXT_PUBLIC_SITE_URL` یا `NEXT_PUBLIC_APP_URL`)
- [ ] Runflare Secrets + IP whitelist پنل زیبال (پس از تیکت رانفلر)

### ZP1 — دیتابیس

- [x] مدل `PaymentTransaction` + migration `20261129120000_payment_zibal`
- [x] وضعیت مشاوره: `AWAITING_PAYMENT` → `PENDING` پس از PAID

### ZP2 — سرویس زیبال

- [x] [lib/zibal.ts](lib/zibal.ts): request / verify / تبدیل تومان→ریال

### ZP3 — API

- [x] `POST /api/payment/zibal/request`
- [x] `GET /api/payment/zibal/callback` + idempotent redirect و `fulfillPaidTransaction`

### ZP4 — UI

- [x] [app/payment/result/page.tsx](app/payment/result/page.tsx)
- [x] [lib/payment/client.ts](lib/payment/client.ts) — `startZibalPayment`
- [x] [BookingConsultationModal.tsx](components/user/BookingConsultationModal.tsx)
- [x] [MyCasesScreen.tsx](components/user/MyCasesScreen.tsx) — پرداخت پیشنهاد

### ZP5 — قوانین کسب‌وکار

- [x] `POST /api/consultation/requests` → **۴۰۲** (فقط از مسیر زیبال)
- [x] [lib/payment/fulfill.ts](lib/payment/fulfill.ts) — مشاوره / accept پیشنهاد
- [x] [lib/payment/walletCredit.ts](lib/payment/walletCredit.ts) — `WalletTransaction` نوع `credit` + `unsettledIncome`
- [x] `POST …/proposals/[id]/accept` فقط پس از `PaymentTransaction` با وضعیت `PAID`

### ZP6–ZP9 — تست و QA

- [ ] تست لوکال با `ZIBAL_MERCHANT=zibal` (موفق + ناموفق)
- [ ] تراکنش کوچک روی `aydad.ir`
- [ ] وکیل: `/lawyer/wallet` پس از پرداخت — ردیف واریز و افزایش موجودی
- [ ] گزارش: `qa-reports/part-5-YYYY-MM-DD.md`

### پرامپت Copilot — بخش ۵

```text
Base: https://aydad.ir — OTP دستی. (لوکال: ZIBAL_MERCHANT=zibal)

1) شهروند: رزرو مشاوره → درگاه تست زیبال → موفق → /payment/result + درخواست مشاوره PENDING.
2) وکیل: کیف پول — واریز credit (مبلغ پس از کسر کمیسیون ادمین).
3) /cases — پذیرش پیشنهاد با پرداخت → accepted + واریز کیف پول.
4) POST مستقیم /api/consultation/requests باید 402 بدهد.
5) qa-reports/part-5-YYYY-MM-DD.md
```

---

# بخش ۱ — امنیت شهروند: Emergency، مخاطبین، Bale

**هدف:** رویدادهای اضطراری و مخاطبین از DB + **SMS (تابان) سپس بله**؛ حذف mock برای کاربر لاگین‌شده؛ UX راهنمای بله مطابق [aydadpre](aydadpre/).

**سازوکار بله (مرجع aydadpre — جزئیات [پیوست G](#پیوست-g--بله-سازکار-env-و-qa)):**  
`lib/bale.ts` → `tapi.bale.ai`؛ هشدار به **شناسه عددی چت** هر مخاطب (`TrustedContact.baleUsername`، regex `^\d{5,15}$`) — نه `@username` و نه `BALE_CHAT_ID` به‌عنوان گیرندهٔ اضطراری. SMS کوتاه + لینک بازو (`NEXT_PUBLIC_BALE_BOT_URL`). رسانه: SMS/notify با `skipBale`، سپس `sendBaleMedia` به هر chat id.

### چک‌لیست پیاده‌سازی — بک‌اند

- [ ] Env روی Runflare (دستی): `BALE_BOT_TOKEN`, `BALE_ENABLED=true`, `NEXT_PUBLIC_BALE_BOT_URL`, `TABANSMS_EMERGENCY_*`, `UPLOAD_ROOT`, `MAX_UPLOAD_BYTES`, `PUBLIC_FILES_BASE_URL`
- [ ] در پنل بله: webhook → `https://aydad.ir/api/bale/webhook` (بعد از پورت route)
- [x] `lib/bale.ts` + `lib/emergency/*` (شامل **`VIDEO`**، fallback ویدئو → `document`)
- [x] `POST /api/emergency/sos`, `location`, `notify`, `media`
- [x] `GET/POST` `/api/trusted-contacts` + `[id]` + `toggle` — **سقف ۵**؛ فیلد `baleUsername` در API
- [x] `POST /api/bale/webhook` ← [aydadpre/app/api/bale/webhook/route.ts](aydadpre/app/api/bale/webhook/route.ts) (بازو → برگرداندن chat id برای مخاطب)
- [x] `POST /api/trusted-contacts/[id]/alert` ← aydadpre (هشدار تکی به یک مخاطب)
- [x] اتصال UI: `EmergencyQuickActions`, SOS در `AppContext`, Profile مخاطبین (API + فیلد بله)
- [x] `AppContext`: `trustedContacts` از API وقتی `isAuthenticated`؛ SOS از API
- [x] پاکسازی کامل mock رویدادها / `HiddenAudioCard` آپلود واقعی (ضبط مخفی + `UPLOAD_ROOT` + `/api/emergency/files`)

### چک‌لیست پیاده‌سازی — UI و راهنما (پورت از aydadpre)

مرجع UX: [aydadpre/components/TrustedContactForm.tsx](aydadpre/components/TrustedContactForm.tsx), [how-it-works](aydadpre/app/how-it-works/page.tsx).

- [x] [lib/trusted-contacts/client.ts](lib/trusted-contacts/client.ts): ارسال `baleUsername`؛ `baleChatId` در `apiContactToUi` / نوع `TrustedContact`
- [x] [ProfileAndContactsScreen.tsx](components/user/ProfileAndContactsScreen.tsx): فیلد بله، ویرایش مخاطب، لینک بازو، راهنما، هشدار آزمایشی
- [x] badge در لیست مخاطب: «بله فعال» / «بدون شناسه بله»
- [x] [HelpSupportModal.tsx](components/user/HelpSupportModal.tsx): FAQ بله
- [x] (اختیاری) لندینگ یا لینک «چگونه کار می‌کند» با همان FAQ؛ یا مسیر `/how-it-works`
- [x] دکمه «هشدار به همه» (تکی ✅ در پروفایل؛ جمعی: `POST /api/emergency/notify`)

### چک‌لیست QA (بعد از deploy)

**الزام:** [UI-CONTRACT.md](UI-CONTRACT.md) (بدون flash hydration، 375px بدون scroll افقی).

- [ ] ورود با `09126723365`؛ رفرش `/home` و `/profile` — نام/نقش واقعی بماند (نه کاربر دمو)
- [ ] مخاطب با شناسه بله + SOS + quick action (موقعیت یا رسانه)
- [ ] SMS هشدار شامل لینک بازو؛ پیام بله با لینک گوگل‌مپ (اگر chat id درست است)
- [ ] (پس از webhook) مخاطب `/start` در بازو → عدد در فرم ذخیره شود
- [ ] گزارش Copilot ذخیره شد

### دادهٔ تست پیشنهادی (به Copilot بدهید)

| فیلد | مقدار |
|------|--------|
| شماره لاگین | `09126723365` |
| مخاطب ۱ | نام: `تست امن یک`، موبایل واقعی، SOS فعال |
| مخاطب ۲ | نام: `تست بله`، همان موبایل یا دوم؛ **`baleUsername` = chat id عددی** (از بازو پس از استارت؛ نه نام کاربری) |
| بازو | لینک از `NEXT_PUBLIC_BALE_BOT_URL` یا داخل SMS اضطراری |

### پرامپت تست Copilot (بخش ۱) — کپی کنید

```text
تو در VS Code Simple Browser روی https://aydad.ir کار می‌کنی. کاربر OTP را دستی وارد می‌کند؛ بعد از لاگین ادامه بده.

1) https://aydad.ir/auth — ورود 09126723365.
2) https://aydad.ir/home — اسکرین داشبورد. F5 — کاربر همان شخص بماند.
3) پروفایل → مخاطبین امن: «تست امن یک» + «تست بله» با شناسه عددی بله (کاربر در چت می‌دهد). اسکرین فرم/لیست.
4) SOS یا اقدام سریع (موقعیت یا تصویر/ویدئو کوچک). اسکرین toast؛ در Network پاسخ media اگر baleError دارد ثبت کن.
5) /citizen باید به /home ریدایرکت شود.
6) خطاها: URL، انتظار، واقعیت، toast یا 4xx/5xx.
7) qa-reports/part-1-YYYY-MM-DD.md + اسکرین‌شات‌ها.
```

---

# بخش ۲ — پلتفرم: تنظیمات، مشاوران، مشاوره، بلاگ، ادمین

**هدف:** `SiteSettings` و پنل ادمین داینامیک؛ مشاوران از DB.

### چک‌لیست پیاده‌سازی

- [x] `GET /api/settings/public`, `PATCH /api/admin/settings`
- [x] `GET /api/consultants`, `GET/PATCH /api/consultant/me`, `status` (هم‌تراز apply موجود)
- [x] `GET /api/consultation/requests`؛ `POST` محدود به درگاه (۴۰۲) — ایجاد از `POST /api/payment/zibal/request`
- [x] `lib/consultation/notifyConsultant.ts` ← aydadpre (SMS + بله به `User.baleUsername` وکیل پس از درخواست مشاوره)
- [x] `GET /api/blog`, `GET /api/blog/[slug]`; admin blog CRUD
- [x] `GET /api/admin/events`, `[id]`, `users`, `stats` (+ `analytics` اگر در UI هست)
- [x] `GET/POST /api/admin/consultants`, `applications`
- [x] Wire: [AdminDashboard](components/admin/AdminDashboard.tsx)، مشاوره شهروند، footer/about
- [x] `AppContext`: `siteSettings`, `specialists`, `blogPosts`, `users` (ادمین) از API
- [x] پاکسازی mock: `initialSiteSettings`, `initialSpecialists`, `initialBlogPosts`, لیست users ادمین

### الزامات UI ([UI-CONTRACT.md](UI-CONTRACT.md))

- [x] بدون mock در UI برای `isAuthenticated` (فقط پس از `authHydrated` / API)
- [x] اعداد و مبالغ نمایشی فارسی (`lib/format/fa.ts`)
- [x] موبایل 375px بدون overflow افقی document
- [x] بدون `animate-in` روی لیست/داشبورد اصلی جدید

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

- [x] `/api/freelance/projects`, `/api/freelance/proposals`, `POST …/proposals`, `POST …/accept`
- [x] `/api/lawyer/wallet` (+ درخواست تسویه MVP؛ واریز خودکار از پرداخت زیبال در بخش ۵)
- [x] `GET /api/safe-places` + favorites (`/api/safe-places/favorites`)
- [x] API `AppNotification` + `NotificationsDrawer` + `AppContext` (لاگین)
- [x] `UserSecuritySettings` ↔ `SecuritySettingsModal` (`/api/user/security-settings`)
- [x] `POST /api/ai/chat` + `AIAssistantDrawer` (Gemini REST؛ graceful بدون `GEMINI_API_KEY`)
- [x] [proxy.ts](proxy.ts): محافظت `/home`, `/profile`, `/safety`, `/cases`, `/services`, `/lawyer/*`, `/admin/*` → redirect `/auth?next=…`
- [x] Wire `AppContext`: projects/proposals/wallet/notifications/security از API وقتی `isAuthenticated`
- [x] [SafePlacesSection.tsx](components/user/SafePlacesSection.tsx) از API + favorite
- [x] اسکریپت [scripts/seed-safe-places.ts](scripts/seed-safe-places.ts) (`npm run db:seed-safe-places`)
- [x] حذف کامل mock در `AppContext` (`data/mockData.ts` حذف؛ مهمان = داده خالی)
- [x] (اختیاری) mock فقط برای landing بدون لاگین — بازبینی نهایی

### الزامات UI ([UI-CONTRACT.md](UI-CONTRACT.md))

- [x] بدون mock در UI برای `isAuthenticated` (فقط پس از `authHydrated` / API) — فریلنس/اعلان/مکان امن
- [x] اعداد و مبالغ نمایشی فارسی (`lib/format/fa.ts`)
- [x] موبایل 375px بدون overflow افقی document
- [x] بدون `animate-in` روی لیست/داشبورد اصلی جدید — بازبینی `/lawyer/cases`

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

### تست با VS Code / Cursor (بعد از deploy)

1. **Simple Browser:** `Ctrl+Shift+P` → `Simple Browser: Show` → `https://aydad.ir`
2. **بدون لاگین:** باز کن `/admin` — باید به `/auth?next=/admin` برود (اسکرین‌شات).
3. **ورود OTP** با `09126723365` (کد را خودتان وارد کنید).
4. **مکان امن:** `/home` → بخش مکان‌های امن؛ اگر خالی است روی سرور یک‌بار `npm run db:seed-safe-places`. ستارهٔ علاقه‌مندی → Network `POST /api/safe-places/favorites`.
5. **فریلنس:** `/cases` یا خدمات — ثبت پروژه «پروژه QA بخش۳» → `POST /api/freelance/projects`؛ اعلان در زنگ Header.
6. **وکیل:** با حساب وکیل تأیید‌شده — `/lawyer/cases` پیشنهاد؛ `/lawyer/wallet` تسویه آزمایشی.
7. **تنظیمات امنیتی:** `/profile` → ذخیره → `PATCH /api/user/security-settings`
8. **دستیار:** `/home` → AI → یک سوال؛ بدون `GEMINI_API_KEY` پیام graceful.
9. viewport **375px** — بدون scroll افقی document در `/home` و `/profile`.

---

## پیوست A — مدل‌های Prisma

User, UserSecuritySettings, ConsultantProfile, SiteSettings, OtpCode, TrustedContact, EmergencyEvent, EmergencyNotification, Admin, Post, ConsultationRequest, FreelanceProject, Proposal, WalletTransaction, PaymentTransaction, SafePlace, SafePlaceFavorite, AppNotification.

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

**جریان ارسال (aydadpre / notify.ts):**

| مرحله | SMS | Bale |
|--------|-----|------|
| SOS / notify / sos | پترن `TABANSMS_EMERGENCY_*` یا متن + لینک بازو | متن `getEmergencyBaleTemplate` به chat id هر مخاطب فعال |
| `location` تکراری | همان | `skipBale: true` (فقط SMS در interval) |
| `media` | notify با `skipBale: true` | فایل + کپشن به هر chat id؛ ویدئو → `video` یا fallback `document` |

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

**پیاده‌شده در aydad9mehr:** `auth/*`, `consultants/apply`, emergency + trusted-contacts + webhook/alert + بخش ۲ + **بخش ۳ (freelance, wallet, safe-places, notifications, security, proxy)**.

| مسیر (aydadpre) | بخش |
|-----------------|-----|
| `POST/GET` `/api/auth/request-otp`, `verify-otp`, `me`, `logout` | B4 ✅ |
| `POST` `/api/bale/webhook` | ۱ ✅ |
| `POST` `/api/emergency/sos`, `location`, `notify`, `media` | ۱ ✅ |
| `GET/POST` `/api/trusted-contacts` | ۱ ✅ |
| `PUT/DELETE` `/api/trusted-contacts/[id]` | ۱ ✅ |
| `POST` `/api/trusted-contacts/[id]/toggle` | ۱ ✅ |
| `POST` `/api/trusted-contacts/[id]/alert` | ۱ ✅ |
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
| `freelance/projects`, proposals, accept | ۳ ✅ |
| `lawyer/wallet` | ۳ ✅ |
| `safe-places` + favorites | ۳ ✅ |
| notifications API | ۳ ✅ |
| `user/security-settings` | ۳ ✅ |
| `ai/chat` | ۳ ✅ (MVP) |
| `proxy.ts` (auth redirect) | ۳ ✅ |

---

## چک‌لیست QA — استایل و اعداد فارسی (production)

**ابزار:** VS Code Simple Browser روی `https://aydad.ir` + Copilot.  
**کد:** [lib/format/fa.ts](lib/format/fa.ts) (`toFaDigits`, `formatFaNumber`, `formatFaPhone` — فقط نمایش؛ input/API لاتین).  
**هم‌تراز فاز UI:** [UI-CONTRACT.md](UI-CONTRACT.md) — hydration، موبایل 375px، گزارش `updates/todo-v2/04-ui-contract-YYYY-MM-DD/`.

### چک‌لیست پیاده‌سازی

- [x] ماژول `lib/format/fa.ts`
- [x] شهروند: Home، Profile/مخاطبین، Safety، Cases/Services، SOS Hero
- [x] ادمین: کارت آمار، نمودارها، جداول، مبالغ
- [x] وکیل: کیف پول، پیشنهاد، رتبه، روز تحویل
- [x] `pb-28 md:pb-12` صفحات موبایل شهروند/وکیل؛ padding پایین ادمین
- [ ] بازبینی دستی پس از deploy (چک‌لیست Copilot پایین)

### چک‌لیست بازبینی تصویری (هر مسیر)

| مسیر | تم / RTL | padding پایین | اعداد فارسی | بدون flash hydration | border/surface |
|------|----------|---------------|-------------|----------------------|----------------|
| `/`, `/auth` | | N/A | OTP input لاتین OK | | |
| `/home`, `/safety`, `/profile`, `/cases`, `/services` | | | | F5 بدون نام دمو | |
| `/lawyer/*` | | | | | |
| `/admin` و تب‌ها | | | | | |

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
5. Bale: `BALE_BOT_TOKEN`, `BALE_ENABLED`, `NEXT_PUBLIC_BALE_BOT_URL`؛ پس از deploy webhook → `/api/bale/webhook`.
6. smoke: `https://aydad.ir/api/auth/me` (با کوکی), `https://aydad.ir/auth`, `https://aydad.ir/home`.
7. (بخش ۳) `npm run db:seed-safe-places` روی shell سرور.
8. (بخش ۵) `ZIBAL_MERCHANT`، `NEXT_PUBLIC_SITE_URL`؛ migration `payment_zibal`؛ IP پنل زیبال؛ smoke پرداخت تست.
9. پس از deploy UI: Incognito viewport **375px** + hard refresh؛ گزارش [فاز UI U4](#u4--qa-فاز-ui) در `updates/todo-v2/04-ui-contract-YYYY-MM-DD/`.

---

## پیوست G — بله: سازکار، env و QA

### Env (هم‌تراز [aydadpre/env.example](aydadpre/env.example))

| متغیر | نقش |
|--------|------|
| `BALE_BOT_TOKEN` | توکن بازوی آیداد |
| `BALE_ENABLED` | `true` / `1` برای ارسال؛ غیرفعال → `skipped` در لاگ |
| `BALE_CHAT_ID` | فقط fallback وقتی `targetChatId` ندهید — **اضطراری از chat id مخاطب است** |
| `NEXT_PUBLIC_BALE_BOT_URL` | لینک وب‌چت بازو در SMS و دکمه UI (مثال aydadpre: `https://web.bale.ai/chat?uid=…`) |
| `TABANSMS_EMERGENCY_PATTERN_CODE` + `TABANSMS_EMERGENCY_VAR_*` | SMS کوتاه هشدار (جدا از متن بله) |

### فایل‌های مرجع aydadpre → aydad9mehr

| aydadpre | وضعیت در aydad9mehr |
|----------|---------------------|
| [lib/bale.ts](aydadpre/lib/bale.ts) | ✅ پورت شده |
| [lib/emergency/notify.ts](aydadpre/lib/emergency/notify.ts) | ✅ |
| [lib/emergency/smsTemplates.ts](aydadpre/lib/emergency/smsTemplates.ts) | ✅ (`BALE_BOT_URL` در SMS) |
| [app/api/bale/webhook/route.ts](aydadpre/app/api/bale/webhook/route.ts) | ✅ |
| [components/TrustedContactForm.tsx](aydadpre/components/TrustedContactForm.tsx) | ✅ (پروفایل شهروند) |
| [app/how-it-works/page.tsx](aydadpre/app/how-it-works/page.tsx) | ✅ `/how-it-works` + HelpSupport |
| [lib/consultation/notifyConsultant.ts](aydadpre/lib/consultation/notifyConsultant.ts) | ✅ بخش ۲ |

### QA دستی بله (production)

1. مخاطب بازو را باز کند (`/start`) — پس از webhook، عدد chat را بگیرد و در فرم مخاطب ذخیره کند.  
2. کاربر SOS بزند — مخاطب SMS + پیام بله با لینک مپ بگیرد.  
3. ارسال تصویر/ویدئو — در بله فایل + کپشن؛ اگر `baleError` در JSON، در گزارش QA ثبت شود.  
4. بدون شناسه عددی — فقط SMS (متن شامل لینک بازو)؛ بله به آن مخاطب نمی‌رود.

---

## نگاشت قدیم B5–B8 → سه بخش

| قبلی | بخش جدید |
|------|-----------|
| B5 emergency + contacts | **بخش ۱** |
| B6 settings + consultants + blog + admin | **بخش ۲** |
| B7 freelance + wallet | **بخش ۳** (+ واریز زیبال **بخش ۵**) |
| B8 safe-places + notifications + security + AI + mock + middleware | **بخش ۳** |
| پرداخت آنلاین | **بخش ۵** |
