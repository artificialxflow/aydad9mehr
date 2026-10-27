import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { MAX_TRUSTED_CONTACTS } from "@/lib/constants/trustedContacts";

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("09") && digits.length === 11) return digits;
  if (digits.startsWith("9") && digits.length === 10) return `0${digits}`;
  if (digits.startsWith("98") && digits.length === 12)
    return `0${digits.slice(2)}`;
  if (digits.startsWith("+98") && digits.length === 13)
    return `0${digits.slice(3)}`;
  return phone;
}

function validatePhone(phone: string): boolean {
  const normalized = normalizePhone(phone);
  const iranianPattern = /^09\d{9}$/;
  return iranianPattern.test(normalized);
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const contacts = await prisma.trustedContact.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ contacts });
  } catch (error) {
    console.error("Error fetching trusted contacts:", error);
    return NextResponse.json(
      { error: "خطا در دریافت مخاطبین" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, phone, baleUsername, relation, receiveSos, priority } = body;

    if (!name || !phone || !relation) {
      return NextResponse.json(
        { error: "نام، شماره تلفن و رابطه الزامی است" },
        { status: 400 },
      );
    }

    if (name.trim().length < 2) {
      return NextResponse.json(
        { error: "نام باید حداقل 2 کاراکتر باشد" },
        { status: 400 },
      );
    }

    const normalizedPhone = normalizePhone(phone);
    if (!validatePhone(normalizedPhone)) {
      return NextResponse.json(
        { error: "شماره تلفن معتبر نیست (فرمت: 09xxxxxxxxx)" },
        { status: 400 },
      );
    }

    // بررسی تعداد مخاطبین
    const currentCount = await prisma.trustedContact.count({
      where: { userId: user.id },
    });

    if (currentCount >= MAX_TRUSTED_CONTACTS) {
      return NextResponse.json(
        { error: `حداکثر ${MAX_TRUSTED_CONTACTS} مخاطب می‌توانید اضافه کنید` },
        { status: 400 },
      );
    }

    // بررسی تکراری نبودن شماره
    const existingContact = await prisma.trustedContact.findFirst({
      where: {
        userId: user.id,
        phone: normalizedPhone,
      },
    });

    if (existingContact) {
      return NextResponse.json(
        { error: "این شماره تلفن قبلاً اضافه شده است" },
        { status: 400 },
      );
    }

    const receive = receiveSos !== undefined ? Boolean(receiveSos) : true;

    const contact = await prisma.trustedContact.create({
      data: {
        userId: user.id,
        name: name.trim(),
        phone: normalizedPhone,
        baleUsername: baleUsername ? String(baleUsername).trim() : null,
        relation,
        priority:
          typeof priority === "number" && priority > 0 ? priority : currentCount + 1,
        receiveSos: receive,
        isActive: receive,
      },
    });

    return NextResponse.json({ contact }, { status: 201 });
  } catch (error) {
    console.error("Error creating trusted contact:", error);
    return NextResponse.json(
      { error: "خطا در اضافه کردن مخاطب" },
      { status: 500 },
    );
  }
}
