'use client';

import { AuthShell } from '@/components/auth/AuthShell';
import { AuthLoginForm } from '@/components/auth/AuthLoginForm';

export default function AuthLoginPage() {
  return (
    <AuthShell
      title="ورود یا شروع با موبایل"
      subtitle="یک شماره برای شهروندان کافی است. وکلا از مسیر جداگانه عضویت می‌کنند."
    >
      <AuthLoginForm />
    </AuthShell>
  );
}
