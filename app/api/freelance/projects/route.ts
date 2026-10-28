import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { dbProjectToUi } from "@/lib/freelance/mappers";

const projectInclude = {
  client: { select: { displayName: true, phone: true } },
} as const;

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const isLawyer = user.role === "LAWYER" && user.consultantProfile;
    const rows = await prisma.freelanceProject.findMany({
      where: isLawyer
        ? { status: { in: ["open", "in_progress"] } }
        : { OR: [{ clientUserId: user.id }, { status: "open" }] },
      include: projectInclude,
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      projects: rows.map((r) => dbProjectToUi(r)),
    });
  } catch (error) {
    console.error("[freelance/projects GET]", error);
    return NextResponse.json({ error: "خطا در بارگذاری پروژه‌ها" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { title, description, category, budget, deadline, urgency } = body;

    if (!String(title || "").trim() || !String(description || "").trim()) {
      return NextResponse.json({ error: "عنوان و توضیحات الزامی است" }, { status: 400 });
    }

    const budgetNum = Number(budget);
    if (!Number.isFinite(budgetNum) || budgetNum < 0) {
      return NextResponse.json({ error: "بودجه معتبر نیست" }, { status: 400 });
    }

    let deadlineDate: Date | null = null;
    if (deadline) {
      const d = new Date(String(deadline));
      if (!Number.isNaN(d.getTime())) deadlineDate = d;
    }

    const row = await prisma.freelanceProject.create({
      data: {
        clientUserId: user.id,
        title: String(title).trim(),
        description: String(description).trim(),
        category: String(category || "عمومی").trim(),
        budget: Math.round(budgetNum),
        deadline: deadlineDate,
        urgency: String(urgency || "normal"),
        status: "open",
      },
      include: projectInclude,
    });

    await prisma.appNotification.create({
      data: {
        userId: user.id,
        title: "پروژه ثبت شد",
        message: `پروژه «${row.title}» برای دریافت پیشنهاد وکلا منتشر شد.`,
        type: "system",
      },
    });

    return NextResponse.json({ project: dbProjectToUi(row) });
  } catch (error) {
    console.error("[freelance/projects POST]", error);
    return NextResponse.json({ error: "خطا در ثبت پروژه" }, { status: 500 });
  }
}
