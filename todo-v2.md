# بک‌اند آیداد (aydad9mehr) — فازبندی v2

مرجع پیاده‌سازی آینده: [aydadpre/](aydadpre/) (SMS تابان، Bale، OTP، emergency API).  
اسکیما هدف: [prisma/schema.prisma](prisma/schema.prisma) — سازگار با Postgres production موجود + جداول جدید additive.

**خارج از اسکوپ این سند تا پایان B2:** پیاده‌سازی `app/api/*` و اتصال فرانت به API.

---

## فاز B0 — آماده‌سازی و طراحی

- [x] بررسی فرانت ([types/index.ts](types/index.ts), mock، UI شهروند/وکیل/ادمین)
- [x] هم‌ترازی env با [aydadpre/env.example](aydadpre/env.example) / production
- [x] طراحی Prisma جامع
- [x] ایجاد [todo-v2.md](todo-v2.md)

---

## فاز B1 — Env و Prisma bootstrap

- [x] [env.example](env.example) (فقط نام متغیرها، بدون `#`)
- [ ] `.env` محلی از روی `env.example` (دستی — در git نیاید)
- [x] وابستگی `prisma` / `@prisma/client` و اسکریپت‌ها در [package.json](package.json)
- [x] [prisma/schema.prisma](prisma/schema.prisma)
- [x] `npx prisma validate`
- [x] `npx prisma generate`

### متغیرهای env (همان aydadpre)

`HOST`, `PORT`, `NODE_ENV`, `NEXT_PUBLIC_SITE_URL`, `DATABASE_URL`, `DATABASE_URL_REMOTE`,  
`TABANSMS_*` (OTP + emergency pattern), `AUTH_SECRET`, `JWT_SECRET`, `JWT_EXPIRES_IN`,  
`PRISMA_CLIENT_ENGINE_TYPE`, `OTP_EXPIRATION_MINUTES`, `BCRYPT_SALT_ROUNDS`,  
`ENABLE_DEV_BYPASS`, `MASTER_OTP_CODE`, `BALE_*`, `TELEGRAM_*`, `NEXT_PUBLIC_*`.

**بعداً (AI):** `GEMINI_API_KEY` — هنگام پیاده‌سازی دستیار هوشمند.

**امنیت:** مقادیر [aydadpre/.env.production](aydadpre/.env.production) را commit نکنید.

---

## فاز B2 — Migration additive روی DB production

**قبل از اجرا:** بکاپ DB؛ ترجیحاً ابتدا روی `DATABASE_URL_REMOTE` یا staging.

- [ ] `npx prisma migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel prisma/schema.prisma --script > prisma/migrations/_draft_additive.sql`
- [ ] بازبینی SQL: فقط `ADD COLUMN` / `CREATE TABLE` — بدون `DROP` روی ستون‌های در حال استفاده
- [ ] `npx prisma migrate dev --name aydad9mehr_additive` (محلی) یا `migrate deploy` (سرور) پس از تأیید
- [ ] `npx prisma db pull` و مقایسه با schema (sanity)
- [ ] seed اختیاری: `SiteSettings` id=`default`, `SafePlace` از mock UI
- [ ] مستند کردن rollback در صورت شکست migration

**ستون‌های جدید روی جداول موجود (خلاصه):**

| جدول | فیلدهای جدید |
|------|----------------|
| User | role, displayName, nationalId, avatarUrl, isVerified |
| TrustedContact | priority, receiveSos, @@unique(userId, phone) |
| EmergencyEvent | typeLabelFa, details, severity, media URLs, counts, resolvedAt, updatedAt |
| SiteSettings | policePhone, socialEmergencyPhone, emergencyPhone, sms/ai/commission |
| Post | author, views, readTimeMinutes |
| ConsultantProfile | email, barLicenseNumber, hourlyRate, consultationFeeFlat, experienceYears, completedCasesCount, specialties, documentName |
| ConsultationRequest | consultationType, scheduledAt, fee, notes |

**جداول جدید:** UserSecuritySettings, FreelanceProject, Proposal, WalletTransaction, SafePlace, SafePlaceFavorite, AppNotification.

---

## فاز B3 — پورت لایه مشترک از aydadpre

- [x] `lib/prisma.ts`
- [x] `lib/tabanSms.ts` (همان env)
- [ ] `lib/bale.ts`
- [x] `lib/auth/jwt.ts`, `otp.ts`, `server.ts` (cookie `aydad_token`)
- [ ] `lib/emergency/notify.ts`, `smsTemplates.ts`, `clientActions.ts`
- [x] `bcryptjs`, `jsonwebtoken` در dependencies

---

## فاز B4 — API احراز هویت

- [x] `POST /api/auth/request-otp`
- [x] `POST /api/auth/verify-otp`
- [x] `GET /api/auth/me`
- [x] `POST /api/auth/logout`
- [x] `POST /api/consultants/apply` (وکیل)
- [x] اتصال صفحات [`/auth`](app/(auth)/auth/page.tsx) و [`/auth/lawyer`](app/(auth)/auth/lawyer/page.tsx) به API OTP

---

## فاز B5 — API اضطرار و مخاطبین

- [ ] `POST /api/emergency/sos`
- [ ] `POST /api/emergency/location`
- [ ] `POST /api/emergency/notify`
- [ ] `POST /api/emergency/media`
- [ ] CRUD `/api/trusted-contacts` (سقف ۵ مخاطب)
- [ ] اتصال CitizenSOSHero, EmergencyQuickActions, Profile

---

## فاز B6 — تنظیمات، مشاوره، بلاگ، ادمین

- [ ] `GET /api/settings/public`, `PATCH /api/admin/settings`
- [ ] `GET /api/consultants`, consultant apply/status, admin consultants
- [ ] `/api/consultation/requests`
- [ ] `/api/blog`, `/api/admin/blog`, events, users, stats
- [ ] اتصال پنل [AdminDashboard](components/admin/AdminDashboard.tsx)

---

## فاز B7 — مارکت‌پلیس فریلنس و کیف پول

- [ ] `/api/freelance/projects`, proposals, accept
- [ ] `/api/lawyer/wallet` (WalletTransaction)
- [ ] اتصال [FreelanceLawyersScreen](components/user/FreelanceLawyersScreen.tsx), [LawyerApp](components/lawyer/LawyerApp.tsx)

---

## فاز B8 — تکمیلی

- [ ] `GET /api/safe-places` + favorites
- [ ] `AppNotification` API + NotificationsDrawer
- [ ] `UserSecuritySettings` sync با SecuritySettingsModal
- [ ] `GEMINI_API_KEY` + AIAssistantDrawer
- [ ] حذف mock از [data/mockData.ts](data/mockData.ts) به‌تدریج
- [ ] middleware محافظت مسیرهای citizen/lawyer/admin

---

## پیوست A — مدل‌های Prisma

User, UserSecuritySettings, ConsultantProfile, SiteSettings, OtpCode, TrustedContact, EmergencyEvent, EmergencyNotification, Admin, Post, ConsultationRequest, FreelanceProject, Proposal, WalletTransaction, SafePlace, SafePlaceFavorite, AppNotification.

---

## پیوست B — mapping نوع رویداد (فرانت ↔ DB ↔ SMS)

| فرانت `EventType` | DB `EmergencyEvent.type` | SMS/Bale (aydadpre) |
|-------------------|--------------------------|---------------------|
| SOS | SOS | SOS |
| LOCATION | LOCATION | LOCATION |
| IMAGE | IMAGE | IMAGE |
| AUDIO | AUDIO | AUDIO |
| THREAT | THREAT / CAR_THREAT | THREAT / CAR_THREAT |
| HELP_WOMEN | HELP_WOMEN | HELP_WOMEN |
| HELP_ELDERLY | HELP_ELDERLY | HELP_ELDERLY |
| SHAKE | SHAKE | SHAKE |
| STALKING | STALKING | STALKING |
| HARASSMENT | HARASSMENT | (متن سفارشی) |
| ACCIDENT | ACCIDENT | ACCIDENT |

ویدئو در API aydadpre: `VIDEO` — در فرانت mock به‌صورت AUDIO/IMAGE نگه داشته شده؛ در API یکسان‌سازی شود.

---

## پیوست C — نقش کاربر

| فرانت `UserRole` | DB |
|------------------|-----|
| citizen | User.role=CITIZEN |
| lawyer | User.role=LAWYER + ConsultantProfile |
| admin | User.role=ADMIN + Admin |

---

## پیوست D — نقشه API مرجع (aydadpre)

| دامنه | مسیر |
|--------|------|
| Auth | `/api/auth/*` |
| Emergency | `/api/emergency/*` |
| Contacts | `/api/trusted-contacts/*` |
| Settings | `/api/settings/public`, `/api/admin/settings` |
| Consultants | `/api/consultants`, `/api/consultant/*`, `/api/admin/consultants` |
| Consultation | `/api/consultation/requests` |
| Blog | `/api/blog`, `/api/admin/blog` |
| Admin | `/api/admin/events`, `/api/admin/users`, `/api/admin/stats` |
