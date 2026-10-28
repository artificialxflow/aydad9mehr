import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { isValidBaleChatId } from "@/lib/constants/bale";
import { prisma } from "@/lib/prisma";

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
  return /^09\d{9}$/.test(normalized);
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const contact = await prisma.trustedContact.findFirst({
      where: { id, userId: user.id },
    });

    if (!contact) {
      return NextResponse.json({ error: "مخاطب یافت نشد" }, { status: 404 });
    }

    return NextResponse.json({ contact });
  } catch (error) {
    console.error("Error fetching trusted contact:", error);
    return NextResponse.json(
      { error: "خطا در دریافت مخاطب" },
      { status: 500 },
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { name, phone, baleUsername, relation, isActive, receiveSos } = body;

    const existingContact = await prisma.trustedContact.findFirst({
      where: { id, userId: user.id },
    });

    if (!existingContact) {
      return NextResponse.json({ error: "مخاطب یافت نشد" }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};

    if (name !== undefined) {
      if (String(name).trim().length < 2) {
        return NextResponse.json(
          { error: "نام باید حداقل 2 کاراکتر باشد" },
          { status: 400 },
        );
      }
      updateData.name = String(name).trim();
    }

    if (phone !== undefined) {
      const normalizedPhone = normalizePhone(String(phone));
      if (!validatePhone(normalizedPhone)) {
        return NextResponse.json(
          { error: "شماره تلفن معتبر نیست (فرمت: 09xxxxxxxxx)" },
          { status: 400 },
        );
      }

      const duplicateContact = await prisma.trustedContact.findFirst({
        where: {
          userId: user.id,
          phone: normalizedPhone,
          id: { not: id },
        },
      });

      if (duplicateContact) {
        return NextResponse.json(
          { error: "این شماره تلفن قبلاً اضافه شده است" },
          { status: 400 },
        );
      }

      updateData.phone = normalizedPhone;
    }

    if (relation !== undefined) updateData.relation = relation;
    if (baleUsername !== undefined) {
      const trimmed = baleUsername ? String(baleUsername).trim() : "";
      if (trimmed && !isValidBaleChatId(trimmed)) {
        return NextResponse.json(
          { error: "شناسه بله باید فقط عدد (۵ تا ۱۵ رقم) باشد" },
          { status: 400 },
        );
      }
      updateData.baleUsername = trimmed || null;
    }
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);
    if (receiveSos !== undefined) updateData.receiveSos = Boolean(receiveSos);

    const contact = await prisma.trustedContact.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ contact });
  } catch (error) {
    console.error("Error updating trusted contact:", error);
    return NextResponse.json(
      { error: "خطا در ویرایش مخاطب" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const existingContact = await prisma.trustedContact.findFirst({
      where: { id, userId: user.id },
    });

    if (!existingContact) {
      return NextResponse.json({ error: "مخاطب یافت نشد" }, { status: 404 });
    }

    await prisma.trustedContact.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting trusted contact:", error);
    return NextResponse.json(
      { error: "خطا در حذف مخاطب" },
      { status: 500 },
    );
  }
}
