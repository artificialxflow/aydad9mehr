# مهاجرت فرانت `aydad05mehr-main` → Next.js (پروژه جاری)

هدف: پیاده‌سازی کامل UI پروتوتایپ در سطح فرانت (mock)، بدون اتصال بک‌اند واقعی.

---

## فاز ۰ — آماده‌سازی پروژه

- [x] نصب `lucide-react`
- [x] پورت CSS تم تیره + انیمیشن‌ها به `app/globals.css`
- [x] نگه‌داشتن فونت Vazirmatn محلی + `lang="fa"` / `dir="rtl"`
- [x] کپی تصاویر به `public/images/`
- [x] ساخت ساختار `components/`، `context/`، `data/`، `types/`

## فاز ۱ — اسکلت مشترک (Shared Shell)

- [x] پورت `types/index.ts`
- [x] پورت `data/mockData.ts`
- [x] پورت `AppContext` به‌صورت Client Provider
- [x] Provider در `app/layout.tsx`
- [x] پورت `Header`، `BottomNav`، `ToastContainer`
- [x] پورت مودال‌های سراسری: SOS، Auth، NewProject، Booking
- [x] mount کردن مودال‌های یتیم (Notifications، Companion، Help، ServiceDetail، PersonalInfo، Security، ActivityHistory)

## فاز ۲ — روت‌های شهروند

- [x] `app/(citizen)/layout.tsx` — Header + BottomNav با Link
- [x] `/home` ← HomeScreen
- [x] `/safety` ← SafetyMapScreen
- [x] `/services` ← FreelanceLawyersScreen
- [x] `/cases` ← MyCasesScreen
- [x] `/profile` ← ProfileAndContactsScreen
- [x] ناوبری URL-based (deep link / refresh)
- [x] تست جریان‌های UI شهروند

## فاز ۳ — پنل وکیل

- [x] `app/(lawyer)/lawyer/layout.tsx` + bottom nav وکیل
- [x] `/lawyer/cases`
- [x] `/lawyer/contracts`
- [x] `/lawyer/consultations`
- [x] `/lawyer/wallet`
- [x] `/lawyer/profile`
- [x] مودال‌های داخلی وکیل

## فاز ۴ — پنل ادمین

- [x] `app/(admin)/admin/layout.tsx` + sub-nav
- [x] `/admin`
- [x] `/admin/events`
- [x] `/admin/specialists`
- [x] `/admin/freelance`
- [x] `/admin/users`
- [x] `/admin/blog`
- [x] `/admin/settings`
- [x] جزئیات/مودال‌های inline ادمین

## فاز ۵ — یکپارچه‌سازی نقش و پولیش

- [x] role switcher دمو در Header + همگام‌سازی با مسیر
- [x] حالت `viewDeviceFrame`
- [x] اصلاح تصویرها، RTL، فونت
- [x] عدم ورود deps بلااستفاده مبدأ
- [x] `npm run build` بدون خطا

## فاز ۷ — لندینگ، ورود/ثبت‌نام، نقش‌دهی ادمین

- [x] صفحه خوش‌آمد `/` شبیه طرح (هیرو، CTA ورود/ثبت‌نام، امکانات)
- [x] خانه شهروند منتقل به `/home`
- [x] Auth: ورود + ثبت‌نام شهروند + ثبت‌نام فریلنسر (بدون ثبت‌نام مدیر)
- [x] `addUser` / `updateUserRole` / `isAuthenticated` در Context
- [x] تغییر نقش کاربر در پنل ادمین (شهروند / فریلنسر / مدیر)
- [x] UI auth با گرادیان هم‌سبک لندینگ

## فاز ۸ — حالت روز / شب (Theme)

### فاز T0 — بستر تم
- [x] تعریف پالت شب و روز در `globals.css` با CSS variables
- [x] اتصال توکن‌ها به `@theme` تیل‌ویند
- [x] ساخت `ThemeProvider` / `useTheme`
- [x] پیش‌فرض `dark` روی `<html>`
- [x] ذخیره انتخاب در `localStorage` (`aydad-theme`)
- [x] جلوگیری از flash با اسکریپت قبل از hydrate
- [x] اسکرول‌بار و `body` وابسته به متغیرها

### فاز T1 — سوئیچر UI
- [x] دکمه روز/شب در `Header`
- [x] دکمه در لندینگ
- [x] کنترل در پروفایل

### فاز T2 — اسکلت + لندینگ + Auth
- [x] `CitizenShell`, `Header`, `BottomNav`
- [x] layoutهای lawyer/admin
- [x] `WelcomeLanding`
- [x] صفحات `/auth` و `/auth/lawyer` (جایگزین مودال ورود)
- [x] `ToastContainer`

### فاز T3 — شهروند + مودال‌ها
- [x] صفحات شهروند با توکن‌های semantic
- [x] مودال‌های سراسری و محلی

### فاز T4 — وکیل + ادمین
- [x] `LawyerApp`
- [x] `AdminDashboard`

### فاز T5 — پولیش
- [x] کنتراست متن اکسنت در حالت روز
- [x] متن سفید روی دکمه‌های رنگی حفظ شد
- [x] `npm run build` بدون خطا

## فاز ۶ — خارج از اسکوپ فعلی

- [ ] اتصال API واقعی
- [ ] Auth / middleware واقعی
- [ ] Gemini واقعی
- [ ] Persistence

## فاز ۹ — SOS یک‌مرحله + parity ظاهری aydadpre

هدف: لمس طولانی ۳ ثانیه روی خانه، bottom sheet تأیید، اقدامات اضطراری در تب امنیت (mock).

### E1 — Context و state ماشین SOS

- [x] `sosPhase` و `beginSOSHold` / `cancelSOSHold` / `commitSOS` / `cancelSOS`
- [x] `silentSOS` و `autoRecordAudioOnSOS` در Context
- [x] `commitSOS`: رویداد، toast، ضبط خودکار در صورت تنظیم
- [x] `sosConfirmSheetOpen` + `setSosConfirmSheetOpen` / `dismissSosConfirmSheet`

### E2 — CitizenSOSHero روی خانه

- [x] کامپوننت `CitizenSOSHero.tsx` (hold ۳ث + progress)
- [x] نوار GPS / باطری
- [x] حالت dispatched روی کارت هیرو
- [x] یکپارچه‌سازی `HomeScreen` + CTA «همه اقدامات اضطراری» → `/safety`

### E3 — SOSConfirmSheet

- [x] refactor `SOSModal` → bottom sheet (بدون countdown دوم)
- [x] به‌روزرسانی `AppProviders`

### E4 — تب امنیت (parity)

- [x] `EmergencyQuickActions.tsx` (لوکیشن، مدیا، پرریسک، سایر)
- [x] `CarDangerCard.tsx`
- [x] `EmergencyContactsStrip.tsx`
- [x] به‌روزرسانی `SafetyMapScreen` (حذف `triggerSOS` از ردیف تماس)

### E5 — تنظیمات امنیت

- [x] `SecuritySettingsModal` متصل به Context برای silent / auto-record

### E6 — QA

- [x] تم روز/شب و `viewDeviceFrame` / z-index
- [x] `npm run build` بدون خطا

### E7 — خارج از اسکوپ (بعداً)

- [ ] پورت API اضطراری از `aydadpre`
- [ ] صفحه `request-status`
- [ ] PWA install + badge مخاطبین در هدر

## فاز ۱۰ — داشبورد یک‌صفحه شهروند (اضطرار بدون ناوبری)

- [x] ادغام اقدامات اضطراری در `/home` (SOS، toggles، گرید، تماس، مکان امن)
- [x] حذف تب «امنیت» از bottom nav؛ `/safety` → redirect به `/home#emergency`
- [x] مخفی شدن bottom nav هنگام SOS فعال
- [x] بخش جمع‌شونده «سایر خدمات» برای AI، وکیل، خدمات غیرفوری
- [x] `npm run build` بدون خطا
