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
- [x] `/` ← HomeScreen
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

## فاز ۶ — خارج از اسکوپ فعلی

- [ ] اتصال API واقعی
- [ ] Auth / middleware واقعی
- [ ] Gemini واقعی
- [ ] Persistence
