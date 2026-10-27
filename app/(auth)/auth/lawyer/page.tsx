'use client';

import { AuthShell } from '@/components/auth/AuthShell';
import { LawyerRegisterForm } from '@/components/auth/LawyerRegisterForm';

export default function AuthLawyerPage() {
  return (
    <AuthShell
      title="عضویت وکیل / فریلنسر"
      subtitle="پس از بررسی پروانه توسط ادمین، حساب شما فعال می‌شود."
    >
      <LawyerRegisterForm />
    </AuthShell>
  );
}
