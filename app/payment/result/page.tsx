"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { toFaDigits } from "@/lib/format/fa";
import { iconSizeClass } from "@/lib/ui/icons";
import { CheckCircle, XCircle, Home, RotateCcw } from "lucide-react";

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status");
  const trackId = searchParams.get("trackId");
  const ref = searchParams.get("ref");
  const message = searchParams.get("message");

  const success = status === "success";

  return (
    <main className="min-h-screen bg-background text-foreground px-3.5 py-8 pb-28 max-w-md mx-auto">
      <div className="bg-surface-2 border border-border rounded-3xl p-6 text-right space-y-4">
        <div className="flex justify-center">
          {success ? (
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <CheckCircle className={iconSizeClass("lg")} />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center">
              <XCircle className={iconSizeClass("lg")} />
            </div>
          )}
        </div>

        <div className="text-center space-y-1">
          <h1 className="text-lg font-bold">
            {success ? "پرداخت با موفقیت انجام شد" : "پرداخت ناموفق یا لغو شد"}
          </h1>
          {message && !success && (
            <p className="text-xs text-muted-2 leading-relaxed">{message}</p>
          )}
        </div>

        {(trackId || ref) && (
          <dl className="text-xs space-y-2 bg-background border border-border rounded-2xl p-3">
            {trackId && (
              <div className="flex justify-between gap-2">
                <dt className="text-muted-2">کد پیگیری درگاه</dt>
                <dd className="text-foreground font-bold">{toFaDigits(trackId)}</dd>
              </div>
            )}
            {ref && success && (
              <div className="flex justify-between gap-2">
                <dt className="text-muted-2">شماره پیگیری بانکی</dt>
                <dd className="text-emerald-400 font-bold">{toFaDigits(ref)}</dd>
              </div>
            )}
          </dl>
        )}

        <div className="flex flex-col gap-2 pt-2">
          <Link
            href="/home"
            className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-center text-sm font-bold flex items-center justify-center gap-2"
          >
            <Home className={iconSizeClass("sm")} />
            بازگشت به خانه
          </Link>
          {!success && (
            <Link
              href="/services"
              className="w-full py-3 rounded-xl bg-surface border border-border text-center text-sm text-muted hover:text-foreground flex items-center justify-center gap-2"
            >
              <RotateCcw className={iconSizeClass("sm")} />
              تلاش مجدد
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background max-w-md mx-auto px-3.5 py-8">
          <p className="text-center text-sm text-muted-2">در حال بارگذاری…</p>
        </main>
      }
    >
      <PaymentResultContent />
    </Suspense>
  );
}