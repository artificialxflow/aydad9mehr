import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth/require-admin";
import { eventTypeLabelFa } from "@/lib/admin/eventTypeLabels";
import { toFaDigits } from "@/lib/format/fa";

export async function GET() {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const events = await prisma.emergencyEvent.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true, type: true, typeLabelFa: true },
      orderBy: { createdAt: "asc" },
    });

    const dayKey = (d: Date) =>
      d.toLocaleDateString("fa-IR", { month: "short", day: "numeric" });

    const dailyMap = new Map<string, number>();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      dailyMap.set(dayKey(d), 0);
    }
    for (const ev of events) {
      const key = dayKey(ev.createdAt);
      dailyMap.set(key, (dailyMap.get(key) ?? 0) + 1);
    }
    const dailyTrend = [...dailyMap.entries()].map(([label, count]) => ({
      label,
      count,
    }));

    const hourlyCounts = new Array(24).fill(0) as number[];
    for (const ev of events) {
      hourlyCounts[ev.createdAt.getHours()] += 1;
    }

    let peakStart = 0;
    let peakEnd = 0;
    let peakSum = 0;
    for (let start = 0; start < 24; start++) {
      for (let len = 1; len <= 5 && start + len <= 24; len++) {
        const sum = hourlyCounts
          .slice(start, start + len)
          .reduce((a, b) => a + b, 0);
        if (sum > peakSum) {
          peakSum = sum;
          peakStart = start;
          peakEnd = start + len - 1;
        }
      }
    }

    const peakHoursLabel =
      peakSum > 0
        ? `اوج حوادث: ${toFaDigits(String(peakStart).padStart(2, "0"))}:۰۰ تا ${toFaDigits(String(peakEnd).padStart(2, "0"))}:۰۰`
        : null;

    const hourlyDistribution = [6, 7, 8, 12, 13, 14, 15, 16, 17, 21, 22].map(
      (h) => ({
        hour: `${String(h).padStart(2, "0")}:00`,
        count: hourlyCounts[h] ?? 0,
      }),
    );

    const typeMap = new Map<string, number>();
    for (const ev of events) {
      const label = eventTypeLabelFa(ev.type, ev.typeLabelFa);
      typeMap.set(label, (typeMap.get(label) ?? 0) + 1);
    }
    const byType = [...typeMap.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);

    return NextResponse.json({
      eventsLast30DaysTotal: events.length,
      dailyTrend,
      hourlyDistribution,
      peakHoursLabel,
      byType,
    });
  } catch (error) {
    console.error("[admin/analytics]", error);
    return NextResponse.json({ error: "خطا در بارگذاری آمار نمودارها" }, { status: 500 });
  }
}
